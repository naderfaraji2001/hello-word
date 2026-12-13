import { Suspense } from 'react';
import { AssessmentCTA, Button, InlineLink, PageIntro, SectionHead } from '@/components/ui';
import { pageMetadata } from '@/lib/content/metadata';
import { CaseCard } from './_components/case-card';
import { CaseCollection } from './_components/case-collection';
import { caseStudies } from './case-studies';
import styles from './_components/case-studies.module.css';

const imageSizes = '(max-width: 619px) 100vw, (max-width: 950px) 50vw, (max-width: 1440px) 33vw, 440px';
const title = 'Case studies in healthcare technology and operations';
const description = 'Explore how organizations addressed integration, billing, infrastructure and workflow problems. See what was done and what changed.';
export const metadata = pageMetadata('/case-studies', title, description);

export default function CaseStudiesPage() {
  const cards = caseStudies.map(study => ({
    slug: study.slug, status: study.status, categories: study.categories, content: <CaseCard study={study} imageSizes={imageSizes} />,
  }));
  return <main id="main">
    <PageIntro label="Case Studies" title={title} actions={<Button href="#all-work" icon="down">Browse all case studies</Button>}>
      <p>{description}</p>
    </PageIntro>
    <section className="section" id="case-studies">
      <div className="container" id="all-work">
        <SectionHead title="Browse by the issue you’re working on" />
        <Suspense fallback={<div className={styles.grid}>{caseStudies.map(study => <CaseCard key={study.slug} study={study} heading="h2" imageSizes={imageSizes} />)}</div>}>
          <CaseCollection cards={cards} />
        </Suspense>
        <div className="section-actions"><InlineLink href="/solutions-work">Find a solution by problem</InlineLink></div>
      </div>
    </section>
    <AssessmentCTA title="Have a similar challenge?" />
  </main>;
}
