'use client';
import {useEffect,useRef,useState} from 'react';import {useForm,type FieldValues} from 'react-hook-form';import * as Popover from '@radix-ui/react-popover';import Link from 'next/link';import {useSearchParams} from 'next/navigation';import {ArrowUpRight} from '@phosphor-icons/react/dist/ssr/ArrowUpRight';import {CaretDown} from '@phosphor-icons/react/dist/ssr/CaretDown';import {Check} from '@phosphor-icons/react/dist/ssr/Check';import {X} from '@phosphor-icons/react/dist/ssr/X';import {assessmentSchema,contactSchema,labels,normalize,systemsRelevant} from '@/lib/validation/forms';
import styles from './forms.module.css';
import { patientInfoNote } from '@/content/navigation';
import { Button } from './ui';
import { trackFormSubmission } from '@/lib/analytics/events';
import { readAttribution, validAttribution, type Attribution } from '@/lib/analytics/attribution';

const stepNames = ['Your organization', 'Your priorities', 'Your details'];
const answerLabels: Record<string, string> = {
  organizationType: 'Organization type', organizationTypeOther: 'Other organization type',
  topChallenges: 'Main challenges', locations: 'Number of locations', sixMonthGoal: 'Six-month goal',
  systems: 'Systems to review', systemsOther: 'Other systems', operationalConcern: 'Operational concern',
  operationalConcernOther: 'Other concern', timeline: 'Timeline', name: 'Name', organization: 'Organization',
  workEmail: 'Work email', phone: 'Phone',
};
const submissionError = {
  assessment: 'We couldn’t save your request. Your answers are still here. Please try again or email info@utopiats.com.',
  contact: 'We couldn’t save your message. Please try again or email info@utopiats.com.',
};
const draftKey='utopia-assessment-v1';
const removeStored=(key:string)=>{try{sessionStorage.removeItem(key);}catch{}};
// Covers overlapping callbacks after client navigation. A completed attempt is
// removed from session storage, so refreshing cannot replay its confirmation.
const confirmedAttempts = new Set<string>();
type Values={ [key:string]:string|string[]|boolean|undefined};
function Multi({label,options,value,onChange,max=7,id,error}:{id:string;error?:string;label:string;options:Record<string,string>;value:string[];onChange:(v:string[])=>void;max?:number}){const [warning,setWarning]=useState('');return <div className="field"><label htmlFor={id}>{label}</label><Popover.Root><Popover.Trigger id={id} aria-invalid={!!error} aria-describedby={error?id+'-error':undefined} className="select-trigger" aria-label={label}><span>{value.length?`${value.length} selected`:'Choose options'}</span><CaretDown aria-hidden="true" weight="regular" size={18}/></Popover.Trigger><Popover.Portal><Popover.Content className="multi-options" sideOffset={8} align="start"><p className="small">{max===2?'Choose up to two.':'Choose all that apply.'}</p>{Object.entries(options).map(([k,v])=><label key={k}><input type="checkbox" checked={value.includes(k)} onChange={()=>{setWarning('');if(value.includes(k)){onChange(value.filter(x=>x!==k));return;}if(value.length>=max){setWarning('You can choose up to two challenges. Remove one to choose another.');return;}onChange(k==='not_sure'?['not_sure']:[...value.filter(x=>x!=='not_sure'),k]);}}/>{v}</label>)}<p role="status" className="field-error">{warning}</p><Popover.Close className="plain-button">Done <Check aria-hidden="true" weight="regular" size={16}/></Popover.Close></Popover.Content></Popover.Portal></Popover.Root><div className="selected-chips">{value.map(k=><button key={k} type="button" aria-label={`Remove ${options[k]}`} onClick={()=>onChange(value.filter(x=>x!==k))}>{options[k]}<X aria-hidden="true" weight="regular" size={12}/></button>)}</div>{error&&<span id={id+'-error'} className="field-error">{error}</span>}{max===2&&<small>Choose one or two. You can remove a selection to choose another.</small>}</div>}
function ErrorBox({errors}:{errors:Record<string,string>}){const ref=useRef<HTMLDivElement>(null);useEffect(()=>{if(Object.keys(errors).length)ref.current?.focus();},[errors]);return Object.keys(errors).length?<div className="error-summary" ref={ref} tabIndex={-1} role="alert"><strong>Check the highlighted fields to continue.</strong><ul>{Object.entries(errors).map(([k,v])=><li key={k}><a href={'#'+k}>{v}</a></li>)}</ul></div>:null;}
export function InquiryForm({contact=false}:{contact?:boolean}){const query=useSearchParams();const attemptKey=contact?'utopia-contact-attempt-v1':'utopia-assessment-attempt-v1';const checkingKey=contact?'utopia-contact-checking-v1':'utopia-assessment-checking-v1';const {register,watch,setValue,getValues,reset}=useForm<Values>({defaultValues:{schemaVersion:'1',topChallenges:[],systems:[],website:'',contactConsent:false,intent:'general'}});const v=watch();const [step,setStep]=useState(1),[errors,setErrors]=useState<Record<string,string>>({}),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);const attempt=useRef<{hash:string;id:string;attribution?:Attribution}>({hash:'',id:''});const restored=useRef(false);const [checkingToken,setCheckingToken]=useState('');const stepHeading=useRef<HTMLHeadingElement>(null);
const [receivedReference,setReceivedReference]=useState('');
const confirmation=useRef<HTMLElement>(null);
const formRef = useRef<HTMLFormElement>(null);
const inFlight = useRef(false);

