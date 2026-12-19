import Image from 'next/image';
import { HeroDataTracers } from '@/components/hero-data-tracers';
import { LogoRow } from '@/components/logo-row';
import { CaseCard } from './case-studies/_components/case-card';
import { caseHref, featuredCases } from './case-studies/case-studies';
import { LabWorkflowFeature, labWorkflowCase } from '@/components/lab-workflow/feature';
import { InsightGrid, IndustryGrid, ProcessCards, ServiceGrid } from '@/components/marketing-sections';
import { AssessmentCTA, Button, InlineLink, SectionHead } from '@/components/ui';
import { assessmentOutcome, assessmentNextStep } from '@/content/navigation';
import { clientLogos } from '@/content/home-logos';

const otherFeaturedCases = featuredCases.filter(study => caseHref(study) !== labWorkflowCase);

export default function Home() {
  return <main id="main">
    <section className="night-intro home-hero dark">
      <div className="hero-atmosphere" aria-hidden="true"><div /></div>
      <HeroDataTracers />
      <div className="container home-hero-content">
        <div className="home-hero-copy">
          <p className="home-audience">For medical laboratories, behavioral health, and rehab &amp; addiction treatment centers.</p>
          <h1>Technology and operations support for <em>specialty healthcare</em></h1>
          <div className="home-hero-tail">
            <p>{assessmentOutcome} {assessmentNextStep}</p>
            <div className="home-actions">
              <Button href="/assessment">Request an assessment</Button>
              <div><InlineLink href="/solutions">Explore services</InlineLink><InlineLink href="/case-studies">View case studies</InlineLink></div>
            </div>
          </div>
        </div>
        <div className="home-client-logos">
          <h2>Organizations we’ve worked with</h2>
          <LogoRow label="Organizations we’ve worked with" logos={clientLogos} light />
        </div>
      </div>
    </section>

    <section className="section" id="home-content">
      <div className="container" id="services">
        <SectionHead eyebrow="Services" title={<>What can we help you <em>improve?</em></>} body="Start with the issue your team is facing." />
        <ServiceGrid />
        <div className="section-actions"><Button href="/solutions">View all services</Button><InlineLink href="/solutions-work">See solutions and related work</InlineLink></div>
      </div>
    </section>

    <LabWorkflowFeature />

    <section className="section">
      <div className="container">
        <SectionHead eyebrow="Case Studies" title={<>See the work behind <em>the services</em></>} body="How organizations addressed disconnected systems, recurring technology costs and operational bottlenecks." />
        <div className="featured-cases home-case-archive">{otherFeaturedCases.map(study => <CaseCard study={study} key={study.slug} />)}</div>
        <div className="section-actions"><Button href="/case-studies">View all case studies</Button></div>
      </div>
    </section>

    <section className="section">
      <div className="container">
        <SectionHead eyebrow="Industries" title="Who we work with" />
        <IndustryGrid primaryOnly />
        <div className="section-actions"><InlineLink href="/industries/clinics">Explore clinics and practices</InlineLink></div>
      </div>
    </section>

    <section className="section soft">
      <div className="container split-section">
        <div>
          <h2>What an assessment covers</h2>
          <p>We review the agreed workflows, systems, costs and risks, then help you identify what to address first.</p>
          <Button href="/assessment">Request an assessment</Button>
        </div>
        <dl className="lined-definition">
          <div><dt>Current state</dt><dd>See how systems, teams and responsibilities fit together today.</dd></div>
          <div><dt>Priorities</dt><dd>Agree on what to address first and what each change depends on.</dd></div>
          <div><dt>Measures of progress</dt><dd>Choose what to track so you can review the effect of the work.</dd></div>
        </dl>
      </div>
    </section>

    <ProcessCards />

    <section className="section">
      <div className="container split-section home-about">
        <figure><Image src="/media/founder-home-conversation.webp" alt="Nader Faraji talking with attendees at a healthcare technology event" width={580} height={773} sizes="(max-width: 767px) 100vw, 42vw" />
          <figcaption>Nader Faraji, founder of Utopia Tech Solutions</figcaption></figure>
        <div><p className="eyebrow">Why Utopia</p><h2>Healthcare operations experience, backed by technical delivery</h2>
          <p>Our founder ran IT inside a behavioral health organization with its own medical laboratory. We start by following the work with your staff, from admissions and lab orders through billing.</p>
          <InlineLink href="/about">About Utopia</InlineLink></div>
      </div>
    </section>

    <section className="section soft">
      <div className="container">
        <SectionHead eyebrow="Insights" title="Practical guides for your next decision" href="/resources" action="Read the guides" />
        <InsightGrid />
      </div>
    </section>
    <AssessmentCTA />
  </main>;
}
