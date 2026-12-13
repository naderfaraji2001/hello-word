import { homeCaseArt, illustration, menuEditorialArt, type EditorialArt } from './editorial-art';

function archiveIllustration(file: string, alt: string) {
  return illustration(file, alt, 960, 522);
}

export const caseStudyArt: Readonly<Record<string, EditorialArt>> = {
  ...homeCaseArt,
  'building-20-lab-interfaces-in-two-months': archiveIllustration(
    'reusable-lab-interfaces', 'A reusable connector module bridges a laboratory record and a clinical record.',
  ),
  'removing-bottlenecks-from-daily-operations': archiveIllustration(
    'documented-department-workflows', 'An open procedure binder maps handoffs across departments.',
  ),
  'making-patient-results-reliably-accessible': archiveIllustration(
    'cloud-results-portal', 'A laboratory results screen linked to a cloud hosting platform.',
  ),
  'turning-disconnected-data-into-daily-business-insight': archiveIllustration(
    'unified-lab-reporting', 'Three data sources converge into one reporting dashboard.',
  ),
  'bringing-reliable-wi-fi-across-the-facility': archiveIllustration(
    'facility-wifi-coverage', 'A wireless access point and coverage arcs over a facility floor plan.',
  ),
  'protecting-patient-records-and-passing-inspection': archiveIllustration(
    'lab-backup-and-recovery', 'A recovery path links archival storage to a restored record.',
  ),
  'strengthening-security-and-inspection-readiness': archiveIllustration(
    'lab-access-and-endpoints', 'A shield connects two protected endpoints.',
  ),
  'putting-ai-to-work-in-everyday-operations': archiveIllustration(
    'lab-ai-readiness', 'A mint magnifying lens examines lab data cards next to a question panel.',
  ),
  'keeping-patients-connected-after-treatment': archiveIllustration(
    'post-discharge-follow-up', 'A calendar sends a follow-up reminder to a phone.',
  ),
  'giving-therapists-more-time-for-patient-care': archiveIllustration(
    'group-therapy-worksheets', 'Two digital worksheets sit beside a panel marked for review.',
  ),
  'creating-a-clear-technology-roadmap': archiveIllustration(
    'technology-roadmap', 'A phased roadmap marks the first planned milestone in mint.',
  ),
  'returning-technology-control-to-the-business': archiveIllustration(
    'business-account-control', 'An account folder holds a mint access key alongside permissions and documentation.',
  ),
  'clearing-a-billing-backlog-without-adding-permanent-staff': archiveIllustration(
    'eligibility-billing-backlog', 'A tray of claim slips beside a sorted stack and a mint review divider.',
  ),
  'cutting-cloud-hosting-costs-by-48-percent': archiveIllustration(
    'cloud-hosting-rightsizing', 'A smaller mint resource block fits into a cloud-hosting rack.',
  ),
  'shrinking-lab-system-storage-by-56-percent': archiveIllustration(
    'laboratory-storage-footprint', 'A mint disk sits on a compact stack beside an empty drive tray.',
  ),
  'sbh-integration-and-licensing': archiveIllustration(
    'licensing-and-integration-review', 'A mint comparison bracket links license cards and an interface panel on one board.',
  ),
  'monarch-laboratory-buildout': archiveIllustration(
    'new-laboratory-technology-foundation', 'A mint infrastructure line connects a bench and an equipment rack in a new laboratory floor plan.',
  ),
  'bella-instrument-integration': menuEditorialArt.instrumentIntegration,
};
