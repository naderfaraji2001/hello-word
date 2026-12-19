import { notFound } from 'next/navigation';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { CaseDetail } from '@/app/case-studies/_components/case-detail';
import { caseHref, caseStudies } from '@/app/case-studies/case-studies';
import { EditorialImage, wideImageSizes } from '@/components/editorial-image';
import { companyEditorialArt, homeInsightArt, industryArt, productEditorialArt, serviceArt } from '@/content/editorial-art';
import { AboutPage, aboutLead, aboutTitle } from '@/components/about-page';
import { ChecklistDownload } from '@/components/checklist-download';
import { FaqList, IndustryGrid, InsightGrid, ProcessCards, ServiceGrid } from '@/components/marketing-sections';
import { AgentBoards, ProductBoards, ProductShowcase } from '@/components/products';
import { RelatedWork } from '@/components/related-work';
import { IntegrationDiagram } from '@/components/services';
import { AssessmentCTA, Button, InlineLink, PageIntro, SectionHead, StatusBadge } from '@/components/ui';
import { industryDetails, resourceConnections, serviceDetails } from '@/content/editorial';
import { serviceLinks } from '@/content/navigation';
import { services } from '@/content/site';
import { pageMetadata } from '@/lib/content/metadata';
import { records } from '@/lib/content/repository';

const introductions: Record<string, { title: string; lead: string; label: string }> = {
  '/solutions': { title: 'Healthcare technology and operations services', lead: 'Bring us an integration, a technology decision or a workflow that keeps getting stuck. We’ll help you understand what needs to change and how to put it into practice.', label: 'Services' },
  '/industries': { title: 'Who we work with', lead: 'Our work focuses on medical laboratories and behavioral health organizations. We also assess specific technology and workflow needs in clinics and practices.', label: 'Industries' },
  '/products': { title: 'Products in development', lead: 'We’re exploring two products: an application for behavioral health follow-up and an AI Agent for laboratory operations.', label: 'Products' },
  '/products/ai-agent': { title: 'An AI Agent in development for laboratory operations', lead: 'The concept explores how lab teams could ask questions about test volumes, waiting orders, client activity and billing follow-up.', label: 'AI Agent' },
  '/products/behavioral-health-application': { title: 'A behavioral health application for the time between visits', lead: 'We’re exploring how patients, support people and care teams could stay connected during and after treatment.', label: 'Behavioral health application' },
  '/about': { title: aboutTitle, lead: aboutLead, label: 'About' },
  '/how-we-work': { title: 'How Utopia works with your team', lead: 'We learn how work gets done, agree on what to change, help put it into practice and review what improved.', label: 'How We Work' },
  '/partners': { title: 'Integration support for billing and revenue cycle partners', lead: 'We help billing and revenue cycle organizations connect client electronic medical records (EMRs), laboratory systems and billing platforms.', label: 'Partners' },
  '/resources': { title: 'Practical guides to healthcare technology and workflows', lead: 'Start with a handoff, a recurring cost or a patient workflow your team wants to improve.', label: 'Insights' },
};

const explicitPages = new Set(['/', '/assessment', '/assessment/thank-you', '/contact', '/case-studies']);
const isCase = (path: string) => path.startsWith('/case-studies/');
function getCase(slug: string[]) {
  return slug[0] === 'case-studies' && slug.length === 2 ? caseStudies.find(study => study.slug === slug[1]) : undefined;
}

export function generateStaticParams() {
  const routes = records.filter(record => record.route.startsWith('/') && !explicitPages.has(record.route) && !isCase(record.route)).map(record => record.route);
  return [...routes, ...caseStudies.map(caseHref)].map(route => ({ slug: route.slice(1).split('/') }));
}

