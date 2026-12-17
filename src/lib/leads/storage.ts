import 'server-only';
import {appsScriptConfiguration,appsScriptRequest} from './apps-script';
import {appendFile,mkdir,readFile} from 'node:fs/promises';import path from 'node:path';import {createHash} from 'node:crypto';import {JWT} from 'google-auth-library';import type {Lead} from '../validation/forms';import {toRow,toSheetRow,type FormType} from './mapping';
export type SaveResult={status:'saved'|'duplicate';submissionId:string;receipt:string}|{status:'uncertain';submissionId:string}|{status:'failed';code:string};
export interface SubmissionRepository{save(type:FormType,payload:Lead):Promise<SaveResult>}
export class Conflict extends Error{}
const hash=(v:unknown)=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
// Campaign attribution is a snapshot of the first write, not part of a request's identity.
function leadHash(type: FormType, payload: Lead) {
  const business = {...payload};
  delete business.utm;
  return hash({type,payload:business});
}

const processState=globalThis as typeof globalThis & {utopiaLocalWrites?:{queue:Promise<unknown>}};const writes=processState.utopiaLocalWrites??={queue:Promise.resolve()};
export const localDirectory=()=>path.resolve(process.env.LOCAL_LEADS_DIR||'data/local');
function localReviewEnabled() {
 const directory = path.relative(path.resolve('data/local'), localDirectory());
 return process.env.UTOPIA_LOCAL_REVIEW === '1' && !process.env.VERCEL
  && /^review-\d+$/.test(directory)
  && /^http:\/\/127\.0\.0\.1:\d+$/.test(process.env.ALLOWED_ORIGINS || '');
}
export const localRepository:SubmissionRepository={save(type,payload){const task=writes.queue.then(async()=>{
 if(process.env.NODE_ENV==='production'&&!localReviewEnabled())return{status:'failed',code:'LOCAL_STORAGE_FORBIDDEN_IN_PRODUCTION'} as SaveResult;
 const dir=localDirectory();await mkdir(dir,{recursive:true,mode:0o700});const file=path.join(dir,`${type}-submissions.jsonl`);let lines='';try{lines=await readFile(file,'utf8');}catch(e){if((e as NodeJS.ErrnoException).code!=='ENOENT')throw e;}
 let otherLines='';try{otherLines=await readFile(path.join(dir,`${type==='assessment'?'contact':'assessment'}-submissions.jsonl`),'utf8');}catch(e){if((e as NodeJS.ErrnoException).code!=='ENOENT')throw e;}
 const digest=leadHash(type,payload);const prior=(lines+'\n'+otherLines).split('\n').filter(Boolean).map(l=>JSON.parse(l)).find(r=>r.payload.submissionId===payload.submissionId);if(prior){if(prior.type!==type||leadHash(type,prior.payload)!==digest)throw new Conflict();return{status:'duplicate',submissionId:payload.submissionId,receipt:payload.submissionId} as SaveResult;}
 const time=new Date().toISOString();await appendFile(file,JSON.stringify({type,receivedAt:time,hash:digest,payload,row:toRow(type,payload,time)})+'\n',{mode:0o600});return{status:'saved',submissionId:payload.submissionId,receipt:payload.submissionId} as SaveResult;
 });writes.queue=task.catch(()=>{});return task;}};
