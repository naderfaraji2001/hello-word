// Run setupMarketingReport once, then refreshMarketingReport after each update.
const MARKETING_TZ = 'America/Los_Angeles';
const MARKETING_UNKNOWN = 'Unattributed';
const MARKETING_ID = /^[a-z0-9][a-z0-9_-]{0,99}$/;
const MARKETING_SOURCES = ['Assessment Requests', 'Contact Requests'];
function marketingDate(value, timezone = MARKETING_TZ) {
  if (value instanceof Date) return Utilities.formatDate(value, timezone, 'yyyy-MM-dd');
  return String(value || '').slice(0, 10);
}
function marketingAggregate(sources, start, end) {
  const counts = Object.create(null), seen = new Set();
  let excluded = 0, retries = 0;
  sources.forEach((table, form) => {
    const [header, ...rows] = table;
    const fields = ['submission_id','received_at_utc','organization','utm_source','utm_medium','utm_campaign','utm_content','lead_status'];
    const columns = fields.map(field => header.indexOf(field));
    if (columns.includes(-1)) throw new Error('Missing required lead header');
    rows.forEach(row => {
      const [id,time,organization,source,medium,campaign,content,status] = columns.map(index=>row[index]);
      if (!id || !time) return;
      const day = marketingDate(new Date(time));
      if (day < start || day > end) return;
      if (/EXCLUDE FROM SALES|^UTOPIA TEST/i.test(String(organization).trim())) { excluded++; return; }
      if (seen.has(String(id))) { retries++; return; }
      seen.add(String(id));
      const post = [source,medium,campaign,content].every(value=>MARKETING_ID.test(String(value || ''))) ? String(content) : MARKETING_UNKNOWN;
      const item = counts[post] || (counts[post] = {assessment:0,contact:0,qualified:0,customer:0,labels:new Set()});
      item[form===0?'assessment':'contact']++;
      if (post!==MARKETING_UNKNOWN) item.labels.add([source,medium,campaign].join(' / '));
      const stage = String(status).trim().toLowerCase();
      if (stage==='qualified' || stage==='customer') item.qualified++;
      if (stage==='customer') item.customer++;
    });
  });
  return {counts,excluded,retries};
}
function marketingTab(book,name,headers,widths) {
  let sheet = book.getSheetByName(name);
  if (sheet) return sheet;
  sheet = book.insertSheet(name);
  sheet.getRange(1,1,1,headers.length).setValues([headers]).setFontWeight('bold').setBackground('#164e63').setFontColor('#ffffff').setWrap(true);
  sheet.setRowHeight(1,38).setFrozenRows(1);
  widths.forEach((width,index)=>sheet.setColumnWidth(index+1,width));
  return sheet;
}
function setupMarketingReport() {
  const book = SpreadsheetApp.openById(SPREADSHEET_ID);
  const weekly = marketingTab(book,'Marketing Weekly',['Week start (Mon)','Through (inclusive)','Refresh timestamp','QA excluded','Duplicate IDs skipped','GA4 coverage'],[180,180,200,130,150,260]);
  if (!weekly.getRange('A2').getValue()) weekly.getRange('A2:B2').setNumberFormat('@').setValues([['2026-12-14','2026-12-16']]);
  marketingTab(book,'Marketing Posts',['Post ID','Actual post URL','Published date','Source','Medium','Campaign','Tagged landing URL'],[180,310,140,140,140,180,390]);
  const ga = marketingTab(book,'Marketing GA4',['Week start','Through','Post ID','Measured sessions','Extracted at','Notes'],[140,140,200,160,190,380]);
  if (ga.getLastRow()===1) {
    ga.getRange('A2:C2').setNumberFormat('@').setValues([['2026-12-14','2026-12-16',MARKETING_UNKNOWN]]);
    ga.getRange('D2:F2').setValues([[5,'2026-12-17','GA4 hostname www.utopiats.com; (not set) 4 + 1; partial week']]);
  }
  const qa = marketingTab(book,'Marketing QA',['Check','Expected','Observed','Result'],[330,210,210,120]);
  const results = verifyMarketingReport().concat(verifyMarketingLive(book));
  qa.getRange(2,1,results.length,4).setValues(results);
  refreshMarketingReport();
}
function refreshMarketingReport() {
  const book = SpreadsheetApp.openById(SPREADSHEET_ID);
  const weekly = book.getSheetByName('Marketing Weekly');
  const tz = book.getSpreadsheetTimeZone();
  const [start,end] = weekly.getRange('A2:B2').getValues()[0].map(value=>marketingDate(value,tz));
  const first = new Date(start+'T00:00:00Z'), last = new Date(end+'T00:00:00Z');
  if (first.getUTCDay()!==1 || !Number.isFinite(last.getTime()) || last<first || (last-first)/86400000>6 || end>marketingDate(new Date())) throw new Error('Choose Monday and a through date within that week (no future dates).');
  const {counts,excluded,retries} = marketingAggregate(MARKETING_SOURCES.map(name=>book.getSheetByName(name).getDataRange().getValues()),start,end);
  const posts = new Map(), sessions = new Map(), inventory = new Set();
  book.getSheetByName('Marketing Posts').getDataRange().getValues().slice(1).forEach(([id,url,published,source,medium,campaign])=>{
    if (!id) return;
    id = String(id).trim();
    if (!MARKETING_ID.test(id) || inventory.has(id)) throw new Error('Post inventory IDs must be valid and unique.');
    inventory.add(id);
    if (!published || marketingDate(published,tz)<=end) posts.set(id,[url,[source,medium,campaign].filter(Boolean).join(' / ')]);
  });
  book.getSheetByName('Marketing GA4').getDataRange().getValues().slice(1).forEach(([week,through,id,number])=>{
    if (marketingDate(week,tz)!==start || marketingDate(through,tz)!==end) return;
    const post = String(id).trim();
    if (!(MARKETING_ID.test(post) || post===MARKETING_UNKNOWN) || typeof number!=='number' || number<0 || !Number.isInteger(number) || sessions.has(post)) throw new Error('Invalid or duplicate matching GA4 input row.');
    sessions.set(post,number);
  });
  const ids=[...new Set([...posts.keys(),...Object.keys(counts),...sessions.keys()])].filter(id=>id!==MARKETING_UNKNOWN).sort();
  ids.push(MARKETING_UNKNOWN);
  const headers=['Post ID','Actual post URL','Source / medium / campaign','Measured sessions','Assessment','Contact','Total requests','Request rate','Qualified leads','Customers','Coverage / status'];
  const rows=ids.map((id,index)=>{
    const item=counts[id] || {assessment:0,contact:0,qualified:0,customer:0,labels:new Set()};
    const post=posts.get(id) || ['', [...item.labels].join(' | ')];
    const n=index+5, flags=[];
    if (!sessions.has(id)) flags.push('GA4 missing');
    if (id!==MARKETING_UNKNOWN && !post[0]) flags.push('Post URL missing');
    if (item.labels.size>1 || (item.labels.size===1 && post[1] && !item.labels.has(post[1]))) flags.push('Campaign conflict');
    if (id===MARKETING_UNKNOWN) flags.push('No reliable post ID');
    const total='=SUM(E'+n+':F'+n+')';
    const rate=id===MARKETING_UNKNOWN?'n.a.':'=IF(OR(D'+n+'="",D'+n+'=0),"n.a.",G'+n+'/D'+n+')';
    return [id,post[0],post[1],sessions.has(id)?sessions.get(id):'',item.assessment,item.contact,total,rate,item.qualified,item.customer,flags.join('; ') || 'OK'];
  });
  weekly.getRange(2,3,1,4).setValues([[new Date(),excluded,retries,sessions.size?'Imported rows; blanks = missing':'No matching GA4 extract']]);
  weekly.getRange('A3').setValue('Request-date cohort; Monday–Sunday LA time. Sales stages as of refresh. Unattributed rate n.a.');
  weekly.getRange(4,1,1,headers.length).setValues([headers]).setFontWeight('bold').setBackground('#164e63').setFontColor('#ffffff').setWrap(true);
  if (weekly.getMaxRows()<rows.length+4) weekly.insertRowsAfter(weekly.getMaxRows(),rows.length+4-weekly.getMaxRows());
  weekly.getRange(5,1,weekly.getMaxRows()-4,headers.length).clearContent();
  weekly.getRange(5,1,rows.length,headers.length).setValues(rows).setVerticalAlignment('middle');
  weekly.getRange(5,8,rows.length,1).setNumberFormat('0.0%');
  weekly.getRange('C2').setNumberFormat('yyyy-mm-dd hh:mm');
  weekly.setFrozenRows(4);
  weekly.setRowHeight(4,42);
  [170,310,250,150,110,110,130,130,140,120,300].forEach((width,index)=>weekly.setColumnWidth(index+1,width));
  SpreadsheetApp.flush();
  console.log('Marketing report refreshed; output rows: '+rows.length+', QA excluded: '+excluded+', duplicate IDs: '+retries);
}
function verifyMarketingReport() {
  const header=['submission_id','received_at_utc','organization','utm_source','utm_medium','utm_campaign','utm_content','lead_status'];
  const row=(id,post,stage,org='Synthetic')=>[id,'2026-12-15T19:00:00Z',org,post?'linkedin':'',post?'social':'',post?'lab_workflows':'',post,stage];
  const assessment=row('a','nader_post_01','new'), contact=row('b','nader_post_01','new');
  const data=[[header,assessment,assessment,row('qa','nader_post_01','customer','UTOPIA TEST - EXCLUDE FROM SALES')],[header,contact,row('c','','new')]];
  const read=()=>marketingAggregate(data,'2026-12-14','2026-12-20');
  const results=[];
  const check=(name,expected,actual)=>results.push([name,expected,actual,expected===actual?'PASS':'FAIL']);
  let report=read();
  check('Tagged Assessment followed to post',1,report.counts.nader_post_01.assessment);
  check('Tagged Contact followed to post',1,report.counts.nader_post_01.contact);
  check('Retry ID ignored',1,report.retries);
  check('Fresh direct visit separate',1,report.counts[MARKETING_UNKNOWN].contact);
  check('Test rows excluded',1,report.excluded);
  check('New request has no qualified lead',0,report.counts.nader_post_01.qualified);
  assessment[7]='qualified'; report=read();
  check('Status changed to qualified',1,report.counts.nader_post_01.qualified);
  assessment[7]='customer'; report=read();
  check('Qualified includes customers',1,report.counts.nader_post_01.qualified);
  check('Status changed to customer',1,report.counts.nader_post_01.customer);
  check('Request rate with 20 synthetic sessions',0.1,(report.counts.nader_post_01.assessment+report.counts.nader_post_01.contact)/20);
  if(results.some(result=>result[3]!=='PASS')) throw new Error('Marketing report fixture failed');
  return results;
}
function verifyMarketingLive(book) {
  const ids=['nader_post_01','nader_paid_02'];
  const mediums=['social','paid_social'];
  return MARKETING_SOURCES.map((name,index)=>{
    const [header,...rows]=book.getSheetByName(name).getDataRange().getValues();
    const get=(row,key)=>row[header.indexOf(key)];
    const matches=rows.filter(row=>String(get(row,'organization'))==='UTOPIA TEST - EXCLUDE FROM SALES - UTM TASK 5' && get(row,'utm_source')==='linkedin' && get(row,'utm_medium')===mediums[index] && get(row,'utm_campaign')==='lab_workflows' && get(row,'utm_content')===ids[index]);
    return ['Production QA '+ids[index],1,matches.length,matches.length===1?'PASS':'FAIL'];
  });
}
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Marketing report').addItem('Refresh weekly report','refreshMarketingReport').addToUi();
}
function auditMarketingReport() {
  const book=SpreadsheetApp.openById(SPREADSHEET_ID);
  const weekly=book.getSheetByName('Marketing Weekly');
  const qa=book.getSheetByName('Marketing QA');
  console.log('Report tab IDs: '+['Marketing Weekly','Marketing Posts','Marketing GA4','Marketing QA'].map(name=>name+'='+book.getSheetByName(name).getSheetId()).join(', '));
  console.log('QA checks: '+JSON.stringify(qa.getRange(2,1,qa.getLastRow()-1,4).getValues()));
  const row=weekly.getRange(5,4,1,7).getDisplayValues()[0];
  console.log('Initial report metrics (sessions, Assessment, Contact, total, rate, qualified, customers): '+JSON.stringify(row));
  const current=marketingAggregate(MARKETING_SOURCES.map(name=>book.getSheetByName(name).getDataRange().getValues()),'2026-12-14','2026-12-20');
  console.log('QA rows excluded for full test week: '+current.excluded);
}
