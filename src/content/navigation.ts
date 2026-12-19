import { services, products } from './site';
import { resourceConnections } from './editorial';
import { menuEditorialArt, type EditorialArt } from './editorial-art';

export const homeTitle = 'Technology and operations support for laboratories and behavioral health organizations';
export const homeLead = 'We help medical laboratories and behavioral health organizations connect their systems, improve billing and day-to-day workflows, and put agreed changes into practice.';
export const assessmentScope = 'We confirm the scope, timing and any cost before the assessment begins.';
export const assessmentOutcome = 'An assessment reviews your agreed workflows, systems and costs to identify gaps and outline a prioritized roadmap.';
export const assessmentNextStep = 'Send a request and we’ll discuss what to assess and how to proceed.';
export const patientInfoNote = 'Please describe the business issue only. Do not include patient names, records, test results or other patient information.';

export type NavLink = { label: string; href: string; description?: string };

export const industries = [
  { label: 'Medical laboratories', href: '/industries/laboratories', description: 'Connect orders, instruments, results and billing across the lab workflow.' },
  { label: 'Behavioral health organizations', href: '/industries/behavioral-health', description: 'Coordinate admissions, clinical systems, billing and follow-up.' },
  { label: 'Clinics & practices', href: '/industries/clinics', description: 'Get help with a specific system, infrastructure issue or workflow.' },
];

export const companyLinks = [
  { label: 'About', href: '/about' },
  { label: 'How We Work', href: '/how-we-work' },
  { label: 'Solutions & Work', href: '/solutions-work' },
  { label: 'Case Studies', href: '/case-studies' },
  { label: 'Partners', href: '/partners' },
  { label: 'Contact', href: '/contact' },
];

export const guideLinks = [
  { label: 'Integration guide', href: '/resources/lis-emr-billing-handoffs' },
  { label: 'Technology cost guide', href: '/resources/review-healthcare-technology-costs' },
  { label: 'Patient engagement guide', href: '/resources/behavioral-health-engagement' },
];

export const serviceLinks = services.map(service => ({
  label: service.name, href: '/solutions/' + service.slug, description: service.description,
}));
export const productLinks = products.map(product => ({ label: product.name, href: '/products/' + product.slug }));

export type MenuIcon = 'integration' | 'security' | 'billing' | 'data' | 'engagement' | 'work' |
  'lab' | 'clinic' | 'app' | 'ai' | 'guide' | 'question' | 'about' | 'partners' | 'contact';

type MenuEntry = Required<NavLink> & { icon: MenuIcon };

export type MenuGroup = NavLink & {
  intro: string;
  indexLabel: string;
  entries: MenuEntry[];
  feature: NavLink & { badge: string; category: string; media: EditorialArt };
};

const costGuide = guideLinks[1].href;
const guideDescriptions = [
  'Follow a lab order from registration through billing.',
  'See how to review licenses, recurring fees, and underused systems.',
  'Explore what patients and care teams need between visits and after discharge.',
];

export const mainNavigation: (NavLink | MenuGroup)[] = [
  {
    label: 'Services', href: '/solutions', indexLabel: 'All services',
    intro: 'Get help with the systems and workflows your team depends on.',
    entries: [
      { ...serviceLinks[0], icon: 'integration', description: 'Connect laboratory, clinical, and billing systems.' },
      { ...serviceLinks[1], icon: 'security', description: 'Improve the networks, access controls, and backups your staff rely on.' },
      { ...serviceLinks[2], icon: 'billing', description: 'Find where eligibility, authorization, and billing handoffs slow work down.' },
      { ...serviceLinks[3], icon: 'data', description: 'Connect operational data, improve reporting, and reduce manual work.' },
      { ...serviceLinks[4], icon: 'engagement', description: 'Improve communication, follow-up, and coordination across care teams.' },
      { ...companyLinks[2], icon: 'work', description: 'Find your issue and see the relevant service and project examples.' },
    ],
    feature: {
      label: 'Connected lab operations', href: '/case-studies/healthquest-connected-operations',
      badge: 'Laboratory case study', category: 'Case Studies',
      media: menuEditorialArt.connectedLab,
    },
  },
  {
    label: 'Industries', href: '/industries', indexLabel: 'All industries',
    intro: 'Technology and operations support for laboratories, behavioral health organizations, and medical practices.',
    entries: [
      { ...industries[0], icon: 'lab', description: 'Connect orders, instruments, results, and billing across the lab workflow.' },
      { ...industries[1], label: 'Behavioral health', icon: 'engagement', description: 'Improve handoffs between admissions, care teams, billing, and follow-up.' },
      { ...industries[2], icon: 'clinic', description: 'Get help with a specific system, workflow, or infrastructure issue.' },
    ],
    feature: {
      label: 'Connecting a laboratory instrument to the LIS', href: '/case-studies/bella-instrument-integration',
      badge: 'Instrument integration', category: 'Case Studies', media: menuEditorialArt.instrumentIntegration,
    },
  },
  companyLinks[3],
  {
    label: 'Products', href: '/products', indexLabel: 'All products',
    intro: 'Explore two products Utopia is developing for healthcare teams.',
    entries: [
      { ...productLinks[0], icon: 'app', description: 'A concept in development for care coordination and follow-up between visits.' },
      { ...productLinks[1], icon: 'ai', description: 'A concept in development for asking about lab activity, orders, and billing follow-up.' },
    ],
    feature: {
      ...productLinks[1], badge: 'In development', category: 'Products',
      media: menuEditorialArt.labAgent,
    },
  },
  {
    label: 'Insights', href: '/resources', indexLabel: 'All insights',
    intro: 'Practical guides to healthcare technology, costs, and workflows.',
    entries: [
      ...guideLinks.map(({ href }, index) => ({
        href, label: resourceConnections[href.split('/').at(-1)!].title,
        icon: 'guide' as const, description: guideDescriptions[index],
      })),
      { label: 'Common questions', href: '/resources#faq', icon: 'question', description: 'Find answers about assessments, working with Utopia, and what to expect.' },
    ],
    feature: {
      label: resourceConnections['review-healthcare-technology-costs'].title, href: costGuide,
      badge: 'Technology cost guide', category: 'Insights', media: menuEditorialArt.technologyCosts,
    },
  },
  {
    label: 'About', href: '/about', indexLabel: 'About Utopia',
    intro: 'Meet Utopia and see how we work with healthcare teams.',
    entries: [
      { ...companyLinks[0], label: 'About Utopia', icon: 'about', description: 'Meet the team and learn how its experience shapes the work.' },
      { ...companyLinks[1], label: 'How we work', icon: 'work', description: 'See how we assess a problem, agree on priorities, and work with your team.' },
      { ...companyLinks[4], icon: 'partners', description: 'Explore integration support for billing and revenue cycle partners.' },
      { ...companyLinks[5], icon: 'contact', description: 'Talk to Utopia about a project, partnership, or operational issue.' },
    ],
    feature: {
      label: 'How we work', href: '/how-we-work', badge: 'Our approach', category: 'About',
      media: menuEditorialArt.howWeWork,
    },
  },
];
