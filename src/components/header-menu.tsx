import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from '@phosphor-icons/react/dist/ssr/ArrowRight';
import { ArrowsLeftRight } from '@phosphor-icons/react/dist/ssr/ArrowsLeftRight';
import { Buildings } from '@phosphor-icons/react/dist/ssr/Buildings';
import { ChartLine } from '@phosphor-icons/react/dist/ssr/ChartLine';
import { ClipboardText } from '@phosphor-icons/react/dist/ssr/ClipboardText';
import { EnvelopeSimple } from '@phosphor-icons/react/dist/ssr/EnvelopeSimple';
import { Flask } from '@phosphor-icons/react/dist/ssr/Flask';
import { Handshake } from '@phosphor-icons/react/dist/ssr/Handshake';
import { Question } from '@phosphor-icons/react/dist/ssr/Question';
import { Receipt } from '@phosphor-icons/react/dist/ssr/Receipt';
import { ShieldCheck } from '@phosphor-icons/react/dist/ssr/ShieldCheck';
import { DeviceMobile } from '@phosphor-icons/react/dist/ssr/DeviceMobile';
import { Sparkle } from '@phosphor-icons/react/dist/ssr/Sparkle';
import { UserCircle } from '@phosphor-icons/react/dist/ssr/UserCircle';
import { UsersThree } from '@phosphor-icons/react/dist/ssr/UsersThree';
import { BookOpen } from '@phosphor-icons/react/dist/ssr/BookOpen';
import { CaseVisual } from '@/app/case-studies/_components/case-visual';
import type { MenuGroup, MenuIcon } from '@/content/navigation';

const icons: Record<MenuIcon, typeof ArrowRight> = {
  integration: ArrowsLeftRight, security: ShieldCheck, billing: Receipt, data: ChartLine,
  engagement: UsersThree, work: ClipboardText, lab: Flask, clinic: Buildings, app: DeviceMobile,
  ai: Sparkle, guide: BookOpen, question: Question, about: UserCircle, partners: Handshake, contact: EnvelopeSimple,
};

export function HeaderMenu({ group, id, path, open, onFollow }: {
  group: MenuGroup;
  id: string;
  path: string;
  open: boolean;
  onFollow: () => void;
}) {
  const { feature } = group;

  return <div className="nav-panel" id={id} hidden={!open}>
    <div className="container mega-content">
      <div className="mega-intro">
        <p className="mega-label">{group.label}</p>
        <p className="mega-summary">{group.intro}</p>
        <Link className="mega-index" href={group.href} aria-current={path === group.href ? 'page' : undefined} onClick={onFollow}>
          {group.indexLabel}<ArrowRight size={17} aria-hidden="true" />
        </Link>
      </div>
      <ul className="mega-links">
        {group.entries.map(({ href, icon, label, description }) => {
          const Icon = icons[icon];
          return <li key={href}>
            <Link className="mega-row" href={href} onClick={onFollow} aria-current={path === href && href !== group.href ? 'page' : undefined}>
              <span className="mega-icon"><Icon size={20} aria-hidden="true" /></span>
              <span className="mega-row-copy">
                <span className="mega-title">{label}</span>
                <span className="mega-description">{description}</span>
              </span>
            </Link>
          </li>;
        })}
      </ul>
      <Link className="mega-feature" href={feature.href} onClick={onFollow} aria-current={
        path === feature.href && !group.entries.some(entry => entry.href === path) ? 'page' : undefined
      }>
        <div className="mega-feature-media">
          {'src' in feature.media
            ? <Image src={feature.media.src} alt="" fill sizes="(min-width: 1440px) 360px, (min-width: 1024px) 27vw, 1px"
                style={{ objectPosition: feature.media.position }} />
            : <CaseVisual type={feature.media.diagram} />}
          <span className="mega-badge">{feature.badge}</span>
        </div>
        <div className="mega-feature-copy">
          <span className="mega-category">{feature.category}</span>
          <span className="mega-title">{feature.label}</span>
        </div>
        <ArrowRight className="mega-feature-arrow" size={17} aria-hidden="true" />
      </Link>
    </div>
  </div>;
}
