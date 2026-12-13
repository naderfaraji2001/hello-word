'use client';

import { Fragment, type ReactNode } from 'react';
import { useSearchParams } from 'next/navigation';
import { caseFilters, type CaseStudy, type CaseStudyFilter } from './case-types';
import styles from './case-studies.module.css';

type Card = Pick<CaseStudy, 'slug' | 'categories' | 'status'> & { content: ReactNode };
const statusFilters = ['Project case study', 'In development', 'Intended benefits'] as const;
type Status = (typeof statusFilters)[number];

export function CaseCollection({ cards }: { cards: readonly Card[] }) {
  const params = useSearchParams();
  const category = caseFilters.find(({ id }) => id === params.get('category'))?.id ?? 'all';
  const status = statusFilters.find(value => value === params.get('status')) ?? '';

  function select(nextCategory: CaseStudyFilter, nextStatus: Status | '') {
    const url = new URL(window.location.href);
    if (nextCategory === 'all') url.searchParams.delete('category');
    else url.searchParams.set('category', nextCategory);
    if (nextStatus) url.searchParams.set('status', nextStatus);
    else url.searchParams.delete('status');
    if (url.href !== window.location.href) window.history.pushState(null, '', url);
  }

  const visibleCards = cards.filter(card => (category === 'all' || card.categories.includes(category)) && (!status || card.status === status));
  const projects = visibleCards.filter(card => card.status === 'Project case study');
  const concepts = visibleCards.filter(card => card.status !== 'Project case study');

  return <>
    <div className={styles.filters} role="group" aria-label="Filter case studies by topic">
      {caseFilters.map(({ id, label }) => <button key={id} type="button" aria-pressed={category === id}
        aria-controls="case-study-grid" onClick={() => select(id, status)}>{label}</button>)}
    </div>
    <div className={styles.resultBar}>
      <p role="status">{visibleCards.length} {visibleCards.length === 1 ? 'case study' : 'case studies'}</p>
      <div><label htmlFor="case-status">Status</label><select id="case-status" value={status} onChange={event => select(category, event.target.value as Status | '')}>
        <option value="">All statuses</option>
        {statusFilters.map(value => <option key={value}>{value}</option>)}
      </select></div>
      {(category !== 'all' || status) && <button className="text-button" type="button" onClick={() => select('all', '')}>Clear filters</button>}
    </div>
    <div id="case-study-grid">
      {!visibleCards.length && <p className={styles.empty}>No case studies match these filters.</p>}
      {projects.length > 0 && <section className={styles.group}><h2>Project case studies</h2>
        <div className={styles.grid}>{projects.map(card => <Fragment key={card.slug}>{card.content}</Fragment>)}</div>
      </section>}
      {concepts.length > 0 && <section className={styles.group}><h2>Work in development and intended benefits</h2>
        <div className={styles.grid}>{concepts.map(card => <Fragment key={card.slug}>{card.content}</Fragment>)}</div>
      </section>}
    </div>
  </>;
}
