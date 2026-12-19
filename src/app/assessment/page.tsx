import { Suspense } from 'react';
import { InquiryForm } from '@/components/forms';
import { FaqList } from '@/components/marketing-sections';
import { ChecklistDownload } from '@/components/checklist-download';
import { Button, InlineLink, PageIntro, SectionHead } from '@/components/ui';
import { assessmentOutcome, assessmentNextStep, assessmentScope } from '@/content/navigation';
import { outputs } from '@/content/site';
import { pageMetadata } from '@/lib/content/metadata';

const title = 'Request a technology and operations assessment';
const lead = 'Tell us what is getting in the way. We’ll review your request and discuss the workflows, systems or costs worth looking at first.';
export const metadata = pageMetadata('/assessment', title, lead);

const areas = [
  ['Revenue cycle & billing', 'Review eligibility, authorizations, claim and billing handoffs, denials, outstanding balances and follow-up.'],
  ['Technology & vendors', 'Review infrastructure, software, access, security, backups, integrations, vendor responsibilities and recurring costs.'],
  ['Operations & workflows', 'Follow day-to-day work, staff responsibilities, patient communication and handoffs to find delays and repeated work.'],
  ['Data & AI readiness', 'Review data quality, access, reporting and staff readiness. Identify where automation or AI could help and what it would take to put it in place.'],
];
const methods = [
  ['Observe', 'Walk through the real work with the staff who do it.'],
  ['Trace', 'Follow information and responsibilities through each handoff.'],
  ['Prioritize', 'Agree on the changes worth addressing first.'],
  ['Plan', 'Define scope, ownership and measures of progress.'],
];

export default function Assessment() {
  return <main id="main">
    <PageIntro label="Assessment" title={title} compact actions={<><Button href="#assessment-form" icon="down">Start your request</Button><ChecklistDownload /></>}>
      <p>{assessmentOutcome}</p><p>{assessmentNextStep}</p>
    </PageIntro>
    <section className="section form-section">
      <div className="container form-layout">
        <Suspense fallback={<p>Preparing your request form…</p>}><InquiryForm /></Suspense>
        <aside className="form-aside dark">
          <h2>What to expect</h2>
          <p>An assessment can map how things work today, identify gaps and help you agree on what to address first.</p>
          <ol><li>Tell us about your organization.</li><li>Share the priorities you’d like us to review.</li><li>Leave your contact details so we can discuss next steps.</li></ol>
        </aside>
      </div>
    </section>
    <section className="section soft"><div className="container"><SectionHead title="What we can assess" />
      <div className="plain-grid four">{areas.map(([heading, body]) => <article key={heading}><h3>{heading}</h3><p>{body}</p></article>)}</div>
    </div></section>
    <section className="section"><div className="container split-section">
      <div><h2>What the assessment can deliver</h2><p>Depending on the agreed scope, we can map the current workflow, document gaps and opportunities, prioritize a roadmap and agree on measures of progress.</p></div>
      <dl className="lined-definition">{outputs.map(([heading, body]) => <div key={heading}><dt>{heading}</dt><dd>{body}</dd></div>)}</dl>
    </div></section>
    <section className="section dark process-band"><div className="container">
      <SectionHead title="How the assessment works" body="We observe the work, trace handoffs, agree on priorities and outline responsibilities and measures." />
      <ol className="process-cards">{methods.map(([heading, body]) => <li key={heading}><h3>{heading}</h3><p>{body}</p></li>)}</ol>
      <div className="section-actions"><InlineLink href="/how-we-work">See how we work</InlineLink></div>
    </div></section>
    <section className="section"><div className="container split-section">
      <div><h2>Before you send a request</h2><div className="section-actions"><Button href="#assessment-form">Continue your request</Button><InlineLink href="/contact">Contact Utopia</InlineLink></div></div>
      <FaqList items={[
        ['How long does it take, and what does it cost?', assessmentScope],
        ['Can you work with our current systems and team?', 'Yes. We start by reviewing your current workflows, systems and responsibilities.'],
        ['What happens after I send a request?', 'We’ll review what you shared and discuss an appropriate next step.'],
      ]} />
    </div></section>
  </main>;
}
