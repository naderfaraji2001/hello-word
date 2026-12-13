export type EditorialArt = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export function illustration(file: string, alt: string, width = 960, height = 600): EditorialArt {
  return { src: `/media/illustrations/${file}.webp`, alt, width, height };
}

export const connectedLabArt = illustration(
  'connected-lab-operations', 'A lab analyzer and two records connected by a mint handoff.',
);

export const technologyCostArt = illustration(
  'technology-cost-guide', 'Two software license cards beside a review sheet with a mint marker.',
);

export const menuEditorialArt = {
  connectedLab: connectedLabArt,
  instrumentIntegration: illustration(
    'instrument-integration', 'A benchtop analyzer linked to a laboratory information system panel.',
  ),
  labAgent: illustration(
    'laboratory-ai-agent', 'Concept illustration of a question panel linked to a stack of lab data tiles.',
  ),
  technologyCosts: technologyCostArt,
  howWeWork: illustration(
    'how-utopia-works', 'Three workflow stages joined by a track with a mint bridge.',
  ),
};

export const homeCaseArt: Readonly<Record<string, EditorialArt>> = {
  'healthquest-connected-operations': connectedLabArt,
  'saving-40-plus-staff-hours-a-week-by-connecting-lab-and-billing-systems': illustration(
    'lab-to-billing', 'A lab record and a billing record linked by a mint connector.', 960, 522,
  ),
  'cutting-microsoft-365-licensing-costs-by-47-percent': illustration(
    'licensing-costs', 'An organized stack of software license cards with one card set aside.', 960, 522,
  ),
};

export const homeIndustryArt: Readonly<Record<string, EditorialArt>> = {
  '/industries/laboratories': illustration(
    'medical-laboratories', 'A specimen rack with three test tubes beside an order tray.', 1120, 560,
  ),
  '/industries/behavioral-health': illustration(
    'behavioral-health', 'Two care coordination panels linked by a mint handoff tab.', 1120, 560,
  ),
};

export const homeInsightArt: Readonly<Record<string, EditorialArt>> = {
  '/resources/lis-emr-billing-handoffs': illustration(
    'lis-emr-billing-guide', 'Three records on a path from lab registration to billing.', 960, 522,
  ),
  '/resources/review-healthcare-technology-costs': technologyCostArt,
  '/resources/behavioral-health-engagement': illustration(
    'behavioral-health-engagement-guide', 'A phone with a mint check-in bubble beside a follow-up card.', 960, 522,
  ),
};

const contentIllustration = (file: string, alt: string) => illustration(file, alt, 1440, 768);

export const serviceArt: Readonly<Record<string, EditorialArt>> = {
  integrations: contentIllustration('healthcare-integration-service', 'A shared interface gateway links clinical orders and laboratory results.'),
  'managed-it': contentIllustration('managed-healthcare-it', 'A mint shield protects the connection between a workstation and a server cabinet.'),
  'revenue-optimization': contentIllustration('revenue-workflow-review', 'A matching tab connects two billing records at a reconciliation tray.'),
  'ai-automation': contentIllustration('healthcare-data-automation', 'A routing switch connects separate data tiles to a reporting queue.'),
  'engagement-workflows': contentIllustration('patient-engagement-service', 'A care team’s task board sends a follow-up reminder to a phone.'),
};

export const industryArt: Readonly<Record<string, EditorialArt>> = {
  ...homeIndustryArt,
  '/industries/clinics': contentIllustration('clinic-workflows', 'An appointment card links the reception workstation to an exam-room record.'),
};

export const productEditorialArt = {
  agent: menuEditorialArt.labAgent,
  behavioral: contentIllustration('behavioral-health-app-concept', 'A check-in on a phone sits beside support and care-team panels.'),
};

export const companyEditorialArt = {
  partners: contentIllustration('billing-integration-partners', 'A shared interface links clinical and billing panels with two stacks of client records.'),
  manufacturing: contentIllustration('manufacturing-systems', 'A mint sensor connects an assembly station with an operations panel.'),
  process: menuEditorialArt.howWeWork,
};
