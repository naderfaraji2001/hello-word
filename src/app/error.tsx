'use client';

import { Button, PageIntro } from '@/components/ui';

export default function ErrorPage({ reset }: { reset: () => void }) {
  return <main id="main">
    <PageIntro label="Page unavailable" title="This page couldn’t load." actions={<>
      <button type="button" className="button" onClick={reset}>Try again</button>
      <Button href="/">Return to the homepage</Button><Button href="/contact" secondary>Contact Utopia</Button>
    </>} />
  </main>;
}
