import { Button } from '@/components/ui';
import { LogoRow } from '@/components/logo-row';
import { vendorLogos } from '@/content/home-logos';
import { WorkflowScenes } from './scenes';
import styles from './workflow.module.css';

export const labWorkflowCase = '/case-studies/healthquest-connected-operations';

export function LabWorkflowFeature() {
  return (
    <section className={`section ${styles.feature}`} id="work" aria-labelledby="lab-workflow-heading">
      <div className="container">
        <div className={styles.vendors}><LogoRow label="Vendor logos" logos={vendorLogos} /></div>
        <header className={styles.header}>
          <p className="eyebrow">Featured case study</p>
          <h2 id="lab-workflow-heading">From manual handoffs to <em>connected lab operations</em></h2>
        </header>
        <WorkflowScenes
          constellation={{
            before: 'Lab staff put information into a spreadsheet and passed the file to customer service. The × marks show where the direct interfaces to clinical records, billing, and customer service were still missing.',
            after: 'The lab system could send information directly to customer service, reducing spreadsheet transfers. The mint routes also show interfaces with clinical records and billing, and the data warehouse feeding management reports.',
          }}
          skyline={{
            before: 'Disconnected systems led to repeated entry and manual handoffs. The lab and billing systems operated separately, and managers had to draw information from several systems to see how the lab was operating.',
            after: 'Defined interfaces linked clinical workflows to the lab and connected the lab system directly to billing. A data warehouse brought information from separate systems together for management reporting.',
          }}
        />
        <div className={styles.action}>
          <Button href={labWorkflowCase}>Read the case study</Button>
        </div>
      </div>
    </section>
  );
}
