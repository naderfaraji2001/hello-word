import Image from 'next/image';
import { vendors } from '@/content/vendors';
import { AssessmentCTA, Button, InlineLink, PageIntro, SectionHead } from './ui';

const milestones = [
  ['2015', 'Worked inside a behavioral health organization and its medical laboratory.'],
  ['2018', 'Moved into enterprise technology and manufacturing.'],
  ['2021', 'Took on a VP of IT role.'],
  ['Early 2024', 'Moved full time into Utopia’s healthcare technology and operations work.'],
  ['Today', 'Supports healthcare teams and explores two products in development.'],
];

export const aboutTitle = 'Healthcare operations experience, backed by technical delivery';
export const aboutLead = 'Utopia Tech Solutions was shaped by work inside healthcare operations and by experience building and running enterprise technology.';

export function AboutPage() {
  return <main id="main">
    <PageIntro label="About" title={aboutTitle} actions={<Button href="/case-studies">View case studies</Button>}><p>{aboutLead}</p></PageIntro>
    <section className="section">
      <div className="container split-section about-founder">
        <figure><Image src="/media/founder.webp" alt="Nader Faraji, founder of Utopia Tech Solutions" width={800} height={1000}
          sizes="(max-width: 767px) 100vw, 42vw" /><figcaption>Nader Faraji, founder of Utopia Tech Solutions</figcaption></figure>
        <div><h2>Meet Nader Faraji</h2>
          <p>Nader’s experience spans behavioral health and laboratory operations, enterprise IT and implementation. His healthcare work began inside a Southern California behavioral health organization with its own laboratory.</p>
          <p>That work brought him into admissions, care coordination, billing, laboratory instruments and results. When demand for lab testing increased during COVID, he helped laboratories strengthen the systems supporting the increase in work.</p></div>
      </div>
    </section>
    <section className="section soft">
      <div className="container split-section">
        <h2>Experience that shaped the work</h2>
        <dl className="lined-definition">{milestones.map(([date, event]) => <div key={date}><dt>{date}</dt><dd>{event}</dd></div>)}</dl>
      </div>
    </section>
    <section className="section">
      <div className="container">
        <SectionHead title="The people behind the work" body="A small team led by Nader works with specialists when the engagement calls for it. The systems, responsibilities and expertise already in place shape who joins the work." />
        <div className="about-media">
          <figure><Image src="/media/founder-home-conversation.webp" alt="Nader Faraji speaking with attendees at a healthcare technology event" width={580} height={773} sizes="(max-width: 767px) 100vw, 42vw" /><figcaption>Industry conversations at a healthcare technology event</figcaption></figure>
          <figure><Image src="/media/event.webp" alt="Nader Faraji at a technology event" width={1000} height={750} sizes="(max-width: 767px) 100vw, 42vw" /><figcaption>Nader Faraji at a healthcare technology event</figcaption></figure>
        </div>
      </div>
    </section>
    <section className="section dark process-band">
      <div className="container split-section">
        <h2>How we work across teams and vendors</h2>
        <div><p>A billing delay can start at admission, in an interface, or with an unclear responsibility. We follow the handoff across operations, technology, revenue and vendors before deciding what to change.</p>
          <div className="section-actions"><InlineLink href="/how-we-work">See how we work</InlineLink><InlineLink href="/partners">Explore partnerships</InlineLink></div></div>
      </div>
    </section>
    <section className="section soft" id="technology-vendors">
      <div className="container">
        <SectionHead title="Technology vendors we’ve worked with" body="Our experience includes projects that involved these platforms. We confirm the systems, access options and any vendor dependencies for each engagement." />
        <ul className="vendor-grid">{vendors.map(([name, url]) => <li key={name}><InlineLink href={url}>{name}</InlineLink></li>)}</ul>
      </div>
    </section>
    <AssessmentCTA />
  </main>;
}
