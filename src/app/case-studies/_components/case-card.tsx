import { ArrowUpRight } from '@phosphor-icons/react/dist/ssr/ArrowUpRight';
import Link from 'next/link';
import { EditorialImage } from '@/components/editorial-image';
import { caseStudyArt } from '@/content/archive-case-art';
import { StatusBadge } from '@/components/ui';
import { caseHref } from '../case-studies';
import type { CaseStudy } from './case-types';
import styles from './case-studies.module.css';

export function CaseOutcomes({ outcomes }: { outcomes: readonly string[] }) {
  return <ul className={styles.outcomes}>{outcomes.map(outcome => <li key={outcome}>{outcome}</li>)}</ul>;
}

export function CaseLink({ study }: { study: CaseStudy }) {
  return <Link className="inline-link" href={caseHref(study)} aria-label={`Read the case study: ${study.title}`}>
    Read the case study <ArrowUpRight aria-hidden="true" size={17} />
  </Link>;
}

export function CaseCard({ study, heading = 'h3', imageSizes }: {
  study: CaseStudy;
  heading?: 'h2' | 'h3';
  imageSizes?: string;
}) {
  const Heading = heading;
  return <article className={styles.card}>
    <EditorialImage art={caseStudyArt[study.slug]} sizes={imageSizes} />
    <div className={styles.cardContent}>
      <p className="eyebrow">{study.organization}</p>
      {study.status !== 'Project case study' && <StatusBadge>{study.status}</StatusBadge>}
      <Heading>{study.title}</Heading>
      <p>{study.challenge}</p>
      <p className={styles.cardOutcome}>{study.outcomes[0]}</p>
      <CaseLink study={study} />
    </div>
  </article>;
}
