import { AssessmentCTA, InlineLink, PageIntro, StatusBadge } from '@/components/ui';
import { serviceLinks } from '@/content/navigation';
import { cases } from '@/content/site';
import { CaseCard } from './case-card';
import type { CaseStudy } from './case-types';
import { EditorialImage, wideImageSizes } from '@/components/editorial-image';
import { caseStudyArt } from '@/content/archive-case-art';
import styles from './case-studies.module.css';

const labComparisons = [
  ['Business intelligence', 'Leadership pulled together reports from separate lab, billing and finance systems.', 'A data warehouse and Microsoft reporting brought those sources into a consolidated reporting view.'],
  ['Customer service', 'Staff transferred laboratory information to customer service using Excel.', 'A connection from the laboratory system to the customer-service platform reduced manual file handling.'],
  ['LIS and EMR', 'Orders and results moved between separate systems through manual handoffs.', 'Interfaces connected clinical and laboratory workflows through middleware.'],
  ['Billing', 'Separate lab and billing records had to be moved and reconciled manually.', 'An interface linked the laboratory information system with billing.'],
];

export function CaseDetail({ study, studies }: { study: CaseStudy; studies: readonly CaseStudy[] }) {
  const hasResults = study.status === 'Project case study';
  const beforeAfter = cases.find(record => record.slug === study.slug);
  const related = studies.filter(candidate => study.related.includes(candidate.number));
  const nextProduct = study.number === 10 ? '/products/ai-agent' : '/products/behavioral-health-application';

  return <main id="main">
    <PageIntro label={study.solution} parent={{ label: 'Case Studies', href: '/case-studies' }} title={study.title}
      actions={<InlineLink href="/case-studies">All case studies</InlineLink>}>
      <div className={styles.detailMeta}><StatusBadge>{study.status}</StatusBadge><span>{study.organization}</span></div>
      <p>{study.outcomes[0]}</p>
    </PageIntro>

    <div className={`container ${styles.detailMedia}`}><EditorialImage art={caseStudyArt[study.slug]} className="editorial-cover" sizes={wideImageSizes} /></div>
    <section className="section">
      <div className={`container ${styles.detailBody}`}>
        <section><h2>The challenge</h2><p>{study.challenge}</p></section>
        <section><h2>{study.status === 'In development' ? 'What we’re exploring' : 'What Utopia did'}</h2><p>{study.solutionText}</p></section>
        <section><h2>{hasResults ? 'Reported project outcome' : 'Intended benefits'}</h2><p>{study.outcomes[0]}</p></section>
        {study.status === 'In development' && <InlineLink href={nextProduct}>Explore the product in development</InlineLink>}
      </div>
    </section>
    {beforeAfter && <section className="section soft">
      <div className="container">
        <h2>The workflow before and after</h2>
        <div className={styles.beforeAfter}>
          <article><h3>Before</h3><p>{beforeAfter.before}</p></article><article><h3>After</h3><p>{beforeAfter.after}</p></article>
        </div>
        {study.number === 18 && <div className="faq-list">
          {labComparisons.map(([label, before, after]) => <details key={label}><summary>{label}<span aria-hidden="true" /></summary>
            <div className={styles.beforeAfter}><article><h3>Before</h3><p>{before}</p></article><article><h3>After</h3><p>{after}</p></article></div>
          </details>)}
        </div>}
      </div>
    </section>}
    <section className="section">
      <div className="container">
        <h2>Related services and case studies</h2>
        <div className="section-actions">
          {study.services.map(slug => {
            const service = serviceLinks.find(item => item.href === '/solutions/' + slug);
            return <InlineLink key={slug} href={service?.href ?? '/how-we-work'}>{service?.label ?? 'How we work'}</InlineLink>;
          })}
        </div>
        <div className={styles.grid}>{related.map(candidate => <CaseCard key={candidate.slug} study={candidate} />)}</div>
      </div>
    </section>
    <AssessmentCTA title="Discuss a similar problem" />
  </main>;
}