useEffect(() => {
  if (!contact && Object.keys(errors).length > 0) {
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }
}, [contact, errors]);
useEffect(()=>{if(receivedReference)confirmation.current?.focus();},[receivedReference]);
useEffect(()=>{try{const rawAttempt=sessionStorage.getItem(attemptKey);if(rawAttempt){const a=JSON.parse(rawAttempt);if(typeof a.hash==='string'&&typeof a.id==='string')attempt.current=a;}const pending=sessionStorage.getItem(checkingKey);if(pending)setCheckingToken(pending);}catch{}if(contact){const intent=query.get('intent');const selected = intent === 'ai-agent' ? 'lab-assistant' : intent; if(selected&&Object.hasOwn(labels.intent,selected))setValue('intent',selected);return;}try{const raw=sessionStorage.getItem(draftKey);if(raw){const a=JSON.parse(raw);if(a.version===1&&a.values&&typeof a.values==='object'){const safe:Values={};for(const [k,val] of Object.entries(a.values)){if(['organizationType','organizationTypeOther','topChallenges','locations','sixMonthGoal','systems','systemsOther','operationalConcern','operationalConcernOther','timeline','name','organization','workEmail','phone'].includes(k)&&(typeof val==='string'||Array.isArray(val))){const options=labels[k as keyof typeof labels] as Record<string,string>|undefined;if(options){if(Array.isArray(val))safe[k]=val.filter(x=>typeof x==='string'&&Object.hasOwn(options,x));else if(typeof val==='string'&&Object.hasOwn(options,val))safe[k]=val;}else if(typeof val==='string'&&val.length<=3000)safe[k]=val;}}reset({...getValues(),...safe});setMessage('Your unfinished request has been restored.');}}const industry=query.get('industry');if(industry&&Object.hasOwn(labels.organizationType,industry))setValue('organizationType',industry);}catch{setMessage('Draft storage is unavailable in this browser. You can still send your request.');}restored.current=true;},[contact,getValues,query,reset,setValue,attemptKey,checkingKey]);
useEffect(()=>{if(contact||!restored.current)return;const sub=watch(values=>{try{sessionStorage.setItem(draftKey,JSON.stringify({version:1,values}));}catch{}});return()=>sub.unsubscribe();},[watch,contact]);
function errorFor(k:string){return errors[k]?<span id={k+'-error'} className="field-error">{errors[k]}</span>:null;}
function field(k:string,label:string,type='text',required=false){return <div className="field" key={k}><label htmlFor={k}>{label}{required&&<span aria-hidden="true"> *</span>}</label>{type==='textarea'?<textarea id={k} rows={4} maxLength={contact?3000:1500} aria-required={required} aria-invalid={!!errors[k]} aria-describedby={errors[k]?k+'-error':undefined} placeholder={contact?'Describe the business issue and the next step you’d like help with.':'Tell us where work gets stuck and what you’d like to change.'} {...register(k)}/>:<input id={k} type={type} maxLength={k==='phone'?40:k==='workEmail'?254:160} autoComplete={k==='name'?'name':k==='organization'?'organization':k==='workEmail'?'email':k==='phone'?'tel':'off'} aria-required={required} aria-invalid={!!errors[k]} aria-describedby={errors[k]?k+'-error':undefined} {...register(k)}/>} {errorFor(k)}</div>;}
function select(k:keyof typeof labels,label:string,required=false){return <div className="field" key={k}><label htmlFor={k}>{label}{required&&<span aria-hidden="true"> *</span>}</label><div className="native-select"><select id={k} aria-required={required} aria-invalid={!!errors[k]} aria-describedby={errors[k]?k+'-error':undefined} {...register(k)}><option value="">Choose an option</option>{Object.entries(labels[k]).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select><CaretDown size={18} weight="regular" aria-hidden="true"/></div>{errorFor(k)}</div>;}
function check(currentOnly=false){const data={...getValues(),schemaVersion:'1',submissionId:crypto.randomUUID(),sourcePath:contact?'/contact':'/assessment'};const parsed=(contact?contactSchema:assessmentSchema).safeParse(data);const keys=step===1?['organizationType','organizationTypeOther','topChallenges','locations']:step===2?['sixMonthGoal','systems','systemsOther','operationalConcern','operationalConcernOther','timeline']:['name','organization','workEmail','phone','contactConsent'];const e:Record<string,string>={};if(!parsed.success)for(const issue of parsed.error.issues){const key=String(issue.path[0]);if(!currentOnly||keys.includes(key))e[key]=issue.message;}setErrors(e);return Object.keys(e).length===0;}
async function confirmPending(token: string) {
  const response = await fetch('/api/submissions/status', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token }),
  });
  const outcome = await response.json();
  if (!response.ok || outcome.status !== 'received' || typeof outcome.reference !== 'string' || !outcome.reference) return false;
  complete(outcome.reference);
  return true;
}

