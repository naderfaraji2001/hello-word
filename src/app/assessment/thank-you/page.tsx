import { cookies } from 'next/headers';
import { verifyReceipt } from '@/lib/security/receipt';
import { lookup } from '@/lib/leads/storage';
import { Button, InlineLink, PageIntro } from '@/components/ui';
import { pageMetadata } from '@/lib/content/metadata';

export const dynamic = 'force-dynamic';
export const metadata = {
  ...pageMetadata('/assessment/thank-you', 'Assessment request confirmation', 'Check whether your assessment request was received by Utopia Tech.'),
  robots: { index: false, follow: false },
};

async function findRequest(id: string) {
  try { return await lookup('assessment', id); } catch { return false; }
}

export default async function Receipt({ searchParams }: { searchParams: Promise<{ receipt?: string }> }) {
  const query = await searchParams;
  const token = query.receipt || (await cookies()).get('utopia-receipt')?.value;
  const signed = typeof token === 'string' ? verifyReceipt(token) : null;
  const valid = signed?.type === 'assessment' && await findRequest(signed.id);
  return <main id="main">
    <PageIntro compact label="Request confirmation" parent={{ label: 'Assessment', href: '/assessment' }}
      title={valid ? 'We received your assessment request.' : 'We couldn’t confirm a request from this link.'}
      actions={valid ? <><Button href="/case-studies">View case studies</Button><Button href="/" secondary>Return to Utopia Tech</Button></>
        : <><Button href="/assessment">Return to the assessment</Button><Button href="/contact" secondary>Contact Utopia</Button></>}>
      <p>{valid ? 'We’ll review what you shared and contact you to discuss an appropriate next step.' : 'Go back to the assessment form or contact us if you need help checking your request.'}</p>
      {valid && process.env.NEXT_PUBLIC_CALENDAR_URL && <p><InlineLink href={process.env.NEXT_PUBLIC_CALENDAR_URL}>Book an introductory conversation</InlineLink></p>}
    </PageIntro>
  </main>;
}
