import Image from 'next/image';
import Link from 'next/link';
import { companyLinks, guideLinks, industries, productLinks, serviceLinks, type NavLink } from '@/content/navigation';
import { CookieSettingsButton } from './cookie-consent';

function FooterGroup({ label, href, links }: { label: string; href?: string; links: NavLink[] }) {
  return <div className="footer-group">
    <h2>{href ? <Link href={href}>{label}</Link> : label}</h2>
    <ul>{links.map(link => <li key={link.href}><Link href={link.href}>{link.label}</Link></li>)}</ul>
  </div>;
}

export function Footer() {
  return <footer className="footer dark">
    <div className="container">
      <div className="footer-top">
        <div className="footer-brand">
          <Link className="wordmark" href="/" aria-label="Utopia Tech home">
            <Image src="/media/utopia-footer-wordmark.png" alt="" width={640} height={237} unoptimized />
          </Link>
          <p>We help healthcare teams connect their systems and improve the workflows that depend on them.</p>
          <address><a href="mailto:info@utopiats.com">info@utopiats.com</a><br /><a href="tel:+19492298100">+1 (949) 229-8100</a><br />Irvine, California</address>
          <nav className="founder-socials" aria-label="Nader Faraji on social media">
            <h2>Nader Faraji</h2>
            <ul>
              <li><a href="https://www.linkedin.com/in/naderfaraji/" aria-label="Nader Faraji on LinkedIn">LinkedIn</a></li>
              <li><a href="https://www.instagram.com/naderfaraji.healthtech/" aria-label="Nader Faraji on Instagram">Instagram</a></li>
            </ul>
          </nav>
        </div>
        <FooterGroup label="Services" href="/solutions" links={serviceLinks} />
        <div><FooterGroup label="Industries" href="/industries" links={industries} /><FooterGroup label="Products" href="/products" links={productLinks} /></div>
        <FooterGroup label="Company" links={companyLinks} />
        <FooterGroup label="Insights" href="/resources" links={guideLinks} />
      </div>
      <p className="trust-note">Please do not submit patient information through this website.</p>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Utopia Tech Solutions</span>
        <nav className="footer-utility" aria-label="Legal and privacy">
          <Link href="/legal/privacy-policy">Privacy Policy</Link>
          <Link href="/legal/cookie-policy">Cookie Policy</Link>
          <Link href="/legal/terms-conditions">Terms &amp; Conditions</Link>
          <Link href="/accessibility">Accessibility</Link>
          <CookieSettingsButton />
        </nav>
        <a href="https://sattarian.com">Website by Hamed Sattarian</a>
      </div>
    </div>
  </footer>;
}
