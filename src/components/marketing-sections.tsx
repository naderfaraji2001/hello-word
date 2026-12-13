import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from '@phosphor-icons/react/dist/ssr/ArrowUpRight';
import { ArrowsLeftRight } from '@phosphor-icons/react/dist/ssr/ArrowsLeftRight';
import { ChartLine } from '@phosphor-icons/react/dist/ssr/ChartLine';
import { ShieldCheck } from '@phosphor-icons/react/dist/ssr/ShieldCheck';
import { Receipt } from '@phosphor-icons/react/dist/ssr/Receipt';
import { UsersThree } from '@phosphor-icons/react/dist/ssr/UsersThree';
import { Flask } from '@phosphor-icons/react/dist/ssr/Flask';
import { Buildings } from '@phosphor-icons/react/dist/ssr/Buildings';
import { services } from '@/content/site';
import { industries } from '@/content/navigation';
import { repository } from '@/lib/content/repository';
import { CaseVisual } from '@/app/case-studies/_components/case-visual';
import type { CaseStudyVisualType } from '@/app/case-studies/_components/case-types';
import { Button, InlineLink, SectionHead } from './ui';

const serviceIcons = [ArrowsLeftRight, ShieldCheck, Receipt, ChartLine, UsersThree];
const industryIcons = [Flask, UsersThree, Buildings];

export function ServiceGrid() {
  return <div className="service-grid">{services.map((service, index) => {
    const Icon = serviceIcons[index];
    return <Link className="service-card" key={service.slug} href={'/solutions/' + service.slug}>
      <span className="tile-icon"><Icon size={24} aria-hidden="true" /></span>
      <h3>{service.name}</h3><p>{service.description}</p>
      <span className="inline-link">Explore service <ArrowUpRight size={17} aria-hidden="true" /></span>
    </Link>;
  })}</div>;
}

export function IndustryGrid({ primaryOnly = false }: { primaryOnly?: boolean }) {
  return <div className={`industry-grid ${primaryOnly ? 'industry-primary' : ''}`}>
    {industries.slice(0, primaryOnly ? 2 : undefined).map((item, index) => {
      const Icon = industryIcons[index];
      return <Link className="industry-card" key={item.href} href={item.href}>
        <div className={`industry-art industry-art-${index}`}>
          {index === 0 ? <Image src="/media/hero-operations-overhead.webp" width={1250} height={833}
            alt="Illustration of a laboratory workstation" sizes="(max-width: 767px) 100vw, 45vw" /> : <Icon size={72} weight="thin" aria-hidden="true" />}
        </div>
        <div className="industry-card-copy"><h3>{item.label}</h3><p>{item.description}</p><ArrowUpRight size={21} aria-hidden="true" /></div>
      </Link>;
    })}
  </div>;
}

const insightVisuals: CaseStudyVisualType[] = ['integration-flow', 'cost-reduction', 'patient-journey'];
export function InsightGrid() {
  return <div className="insight-grid">{repository.getResources().map((article, index) => <article className="insight-card" key={article.route}>
    <CaseVisual type={insightVisuals[index]} />
    <div>
      <p className="eyebrow">Guide · {Math.ceil(article.body.split(/\s+/).length / 200)} min read</p>
      <h3><Link href={article.route}>{article.title}</Link></h3>
      <p>{article.excerpt}</p>
      <InlineLink href={article.route}>Read the guide</InlineLink>
    </div>
  </article>)}</div>;
}

const process = [
  ['Understand', 'Walk through the workflow, systems and costs with the people who do the work.'],
  ['Prioritize', 'Agree on what to address first based on impact, urgency, cost and effort.'],
  ['Implement', 'Put the agreed changes in place with your team and providers. Document how the work is handed over.'],
  ['Review', 'Review what changed, clarify ownership and decide what needs attention next.'],
];

export function ProcessCards({ showLink = true }: { showLink?: boolean }) {
  return <section className="section dark process-band">
    <div className="container">
      <SectionHead title="How we work with your team" body="You retain access to your systems. We define responsibilities with your team and the providers you already work with." />
      <ol className="process-cards">{process.map(([title, body], index) => <li key={title}>
        <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span><h3>{title}</h3><p>{body}</p>
      </li>)}</ol>
      {showLink && <div className="section-actions"><Button href="/how-we-work" secondary>See how we work</Button></div>}
    </div>
  </section>;
}

export function FaqList({ items }: { items: readonly (readonly [string, string])[] }) {
  return <div className="faq-list">{items.map(([question, answer]) => <details key={question}>
    <summary>{question}<span aria-hidden="true"></span></summary><p>{answer}</p>
  </details>)}</div>;
}