type Props = { params: Promise<{ slug: string[] }> };
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const route = '/' + slug.join('/');
  const study = getCase(slug);
  if (study) return pageMetadata(route, study.title, study.outcomes[0], 'article');
  const record = records.find(item => item.route === route && !isCase(route));
  if (!record) return {};
  const detail = slug[0] === 'solutions' ? serviceDetails[slug[1]] : slug[0] === 'industries' ? industryDetails[slug[1]] : resourceConnections[slug[1]];
  const intro = detail || introductions[route];
  if (slug[0] === 'solutions' || slug[0] === 'industries') {
    const seo = slug[0] === 'solutions' ? serviceDetails[slug[1]] : industryDetails[slug[1]];
    if (seo?.seoTitle) return pageMetadata(route, seo.seoTitle, seo.seoDescription ?? seo.lead);
  }
  return pageMetadata(route, intro?.title ?? record.title, intro?.lead ?? record.description, slug[0] === 'resources' && slug.length > 1 ? 'article' : 'website');
}

function FaqSection({ items, title = 'Common questions' }: { items: readonly (readonly [string, string])[]; title?: string }) {
  return <section className="section" id="faq"><div className="container split-section">
    <h2>{title}</h2><FaqList items={items} />
  </div></section>;
}

const generalFaq = [
  ['Who do you work with?', 'Our work focuses on medical laboratories and behavioral health organizations. We also assess specific technology and workflow needs in clinics and practices.'],
  ['Can you work with our IT team?', 'Yes. We agree on what your team, Utopia and any other providers will own.'],
  ['Do we need to replace our software?', 'We first look at how the tools you use today support the workflow. We discuss replacement if the review identifies a need.'],
  ['What does an assessment cover?', 'We agree which workflows, systems, costs and risks to review. The assessment can identify gaps and help prioritize next steps.'],
  ['How much does it cost and how long does it take?', 'We confirm the scope, timing and any cost before the assessment begins.'],
  ['Can we use the products now?', 'Both products are in development. Contact us to discuss what is ready to review.'],
  ['Can you help with billing?', 'We review revenue workflows and system handoffs. We can discuss whether the work calls for billing specialists.'],
  ['What should I leave out of an inquiry?', 'Please leave out patient names, records, test results and other patient information.'],
] as const;

function ServiceIndex() {
  return <>
    <section className="section" id="solutions-overview"><div className="container">
      <SectionHead title="Explore the services" /><ServiceGrid />
    </div></section>
    <section className="section soft"><div className="container split-section">
      <div><h2>Find your starting point</h2><p>Start with the problem your team keeps running into, then see which service and case studies relate to it.</p>
        <InlineLink href="/solutions-work">See solutions and related work</InlineLink></div>
      <ul className="lined-links">
        <li><InlineLink href="/solutions/integrations">Orders or results get stuck between systems</InlineLink></li>
        <li><InlineLink href="/solutions/revenue-optimization">Staff spend too much time reconciling billing records</InlineLink></li>
        <li><InlineLink href="/solutions/managed-it">Technology costs rise without a clear reason</InlineLink></li>
        <li><InlineLink href="/solutions/ai-automation">Leadership has to assemble reports by hand</InlineLink></li>
        <li><InlineLink href="/solutions/engagement-workflows">Follow-up after discharge depends on scattered messages</InlineLink></li>
      </ul>
    </div></section>
    <section className="section"><div className="container">
      <SectionHead title="Work with the team you have" body="We can lead a defined project, add specialist capacity to your team or discuss ongoing support with clear responsibilities." />
      <div className="plain-grid">
        <article><h3>No internal IT team</h3><p>Agree on a defined technology support scope and who will own each responsibility.</p></article>
        <article><h3>A small IT team</h3><p>Add specialist capacity for work your team needs help covering.</p></article>
        <article><h3>An established IT department</h3><p>Bring in focused integration, architecture, implementation or advisory support.</p></article>
      </div>
    </div></section>
    <RelatedWork numbers={[1, 4]} title="From the problem to the work" />
    <FaqSection items={[
      ['Can we start with one problem?', 'Yes. We agree on the scope and what a focused project can address.'],
      ['How do you recommend a vendor?', 'We look at the systems, requirements and costs already present before recommending a platform.'],
    ]} />
  </>;
}

