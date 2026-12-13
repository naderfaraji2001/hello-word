import { Button, PageIntro } from '@/components/ui';

export default function Missing() {
  return <main id="main">
    <PageIntro label="Page not found" title="We couldn’t find that page." actions={<>
      <Button href="/">Return to the homepage</Button><Button href="/solutions" secondary>Explore services</Button>
      <Button href="/case-studies" secondary>View case studies</Button><Button href="/contact" secondary>Contact Utopia</Button>
    </>}>
      <p>The page may have moved. You can explore services, view case studies or contact Utopia.</p>
    </PageIntro>
  </main>;
}