function redisConfiguration(){
 const configuration=[
  {url:process.env.REDIS_REST_URL,token:process.env.REDIS_REST_TOKEN},
  {url:process.env.KV_REST_API_URL,token:process.env.KV_REST_API_TOKEN},
  {url:process.env.UPSTASH_REDIS_REST_URL,token:process.env.UPSTASH_REDIS_REST_TOKEN},
 ].find(value=>value.url&&value.token);
 if(!configuration?.url||!configuration.token)throw Error('DURABLE_STORE_REQUIRED');
 return{url:configuration.url,token:configuration.token};
}
async function redis(...command:unknown[]){const {url,token}=redisConfiguration();const r=await fetch(url,{method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify(command),signal:AbortSignal.timeout(8000)});if(!r.ok)throw Error('DURABLE_STORE_UNAVAILABLE');const body=await r.json();if(body.error)throw Error('DURABLE_STORE_UNAVAILABLE');return body.result;}
export async function durableRate(key:string){
 if(process.env.LEAD_STORAGE==='google_apps_script'&&process.env.NODE_ENV!=='production'){
  const result=await appsScriptRequest({operation:'rate',key});
  if(result.status!=='allowed'&&result.status!=='limited')throw Error('APPS_SCRIPT_UNAVAILABLE');
  return result.status==='allowed';
 }
 const slot=Math.floor(Date.now()/600000);
 const k=`utopia:rate:${slot}:${hash(key)}`;
 const n=await redis('INCR',k);
 if(n===1)await redis('EXPIRE',k,660);
 return Number(n)<=8;
}
export const appsScriptRepository:SubmissionRepository={
 async save(type,payload){
  let result;
  try{
   result=await appsScriptRequest({operation:'save',type,submissionId:payload.submissionId,hash:leadHash(type,payload),legacyHash:hash({type,payload}),row:toRow(type,payload,new Date().toISOString())});
  }catch{
   return{status:'uncertain',submissionId:payload.submissionId};
  }
  if(result.status==='conflict')throw new Conflict();
  if((result.status==='saved'||result.status==='duplicate')&&result.submissionId===payload.submissionId&&result.type===type){
   return{status:result.status,submissionId:payload.submissionId,receipt:payload.submissionId};
  }
  return{status:'uncertain',submissionId:payload.submissionId};
 }
};
export const sheetsRepository:SubmissionRepository={async save(type,payload){
 const id=payload.submissionId,key=`utopia:submission:${id}`,digest=leadHash(type,payload),legacyDigest=hash({type,payload});const existing=await redis('GET',key);if(existing){const state=JSON.parse(existing);if((state.hash!==digest&&state.hash!==legacyDigest)||state.type!==type)throw new Conflict();if(state.status==='saved')return{status:'duplicate',submissionId:id,receipt:id};return reconcile(type,id,key,digest);}
 const acquired=await redis('SET',key,JSON.stringify({hash:digest,type,status:'processing'}),'NX');if(!acquired){const raw=await redis('GET',key);if(raw){const winner=JSON.parse(raw);if((winner.hash!==digest&&winner.hash!==legacyDigest)||winner.type!==type)throw new Conflict();if(winner.status==='saved')return{status:'duplicate',submissionId:id,receipt:id};}return{status:'uncertain',submissionId:id};}
 try{const client=sheetsClient();const tab=tabName(type);const time=new Date().toISOString();const res=await client.request<{updates?:{updatedRows?:number}}>({url:`https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(sheetId())}/values/${encodeURIComponent(`'${tab}'!${type==='assessment'?'A:AE':'A:U'}`)}:append`,method:'POST',params:{valueInputOption:'RAW',insertDataOption:'INSERT_ROWS'},data:{values:[toSheetRow(type,payload,time)]},retry:false,timeout:10000});if(res.data.updates?.updatedRows!==1)throw Error('UNCONFIRMED_APPEND');await redis('SET',key,JSON.stringify({hash:digest,type,status:'saved'}));return{status:'saved',submissionId:id,receipt:id};}catch{await redis('SET',key,JSON.stringify({hash:digest,type,status:'uncertain'}));return{status:'uncertain',submissionId:id};}
}};
function sheetId(){if(!process.env.GOOGLE_SPREADSHEET_ID)throw Error('SHEETS_NOT_CONFIGURED');return process.env.GOOGLE_SPREADSHEET_ID;}
function tabName(type:FormType){const t=type==='assessment'?(process.env.GOOGLE_ASSESSMENT_TAB||'Assessment Requests'):(process.env.GOOGLE_CONTACT_TAB||'Contact Requests');return t.replaceAll("'","''");}
function sheetsClient(){if(!process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL||!process.env.GOOGLE_PRIVATE_KEY)throw Error('SHEETS_NOT_CONFIGURED');return new JWT({email:process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,key:process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g,'\n'),scopes:['https://www.googleapis.com/auth/spreadsheets']});}
async function reconcile(type:FormType,id:string,key:string,digest:string):Promise<SaveResult>{try{const res=await sheetsClient().request<{values?:string[][]}>({url:`https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(sheetId())}/values/${encodeURIComponent(`'${tabName(type)}'!A:A`)}`,retry:false});if(res.data.values?.some(r=>r[0]===id)){await redis('SET',key,JSON.stringify({hash:digest,type,status:'saved'}));return{status:'duplicate',submissionId:id,receipt:id};}}catch{}return{status:'uncertain',submissionId:id};}
export function storage(){const mode=process.env.LEAD_STORAGE||'local';if(mode==='google_apps_script'){appsScriptConfiguration();if(process.env.NODE_ENV==='production')redisConfiguration();return appsScriptRepository;}if(mode==='google_sheets'){sheetId();sheetsClient();redisConfiguration();return sheetsRepository;}if(mode!=='local')throw Error('INVALID_STORAGE');return localRepository;}
export async function lookup(type:FormType,id:string):Promise<boolean>{if(process.env.LEAD_STORAGE==='google_apps_script'){const result=await appsScriptRequest({operation:'lookup',type,submissionId:id});if(result.type!==type||result.submissionId!==id||(result.status!=='received'&&result.status!=='checking'))throw Error('APPS_SCRIPT_UNAVAILABLE');return result.status==='received';}if(process.env.LEAD_STORAGE==='google_sheets'){const key=`utopia:submission:${id}`;const raw=await redis('GET',key);if(!raw)return false;const a=JSON.parse(raw);if(a.type!==type)return false;const r=await reconcile(type,id,key,a.hash);return r.status==='duplicate';}try{const raw=await readFile(path.join(localDirectory(),`${type}-submissions.jsonl`),'utf8');return raw.split('\n').filter(Boolean).some(l=>JSON.parse(l).payload.submissionId===id);}catch{return false;}}
