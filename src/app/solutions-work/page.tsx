import { EditorialImage } from '@/components/editorial-image';
import { caseStudyArt } from '@/content/archive-case-art';
import { caseHref, caseStudies, featuredCases } from '@/app/case-studies/case-studies';
import { AssessmentCTA, Button, InlineLink, PageIntro, SectionHead, StatusBadge } from '@/components/ui';
import { serviceLinks } from '@/content/navigation';
import { pageMetadata } from '@/lib/content/metadata';

const title = 'Find a solution for the problem you’re facing';
const description = 'See how Utopia approaches issues in billing, integrations, daily workflows, technology costs, infrastructure and reporting.';
export const metadata = pageMetadata('/solutions-work', title, description);

const topics = [
  [1, 'Billing and lab records take too much time to reconcile.'],
  [2, 'Orders, results or billing data get stuck between systems.'],
  [3, 'Routine work relies on manual handoffs and knowledge held by a few people.'],
  [4, 'Technology costs are rising, and it’s unclear what each subscription covers.'],
  [5, 'Aging infrastructure interrupts access or limits growth.'],
  [6, 'Leadership can’t see the same numbers across lab, billing and finance.'],
  [7, 'Staff lose connectivity in parts of the facility.'],
  [8, 'The team can’t say what it could restore after an outage.'],
  [9, 'It’s hard to see who has access or which systems are protected.'],
  [10, 'The organization wants to use AI and needs to decide where it would help.'],
  [11, 'Follow-up after discharge depends on scattered calls and messages.'],
  [12, 'Group sessions generate paperwork before and after care.'],
  [13, 'Technology decisions are reactive, and priorities keep shifting.'],
  [14, 'The organization depends on one provider for access and documentation.'],
] as const;

const sections = [
  ['featured-work', 'Featured solutions'],
  ['more-solutions', 'More solutions'],
  ['case-studies', 'Case studies'],
  ['how-we-work', 'How we work'],
];

function TopicList({ entries, featured = false }: { entries: readonly (typeof topics)[number][]; featured?: boolean }) {
  return <div className={featured ? 'work-featured' : 'work-more'}>{entries.map(([number, issue]) => {
    const study = caseStudies.find(item => item.number === number)!;
    const service = serviceLinks.find(item => item.href === '/solutions/' + study.services[0]);
    return <article id={featured ? `work-solution-${number === 6 ? 9 : number}` : undefined} className="work-topic" key={number}>
      <EditorialImage art={caseStudyArt[study.slug]} />
      <div>
        {study.status !== 'Project case study' && <StatusBadge>{study.status}</StatusBadge>}
        <h3>{study.solution}</h3>
        <dl className="work-facts">
          <div><dt>The problem</dt><dd>{issue}</dd></div>
          <div><dt>{study.status === 'In development' ? 'What we’re exploring' : 'What Utopia did'}</dt><dd>{study.solutionText}</dd></div>
          <div><dt>{study.status === 'Project case study' ? 'What changed' : 'Intended benefits'}</dt><dd>{study.outcomes[0]}</dd></div>
        </dl>
        <div className="section-actions"><InlineLink href={caseHref(study)}>Read the case study</InlineLink>
          <InlineLink href={service?.href ?? '/how-we-work'}>{service?.label ?? 'How we work'}</InlineLink>
          {number >= 10 && number <= 12 && <InlineLink href={number === 10 ? '/products/ai-agent' : '/products/behavioral-health-application'}>Explore the product in development</InlineLink>}
        </div>
      </div>
    </article>;
  })}</div>;
}

export default function SolutionsWorkPage() {
  return <main id="main">
    <PageIntro label="Solutions & Work" title={title} actions={<><Button href="#featured-work" icon="down">See featured solutions</Button><Button href="/assessment" secondary>Request an assessment</Button></>}>
      <p>{description}</p>
    </PageIntro>
    <nav className="section-nav" aria-label="Solutions and work sections"><div className="container">
      {sections.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
    </div></nav>
    <section className="section" id="featured-work"><div className="container">
      <SectionHead title="Featured solutions and related work" />
      <TopicList entries={topics.slice(0, 6)} featured />
    </div></section>
    <section className="section soft" id="more-solutions"><div className="container">
      <SectionHead title="More problems we can help with" />
      <TopicList entries={topics.slice(6)} />
    </div></section>
    <section className="section" id="case-studies"><div className="container split-section">
      <div><h2>Explore all case studies</h2><div className="section-actions"><Button href="/case-studies">View all case studies</Button><InlineLink href="/solutions">Explore services</InlineLink></div></div>
      <ul className="lined-links">{featuredCases.map(study => <li key={study.slug}><InlineLink href={caseHref(study)}>{study.title}</InlineLink></li>)}</ul>
    </div></section>
    <section className="section soft" id="how-we-work"><div className="container split-section">
      <h2>How work starts</h2><div><p>We review what’s causing the problem, agree on the priorities and work alongside your team to carry them out.</p><InlineLink href="/how-we-work">See how we work</InlineLink></div>
    </div></section>
    <AssessmentCTA />
  </main>;
}