function ServiceDetail({ slug }: { slug: string }) {
  const detail = serviceDetails[slug];
  const service = services.find(item => item.slug === slug)!;
  return <main id="main">
    <PageIntro label={service.name} title={detail.title} parent={{ label: 'Services', href: '/solutions' }}
      actions={<><Button href="/assessment">Request an assessment</Button>
        {slug === 'integrations' && <Button href="/contact?intent=project" secondary>Discuss an integration</Button>}</>}>
      <p>{detail.lead}</p>
    </PageIntro>
    <section className="section"><div className="container split-section">
      <div><h2>{detail.issue[0]}</h2><p>{detail.issue[1]}</p>
        <EditorialImage art={serviceArt[slug]} className="editorial-card-art editorial-inset"
          sizes="(max-width: 767px) 100vw, 50vw" /></div>
      {slug === 'integrations' ? <IntegrationDiagram /> : <div className="workflow-panel">
        <h3>{detail.scope[0]}</h3><ul>{service.items.map(item => <li key={item}>{item}</li>)}</ul>
      </div>}
    </div></section>
    {detail.steps && <div className="container"><ol className="workflow-steps">{detail.steps.map(step => <li key={step}>{step}</li>)}</ol></div>}
    <section className="section soft"><div className="container split-section">
      <div><h2>{detail.scope[0]}</h2><p>{detail.scope[1]}</p></div>
      <div><h2>{detail.approach[0]}</h2><p>{detail.approach[1]}</p>
        {slug === 'integrations' && <InlineLink href="/resources/lis-emr-billing-handoffs">Read the integration guide</InlineLink>}
        {slug === 'managed-it' && <InlineLink href="/resources/review-healthcare-technology-costs">Read the technology cost guide</InlineLink>}
        {slug === 'revenue-optimization' && <InlineLink href="/partners">Explore billing partnerships</InlineLink>}
        {['integrations','managed-it'].includes(slug) && <p><InlineLink href="/about#technology-vendors">See the technology vendors we’ve worked with</InlineLink></p>}
      </div>
    </div></section>
    {slug === 'ai-automation' && <section className="section" id="lab-assistant"><div className="container split-section">
      <h2>Explore an AI assistant for lab operations</h2><div><StatusBadge>In development</StatusBadge>
        <p>The concept explores questions about test volume, turnaround time, waiting orders, client activity and billing follow-up.</p>
        <InlineLink href="/products/ai-agent">Explore the AI Agent in development</InlineLink></div>
    </div></section>}
    {slug === 'engagement-workflows' && <section className="section"><div className="container split-section">
      <h2>Explore the application in development</h2><div><p>See how the concept approaches aftercare coordination and digital group therapy workflows.</p>
        <InlineLink href="/products/behavioral-health-application">Explore the behavioral health application</InlineLink><br />
        <InlineLink href="/resources/behavioral-health-engagement">Read the behavioral health guide</InlineLink><br />
        <InlineLink href="/contact?intent=project">Discuss patient engagement workflows</InlineLink></div>
    </div></section>}
    <RelatedWork numbers={detail.related} title={slug === 'integrations' ? 'Integration work in practice' : undefined} />
    <FaqSection items={detail.faq} /><AssessmentCTA />
  </main>;
}

