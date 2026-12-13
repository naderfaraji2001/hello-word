import Link from 'next/link';
import { ArrowUpRight } from '@phosphor-icons/react/dist/ssr/ArrowUpRight';
import { ArrowsLeftRight } from '@phosphor-icons/react/dist/ssr/ArrowsLeftRight';
import { ChartLine } from '@phosphor-icons/react/dist/ssr/ChartLine';
import { ShieldCheck } from '@phosphor-icons/react/dist/ssr/ShieldCheck';
import { Receipt } from '@phosphor-icons/react/dist/ssr/Receipt';
import { UsersThree } from '@phosphor-icons/react/dist/ssr/UsersThree';
import { services } from '@/content/site';
import { industries } from '@/content/navigation';
import { companyEditorialArt, homeInsightArt, industryArt, serviceArt } from '@/content/editorial-art';
import { repository } from '@/lib/content/repository';
import { EditorialImage } from './editorial-image';
import { Button, InlineLink } from './ui';

const serviceIcons = [ArrowsLeftRight, ShieldCheck, Receipt, ChartLine, UsersThree];

export function ServiceGrid() {
  return <div className="service-grid">{services.map((service, index) => {
    const Icon = serviceIcons[index];
    return <Link className="service-card" key={service.slug} href={'/solutions/' + service.slug}>
      <EditorialImage art={serviceArt[service.slug]} className="editorial-card-art service-card-art" />
      <span className="tile-icon"><Icon size={24} aria-hidden="true" /></span>
      <h3>{service.name}</h3><p>{service.description}</p>
      <span className="inline-link">Explore service <ArrowUpRight size={17} aria-hidden="true" /></span>
    </Link>;
  })}</div>;
}

export function IndustryGrid({ primaryOnly = false }: { primaryOnly?: boolean }) {
  return <div className={`industry-grid ${primaryOnly ? 'industry-primary' : ''}`}>
    {industries.slice(0, primaryOnly ? 2 : undefined).map(item => (
      <Link className="industry-card" key={item.href} href={item.href}>
        <EditorialImage art={industryArt[item.href]} className="editorial-card-art industry-card-art"
          sizes="(max-width: 767px) 100vw, (max-width: 1440px) 50vw, 656px" />
        <div className="industry-card-copy"><h3>{item.label}</h3><p>{item.description}</p><ArrowUpRight size={21} aria-hidden="true" /></div>
      </Link>
    ))}
  </div>;
}

export function InsightGrid() {
  return <div className="insight-grid">{repository.getResources().map(article => (
    <article className="insight-card" key={article.route}>
      <EditorialImage art={homeInsightArt[article.route]} />
      <div>
        <p className="eyebrow">Guide · {Math.ceil(article.body.split(/\s+/).length / 200)} min read</p>
        <h3><Link href={article.route}>{article.title}</Link></h3>
        <p>{article.excerpt}</p>
        <InlineLink href={article.route}>Read the guide</InlineLink>
      </div>
    </article>
  ))}</div>;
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
      <div className="split-section process-intro">
        <div><h2>How we work with your team</h2>
          <p>You retain access to your systems. We define responsibilities with your team and the providers you already work with.</p></div>
        <EditorialImage art={companyEditorialArt.process} className="editorial-card-art editorial-inset"
          sizes="(max-width: 767px) 100vw, 50vw" />
      </div>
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