async function checkRequestStatus() {
  if (inFlight.current || !checkingToken) return;
  inFlight.current = true;
  setBusy(true);
  try {
    if (!await confirmPending(checkingToken)) {
      setMessage('We are still checking your request. Please avoid sending it again. You can contact info@utopiats.com for help.');
    }
  } catch {
    setMessage('Status checking is temporarily unavailable. Your answers are still here.');
  } finally {
    inFlight.current = false;
    setBusy(false);
  }
}

async function submit() {
  if (inFlight.current || checkingToken || !check()) return;
  inFlight.current = true;
  setBusy(true);
  setMessage(contact ? 'Sending your message…' : 'Sending your request…');
  try {
    const payload = normalize({ ...getValues(), schemaVersion: '1', sourcePath: contact ? '/contact' : '/assessment' }) as FieldValues;
    const fingerprint = JSON.stringify(payload);
    if (attempt.current.hash !== fingerprint) {
      attempt.current = { hash: fingerprint, id: crypto.randomUUID(), attribution: readAttribution() };
    }
    // A retry keeps the original campaign, but never sends it after consent expires or is withdrawn.
    attempt.current.attribution = validAttribution(attempt.current.attribution);
    if (attempt.current.attribution) payload.utm = attempt.current.attribution.campaign;
    payload.submissionId = attempt.current.id;
    try { sessionStorage.setItem(attemptKey, JSON.stringify(attempt.current)); } catch {}

    const response = await fetch(contact ? '/api/contact' : '/api/assessment', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
    });
    const data = await response.json();
    if (response.status === 202 && data.status === 'checking' && typeof data.token === 'string' && data.token) {
      setCheckingToken(data.token);
      try { sessionStorage.setItem(checkingKey, data.token); } catch {}
      setMessage('We’re checking whether we received your request. Keep this page open while we check.');
      await confirmPending(data.token);
      return;
    }
    if (!response.ok) {
      if (response.status === 422) setErrors(Object.fromEntries(Object.entries(data.errors || {}).map(([key, messages]) => [key, (messages as string[])[0]])));
      setMessage(response.status === 429 ? 'We’re receiving too many requests right now. Please wait a moment and try again.' : response.status === 409 ? 'This request changed. Please try again with a new request.' : submissionError[contact ? 'contact' : 'assessment']);
      return;
    }
    if ((response.status === 200 || response.status === 201) && data.status === 'received' && typeof data.reference === 'string' && data.reference) {
      complete(data.reference, response.status === 200);
    } else {
      setMessage(submissionError[contact ? 'contact' : 'assessment']);
    }
  } catch {
    setMessage(submissionError[contact ? 'contact' : 'assessment']);
  } finally {
    inFlight.current = false;
    setBusy(false);
  }
}
function complete(reference:string, duplicate=false){
  const campaign = validAttribution(attempt.current.attribution)?.campaign;
  removeStored(attemptKey);
  removeStored(checkingKey);
  attempt.current = { hash: '', id: '' };
  setCheckingToken('');
  if (!confirmedAttempts.has(reference)) {
    confirmedAttempts.add(reference);
    trackFormSubmission(contact ? 'contact' : 'assessment', campaign);
  }
  if(contact){
    setMessage('We received your message.');
    reset();
  }else{
    removeStored(draftKey);
    setMessage(duplicate ? 'We’ve already received this request.' : '');
    setReceivedReference(reference);
  }
}
if(receivedReference)return <section id="assessment-form" className={`inquiry-form ${styles.confirmation}`} ref={confirmation} tabIndex={-1} aria-labelledby="assessment-confirmation-title">
  <div className={styles.icon}><Check size={30} aria-hidden="true"/></div>
  <p className="eyebrow">Request received</p>
  <h2 id="assessment-confirmation-title">We received your assessment request.</h2>
  <p className={styles.body}>{message && <>{message}<br/></>}We’ll review what you shared and contact you to discuss an appropriate next step.</p>
  <p className={styles.reference}>Request reference<br/>{receivedReference}</p>
  <div className={styles.actions}><Button href="/case-studies">View case studies</Button><Button href="/" secondary>Return to Utopia Tech</Button></div>
