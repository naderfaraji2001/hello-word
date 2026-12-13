import Link from 'next/link';
import { ArrowUpRight } from '@phosphor-icons/react/dist/ssr/ArrowUpRight';
import { ArrowDown } from '@phosphor-icons/react/dist/ssr/ArrowDown';
import { assessmentScope } from '@/content/navigation';

export function Button({ href, children, secondary = false, icon = 'up-right', onClick }: {
  href: string; children: React.ReactNode; secondary?: boolean; icon?: 'up-right' | 'down'; onClick?: () => void;
}) {
  const Icon = icon === 'down' ? ArrowDown : ArrowUpRight;
  return <Link className={`button ${secondary ? 'secondary' : ''}`} href={href} onClick={onClick}>
    <span>{children}</span><span className="button-icon"><Icon aria-hidden="true" size={17} /></span>
  </Link>;
}

export function InlineLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link className="inline-link" href={href}>{children}<ArrowUpRight size={17} aria-hidden="true" /></Link>;
}

export function StatusBadge({ children }: { children: React.ReactNode }) {
  return <span className="status-badge">{children}</span>;
}

export function PageIntro({ label, title, children, actions, parent, compact = false }: {
  label: string; title: React.ReactNode; children?: React.ReactNode; actions?: React.ReactNode;
  parent?: { label: string; href: string }; compact?: boolean;
}) {
  return <section className={`night-intro page-hero dark ${compact ? 'intro-compact' : ''}`}>
    <div className="container">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Home</Link><span aria-hidden="true">/</span>
        {parent && <><Link href={parent.href}>{parent.label}</Link><span aria-hidden="true">/</span></>}
        <span aria-current="page">{label}</span>
      </nav>
      <h1>{title}</h1>
      {children && <div className="intro-lead">{children}</div>}
      {actions && <div className="button-row">{actions}</div>}
    </div>
  </section>;
}

export function SectionHead({ eyebrow, title, body, href, action }: {
  eyebrow?: string; title: React.ReactNode; body?: string; href?: string; action?: string;
}) {
  return <header className="section-head">
    <div>{eyebrow && <p className="eyebrow">{eyebrow}</p>}<h2>{title}</h2></div>
    {(body || href) && <div>{body && <p>{body}</p>}{href && action && <InlineLink href={href}>{action}</InlineLink>}</div>}
  </header>;
}

export function AssessmentCTA({ title = 'Where should we start?' }: { title?: string }) {
  return <section className="shared-cta section dark">
    <div className="container">
      <h2>{title}</h2>
      <p>Tell us what is getting in the way. We’ll review your request and discuss what an assessment could cover.</p>
      <div className="button-row"><Button href="/assessment">Request an assessment</Button><Button href="/contact" secondary>Contact Utopia</Button></div>
      <p className="small">{assessmentScope}</p>
    </div>
  </section>;
}
