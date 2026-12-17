import type {Lead,Assessment,Contact} from '../validation/forms';
export const assessmentColumns=['submission_id','received_at_utc','form_type','schema_version','organization_type','organization_type_other','challenge_1','challenge_2','locations','six_month_goal','systems','systems_other','operational_concern','operational_concern_other','timeline','name','organization','work_email','phone','contact_consent','consent_version','consent_received_at_utc','source_path','utm_source','utm_medium','utm_campaign','utm_content','utm_term','lead_status','assigned_to','internal_notes'];
export const contactBaseColumns=['submission_id','received_at_utc','form_type','schema_version','name','work_email','organization','intent','message','contact_consent','consent_version','consent_received_at_utc','source_path','lead_status','internal_notes'];
export const campaignColumns=['utm_source','utm_medium','utm_campaign','utm_content','utm_term'];
export const contactColumns=[...contactBaseColumns,...campaignColumns];
export type FormType='assessment'|'contact';
export function toRow(type:FormType,p:Lead,time:string):(string|boolean)[]{if(type==='contact'){const a=p as Contact;return[a.submissionId,time,type,a.schemaVersion,a.name,a.workEmail,a.organization,a.intent,a.message,true,'privacy-and-contact-v1',time,a.sourcePath,'new','',a.utm?.source||'',a.utm?.medium||'',a.utm?.campaign||'',a.utm?.content||'',a.utm?.term||''];}const a=p as Assessment;return[a.submissionId,time,type,a.schemaVersion,a.organizationType,a.organizationTypeOther||'',a.topChallenges[0],a.topChallenges[1]||'',a.locations,a.sixMonthGoal,(a.systems||[]).join('; '),a.systemsOther||'',a.operationalConcern||'',a.operationalConcernOther||'',a.timeline,a.name,a.organization,a.workEmail,a.phone||'',true,'privacy-and-contact-v1',time,a.sourcePath,a.utm?.source||'',a.utm?.medium||'',a.utm?.campaign||'',a.utm?.content||'',a.utm?.term||'','new','',''];}
export const csvCell=(v:unknown)=>'"'+String(v??'').replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"';

// Column P is reserved for the Apps Script hash, including on Sheets API tabs.
export function toSheetRow(type: FormType, p: Lead, time: string) {
  const row = toRow(type, p, time);
  return type === 'contact'
    ? [...row.slice(0, contactBaseColumns.length), '', ...row.slice(contactBaseColumns.length)]
    : row;
}
