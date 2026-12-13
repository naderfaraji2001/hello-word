import { Suspense } from 'react';
import { InquiryForm } from '@/components/forms';
import { Button, PageIntro } from '@/components/ui';
import { pageMetadata } from '@/lib/content/metadata';

const title = 'Talk to Utopia Tech';
const description = 'Tell us whether you have a specific project, a partnership question or an operational issue you’d like to discuss.';
export const metadata = pageMetadata('/contact', title, description);

export default function Contact() {
  return <main id="main">
    <PageIntro label="Contact" title={title} compact><p>{description}</p></PageIntro>
    <section className="section form-section">
      <div className="container form-layout">
        <Suspense fallback={<p>Preparing your contact form…</p>}><InquiryForm contact /></Suspense>
        <aside className="form-aside dark">
          <h2>Contact Utopia</h2>
          <address><a href="mailto:info@utopiats.com">info@utopiats.com</a><br /><a href="tel:+19492298100">+1 (949) 229-8100</a><br />Irvine, California</address>
          <h3>Looking for an assessment?</h3>
          <p>Use the assessment form to share your organization’s priorities.</p>
          <Button href="/assessment" secondary>Request an assessment</Button>
        </aside>
      </div>
    </section>
  </main>;
}