function IndustryDetail({ slug, label }: { slug: string; label: string }) {
  const detail = industryDetails[slug];
  return <main id="main">
    <PageIntro label={label} title={detail.title} parent={{ label: 'Industries', href: '/industries' }} actions={<Button href="/assessment">Request an assessment</Button>}><p>{detail.lead}</p></PageIntro>
    <section className="section"><div className="container">
      <SectionHead title={detail.issue[0]} body={detail.issue[1]} />
      <EditorialImage art={industryArt['/industries/' + slug]} className="editorial-cover editorial-inset" sizes={wideImageSizes} />
      {detail.steps && <ol className="workflow-steps">{detail.steps.map(step => <li key={step}>{step}</li>)}</ol>}
    </div></section>
    <section className="section soft"><div className="container split-section">
      <div><h2>{detail.scope[0]}</h2><p>{detail.scope[1]}</p>
        <ul className="lined-links">{serviceLinks.filter(link => detail.serviceSlugs.includes(link.href.split('/')[2])).map(link => <li key={link.href}><InlineLink href={link.href}>{link.label}</InlineLink></li>)}</ul>
      </div>
      <div><h2>{detail.approach[0]}</h2><p>{detail.approach[1]}</p></div>
    </div></section>
    <RelatedWork numbers={detail.related} /><FaqSection items={detail.faq} /><AssessmentCTA />
  </main>;
}

function ProductDetail({ agent }: { agent: boolean }) {
  const path = agent ? '/products/ai-agent' : '/products/behavioral-health-application';
  const intro = introductions[path];
  const contact = agent ? '/contact?intent=ai-agent' : '/contact?intent=patient-engagement';
  const action = agent ? 'Discuss the AI Agent' : 'Discuss the application';
  return <main id="main">
    <PageIntro label={intro.label} title={intro.title} parent={{ label: 'Products', href: '/products' }} actions={<Button href={contact}>{action}</Button>}>
      <StatusBadge>In development</StatusBadge><p>{intro.lead}</p>
    </PageIntro>
    <div className="container editorial-intro-media">
      <EditorialImage art={agent ? productEditorialArt.agent : productEditorialArt.behavioral}
        className="editorial-cover" sizes={wideImageSizes} />
    </div>
    {agent ? <>
      <section className="section"><div className="container split-section">
        <h2>Questions the Agent is being designed around</h2>
        <ul className="lined-links">{['How many tests were completed today?', 'Which orders are waiting?', 'How has client activity changed?', 'Which completed tests still need billing follow-up?'].map(question => <li key={question}>{question}</li>)}</ul>
      </div></section>
      <section className="section soft"><div className="container">
        <SectionHead title="How the intended workflow would work" />
        <ol className="workflow-steps">{['Agree on the question, approved sources and users', 'Ask the question', 'Review the answer against the available records', 'Let the responsible team decide the next action'].map(step => <li key={step}>{step}</li>)}</ol>
      </div></section>
      <AgentBoards />
      <section className="section"><div className="container split-section"><h2>What is still being defined</h2>
        <div><p>Supported systems, data coverage, access controls, answer validation, and rollout scope and timing are still being defined.</p><InlineLink href="/solutions/ai-automation">Explore data, AI and automation services</InlineLink></div>
      </div></section>
    </> : <>
      <section className="section"><div className="container"><SectionHead title="Who the application is being designed for" />
        <div className="plain-grid"><article><h3>Patient</h3><p>Follow progress, check in and communicate between visits.</p></article>
          <article><h3>Support person</h3><p>Take part in agreed activities with access defined by the organization and the patient’s consent.</p></article>
          <article><h3>Case manager</h3><p>Review coordination and follow-up context for the people they support.</p></article></div>
      </div></section>
      <ProductBoards />
      <section className="section"><div className="container split-section">
        <div><h2>What needs to be defined before use</h2><p>Care organizations need to define access, consent, clinical responsibility, escalation, information governance and connections to existing systems. Help requests and monitoring are design concepts.</p></div>
        <div><h2>What we’re exploring next</h2><p>Roadmap topics include digital worksheets, therapist-reviewed documentation, aftercare, alumni activities, wearables and integrations. The product name and rollout timing are still being defined.</p>
          <InlineLink href="/solutions/engagement-workflows">Explore patient engagement workflows</InlineLink></div>
      </div></section>
    </>}
    <RelatedWork numbers={agent ? [10] : [11, 12]} title="Related work in development" />
    <section className="shared-cta section dark"><div className="container">
      <h2>Discuss the intended workflow</h2><p>Tell us about the teams, handoffs and systems you’d like to improve. Please leave out patient information.</p>
      <Button href={contact}>{action}</Button>
    </div></section>
  </main>;
}