</section>;
return <form id={contact?"contact-form":"assessment-form"} className="inquiry-form" ref={formRef} noValidate onSubmit={e=>{e.preventDefault();if(checkingToken)return;if(contact||step===3)void submit();else if(check(true)){setStep(step+1);setMessage('');setTimeout(()=>stepHeading.current?.focus(),0);}}}><div className="form-top"><span className="eyebrow">{contact?'Contact Utopia':`Step ${step} of 3`}</span>{!contact&&<button className="text-button" type="button" disabled={busy || !!checkingToken} onClick={()=>{reset({schemaVersion:'1',topChallenges:[],systems:[],website:'',contactConsent:false});removeStored(draftKey);setStep(1);setErrors({});setMessage('Your draft has been cleared.');setTimeout(()=>stepHeading.current?.focus(),0);}}>Clear draft</button>}</div>{!contact&&<><ol className="progress" aria-label="Assessment progress">{stepNames.map((name, index)=><li key={name} className={index<step?'complete':''} aria-current={index===step-1?'step':undefined}><span>{index+1}</span><span>{name}</span></li>)}</ol><h2 ref={stepHeading} tabIndex={-1}>{stepNames[step-1]}</h2></>}{contact&&<h2>What would you like to discuss?</h2>}<p className="small">{patientInfoNote}</p>{contact&&<ErrorBox errors={errors}/>}<div className="honeypot" aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" {...register('website')}/></label></div>
{!contact&&step===1&&<>{select('organizationType','What type of organization do you work with?',true)}{v.organizationType==='other'&&field('organizationTypeOther','What type of organization?','text',true)}<div><Multi id="topChallenges" error={errors.topChallenges} label="What are your main challenges?" options={labels.topChallenges} value={v.topChallenges as string[]||[]} max={2} onChange={a=>setValue('topChallenges',a)}/></div>{select('locations','How many locations do you operate?',true)}</>}
{!contact&&step===2&&<>{field('sixMonthGoal','What would you most like to improve in the next six months?','textarea',true)}{systemsRelevant(v.topChallenges as string[])&&<><Multi id="systems" error={errors.systems} label="Which systems need to work better together? (optional)" options={labels.systems} value={v.systems as string[]||[]} onChange={a=>setValue('systems',a)}/>{(v.systems as string[])?.includes('other')&&field('systemsOther','Which other systems?','text',true)}</>}{select('operationalConcern','What is your biggest operational concern? (optional)')}{v.operationalConcern==='other'&&field('operationalConcernOther','Tell us about the concern','text',true)}{select('timeline','When would you like to address this?',true)}</>}
{(contact||step===3)&&<>{field('name','Name','text',true)}{field('organization','Organization','text',true)}{field('workEmail','Work email','email',true)}{contact?<>{select('intent','Topic',true)}{field('message','How can we help?','textarea',true)}</>:field('phone','Phone (optional)','tel')}<div className="consent"><label><input id="contactConsent" type="checkbox" aria-required="true" aria-invalid={!!errors.contactConsent} aria-describedby={errors.contactConsent?"contactConsent-error":undefined} {...register('contactConsent')}/>I agree that Utopia Tech may contact me about this request. I have read the <Link href="/legal/privacy-policy">Privacy Policy</Link>.</label>{errorFor('contactConsent')}</div>{!contact&&<details className="review"><summary>Review your answers</summary><dl>{Object.entries(normalize(v) as Values).filter(([k,val])=>!['website','schemaVersion','contactConsent'].includes(k)&&val&&(!Array.isArray(val)||val.length)).map(([k,val])=><div key={k}><dt>{answerLabels[k]}</dt><dd>{Array.isArray(val)?val.map(x=>(labels[k as keyof typeof labels] as Record<string,string>|undefined)?.[x]||x).join(', '): (labels[k as keyof typeof labels] as Record<string,string>|undefined)?.[String(val)]||String(val)}</dd></div>)}</dl></details>}</>}
<p role="status" className="form-status">{message}</p>{checkingToken&&<button type="button" className="plain-button" disabled={busy} onClick={checkRequestStatus}>Check request status</button>}<div className="form-actions">{!contact&&step>1&&<button type="button" className="plain-button" disabled={busy} onClick={()=>{setStep(step-1);setErrors({});setTimeout(()=>stepHeading.current?.focus(),0);}}>Back</button>}<button className="button" disabled={busy||!!checkingToken} type="submit">{busy?(contact?'Sending your message…':'Sending your request…'):contact?'Send your message':step===3?'Submit assessment request':'Continue'}<ArrowUpRight aria-hidden="true" weight="regular" size={18}/></button></div></form>}
