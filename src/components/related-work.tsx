import { CaseCard } from '@/app/case-studies/_components/case-card';
import { caseStudies } from '@/app/case-studies/case-studies';
import { InlineLink, SectionHead } from './ui';

export function RelatedWork({ numbers, title = 'Related case studies' }: { numbers: readonly number[]; title?: string }) {
  return <section className="section soft"><div className="container">
    <SectionHead title={title} href="/case-studies" action="View all case studies" />
    <div className="featured-cases">{numbers.map(number => {
      const study = caseStudies.find(item => item.number === number);
      return study && <CaseCard key={number} study={study} />;
    })}</div>
    <div className="section-actions"><InlineLink href="/solutions-work">See solutions and related work</InlineLink></div>
  </div></section>;
}