function Article({ slug, body }: { slug: string; body: string }) {
  const article = resourceConnections[slug];
  const text = body.replace(/^\*\*([^\n]+)\*\*$/gm, '## $1');
  return <main id="main">
    <PageIntro label="Guide" title={article.title} parent={{ label: 'Insights', href: '/resources' }}><p>{article.lead}</p></PageIntro>
    <div className="container editorial-intro-media">
      <EditorialImage art={homeInsightArt['/resources/' + slug]} className="editorial-cover" sizes={wideImageSizes} />
    </div>
    <section className="section"><article className="container prose"><Markdown remarkPlugins={[remarkGfm]}>{text}</Markdown>
      <div className="section-actions"><InlineLink href={article.href}>{article.action}</InlineLink>
        {slug === 'lis-emr-billing-handoffs' && <ChecklistDownload />}
        {!article.caseNumbers && <InlineLink href="/products/behavioral-health-application">Explore the application in development</InlineLink>}</div>
    </article></section>
    {article.caseNumbers && <RelatedWork numbers={article.caseNumbers} />}
    <AssessmentCTA />
  </main>;
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const route = '/' + slug.join('/');
  const study = getCase(slug);
  if (study) return <CaseDetail study={study} studies={caseStudies} />;
  const record = records.find(item => item.route === route && !isCase(route));
  if (!record) notFound();

  if (route === '/about') return <AboutPage />;
  if (slug.length === 2) {
    if (slug[0] === 'solutions') return <ServiceDetail slug={slug[1]} />;
    if (slug[0] === 'industries') return <IndustryDetail slug={slug[1]} label={record.label} />;
    if (slug[0] === 'products') return <ProductDetail agent={slug[1] === 'ai-agent'} />;
    if (slug[0] === 'resources') return <Article slug={slug[1]} body={record.body} />;
  }
  const intro = introductions[route];
  if (!intro) return <main id="main">
    <PageIntro label={record.label} title={record.title} compact />
    <section className="section"><article className="container prose">
      <Markdown remarkPlugins={[remarkGfm]}>{record.body.replace(/^\*\*([^\n]+)\*\*$/gm, '## $1')}</Markdown>
    </article></section>
  </main>;

  return <main id="main">
    <PageIntro label={intro.label} title={intro.title} actions={
      route === '/partners' ? <Button href="/contact?intent=partnership">Discuss a partnership</Button> :
      route === '/products' || route === '/resources' ? undefined :
      <><Button href="/assessment">Request an assessment</Button>{route === '/solutions' && <Button href="/case-studies" secondary>View case studies</Button>}</>
    }><p>{intro.lead}</p></PageIntro>
    {route === '/solutions' && <ServiceIndex />}
    {route === '/industries' && <>
      <section className="section"><div className="container"><SectionHead title="Explore your industry" /><IndustryGrid /></div></section>
      <section className="section soft"><div className="container split-section">
        <div><h2>Manufacturing experience</h2><p>Our team has enterprise technology experience in manufacturing. If you have a specific systems, workflow or reporting project, tell us what you’re working on.</p>
          <InlineLink href="/contact?intent=project">Contact us about a manufacturing project</InlineLink><br /><InlineLink href="/about">About Utopia</InlineLink>
          <EditorialImage art={companyEditorialArt.manufacturing} className="editorial-card-art editorial-inset"
            sizes="(max-width: 767px) 100vw, 50vw" />
        </div>
        <div><h2>Working alongside your team</h2><p>We agree on the expertise and capacity you need, and what your team and providers will continue to own.</p><InlineLink href="/how-we-work">See how we work</InlineLink></div>
      </div></section>
    </>}
    {route === '/resources' && <>
      <section className="section soft"><div className="container"><SectionHead title="Explore the guides" /><InsightGrid /></div></section>
      <FaqSection items={generalFaq} />
    </>}
    {route === '/products' && <>
      <ProductShowcase />
      <section className="shared-cta section dark"><div className="container"><h2>Discuss the product direction</h2>
        <p>Tell us what you’d like to improve in your lab or care workflow. Please leave out patient information.</p>
        <div className="button-row"><Button href="/contact?intent=products">Discuss the product</Button><Button href="/solutions" secondary>Explore services</Button></div>
      </div></section>
    </>}
    {route === '/how-we-work' && <>
      <ProcessCards showLink={false} />
      <section className="section"><div className="container split-section">
        <h2>What a roadmap makes clear</h2>
        <div><p>A roadmap explains why each priority matters, what it depends on, who owns the work, and how you’ll measure and review the result.</p>
          <p>Timing depends on the agreed scope. We document administrative access, systems and provider responsibilities so your team can manage the next decision.</p></div>
      </div></section>
      <RelatedWork numbers={[13, 14]} />
      <section className="section"><div className="container"><SectionHead title="Ways to work together" />
        <div className="plain-grid">
          <article><h3>Specialist project</h3><p>Agree on scope and deliver a defined integration, infrastructure or workflow change.</p><InlineLink href="/contact?intent=project">Discuss a project</InlineLink></article>
          <article><h3>Ongoing technology partnership</h3><p>Define a support scope, agree on ownership and set a schedule for reviewing progress.</p><InlineLink href="/assessment">Discuss ongoing support</InlineLink></article>
          <article><h3>Advisory &amp; specialist capacity</h3><p>Work alongside your internal team on architecture, implementation or roadmap decisions, with a clear handover.</p><InlineLink href="/contact?intent=advisory">Discuss advisory support</InlineLink></article>
        </div>
      </div></section>
      <section className="section soft"><div className="container split-section">
        <h2>Disciplines we bring into the work</h2>
        <div><p>We assess priorities, help run and protect systems, connect data, automate repeated work, and review what improved. The mix depends on your organization and the work you agree to undertake.</p><InlineLink href="/solutions">Explore services</InlineLink></div>
      </div></section>
    </>}
    {route === '/partners' && <>
      <div className="container editorial-intro-media">
        <EditorialImage art={companyEditorialArt.partners} className="editorial-cover" sizes={wideImageSizes} />
      </div>
      <section className="section"><div className="container split-section">
        <div><h2>Where we can help</h2><p>We can scope and map interfaces, connect client lab and billing systems, support new client onboarding, and coordinate technical work. White-label delivery can be part of an agreed scope.</p></div>
        <div><h2>How the partnership works</h2><ol><li>Understand the client workflow.</li><li>Confirm access and dependencies.</li><li>Agree on delivery, communication, branding and ownership.</li><li>Build, test and document the connection.</li></ol><InlineLink href="/solutions/integrations">Explore healthcare integrations</InlineLink></div>
      </div></section>
      <RelatedWork numbers={[1, 2]} title="Related integration work" />
      <FaqSection items={[
        ['Can the work be white-label?', 'Yes. We agree on client-facing branding, support and responsibilities with each partner.'],
        ['Can you complement our implementation team?', 'Yes. We can take on a defined part of the work alongside the team you already have.'],
        ['How do you estimate the cost?', 'We review the systems, access, testing and dependencies before scoping and pricing the work.'],
      ]} />
      <section className="shared-cta section dark"><div className="container"><h2>Have a client integration to discuss?</h2><Button href="/contact?intent=partnership">Discuss a partnership</Button></div></section>
    </>}
    {!['/products', '/partners'].includes(route) && <AssessmentCTA title={route === '/resources' ? 'Have a workflow to review?' : undefined} />}
  </main>;
}
