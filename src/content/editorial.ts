type Detail = {
  title: string;
  lead: string;
  seoTitle?: string;
  seoDescription?: string;
  issue: [string, string];
  steps?: readonly string[];
  scope: [string, string];
  approach: [string, string];
  related: readonly number[];
  faq: readonly (readonly [string, string])[];
};

export const serviceDetails: Record<string, Detail> = {
  integrations: {
    title: 'Connect your laboratory, clinical and billing systems',
    lead: 'We plan and build interfaces around the handoffs your team needs, from ordering and results to billing and reporting.',
    issue: ['Where information gets stuck', 'Orders, specimens, results, demographics and billing information often move through separate systems. Spreadsheets and repeated entry can delay the next team. Troubleshooting gets harder when each vendor sees only its own part.'],
    scope: ['What we connect', 'We connect electronic medical or health records (EMRs or EHRs) with laboratory information systems (LISs), instruments and billing platforms. Where the workflow calls for it, we also connect customer-service and reporting tools.'],
    approach: ['How an interface is delivered', 'We map sources, fields, owners and exceptions, then review access and vendor requirements. We build and validate the connection, agree on how to monitor it, and hand it over with documentation. Depending on the system, the work can use HL7, FHIR, ASTM, APIs or middleware.'],
    related: [2, 21],
    faq: [
      ['Do we need a new laboratory information system?', 'We first review whether your current system can support the workflow. We discuss replacement if the review identifies a need.'],
      ['Do you work with KIPU and Sunwave?', 'Our work has included interfaces with these systems. We review the exact systems, available access and vendor requirements before confirming compatibility or timing.'],
      ['How long does an interface take?', 'It depends on the mapping, vendor access, testing and complexity. We agree on timing after we understand the scope.'],
      ['Who supports the connection afterward?', 'We agree on monitoring, escalation, vendor coordination and support ownership before handover.'],
    ],
  },
  'managed-it': {
    title: 'Make the systems your staff rely on easier to run and recover',
    lead: 'We review infrastructure, access, backup and recurring technology costs around the work your organization needs to keep running.',
    issue: ['What makes a system critical?', 'A server outage can interrupt specimen intake. Unused software licenses can add recurring costs. A backup that has never been restored leaves a question about what staff can recover when systems go down.'],
    scope: ['What we can help with', 'Networks and Wi-Fi, servers and virtualization, AWS and cloud, Microsoft 365 and identity, endpoint and email protection, backup and restore testing, licensing, and vendor coordination.'],
    approach: ['Plan for recovery and ownership', 'We review which systems need to recover first, who can access them, and what restoration requires. We define recovery goals and responsibilities with your team as part of the engagement.'],
    related: [4, 8, 20],
    faq: [
      ['Can you manage all or part of our environment?', 'We can discuss either scope based on your needs and who owns the work today.'],
      ['Can you review Microsoft licensing?', 'Yes. Our work includes reviewing reseller arrangements, license fit and migration into Microsoft environments.'],
      ['Can you work with another security provider?', 'Yes. We define which controls and responsibilities each team owns and coordinate the agreed work.'],
    ],
  },
  'revenue-optimization': {
    title: 'Billing workflow support and reconciliation',
    lead: 'We trace eligibility, authorization and billing handoffs in laboratories and treatment centers to see where claims stall or teams repeat work.',
    seoTitle: 'Lab Billing Reconciliation & Healthcare Revenue Workflows',
    seoDescription: 'Review lab billing reconciliation, eligibility, authorizations and claims handoffs. Identify where data or repeated work delays payment.',
    issue: ['Follow the work before the claim', 'An authorization can need follow-up, a field can be missing from an intake form, or a team may be comparing lab and billing data by hand. Following the work upstream helps identify where a claim stalls.'],
    steps: ['Eligibility', 'Authorization', 'Documentation', 'Billing', 'Reconciliation'],
    scope: ['Choose the right response', 'We can review lab billing reconciliation, eligibility, authorization, documentation, billing data, denials and accounts receivable, including billing handoffs in addiction treatment centers. The response may be an interface, a workflow change, clearer ownership or temporary billing expertise.'],
    approach: ['Agree who owns each decision', 'We keep technical and workflow responsibilities clear and identify when the work needs expertise in coding, payer policy or billing decisions.'],
    related: [1, 15],
    faq: [
      ['Can you work with our current billing provider?', 'Yes. We first examine the workflow and agree on the responsibilities already in place.'],
      ['Can an integration help?', 'An interface may reduce repeat transfers and reconciliation. We review the available connection and its source data first.'],
      ['What should we bring to the first conversation?', 'Bring the workflow, the systems involved and the point where work stalls. Please leave out patient information.'],
    ],
  },
  'ai-automation': {
    title: 'Make operational data easier to use',
    lead: 'We connect data, build reporting and help teams decide which tasks are worth automating.',
    issue: ['Start with a question your team needs to answer', 'Identify the decision the team needs to make, where the information lives, who can access it, and where data quality or repeated manual work gets in the way.'],
    scope: ['What the work looks like', 'We can review data flow, bring sources into a warehouse, develop dashboards or recurring reports, set up exception alerts, and automate repeated transfers where the workflow supports it.'],
    approach: ['Explore AI where the data and workflow support it', 'We review data readiness and access, agree on a useful task and define how staff will check the answers against the source information.'],
    related: [6, 3, 18],
    faq: [
      ['Do we need AI for reporting?', 'A reliable integration or a clear report may answer the question. We start with what the team needs to know.'],
      ['Can we see the AI Agent?', 'The AI Agent is in development. Contact us to discuss what is ready to review.'],
      ['Which systems will it work with?', 'Supported systems and access depend on the intended workflow and will be defined as the product develops.'],
    ],
  },
  'engagement-workflows': {
    title: 'Make follow-up easier for patients and care teams',
    lead: 'We review the way patients, support people and staff communicate and hand off work during and after treatment.',
    issue: ['Map the journey and ownership', 'Review who takes the next step at admission, during treatment and after discharge. Look for repeated messages, unclear ownership and follow-up that depends on a single person.'],
    steps: ['Admission', 'Treatment', 'Discharge', 'Follow-up'],
    scope: ['Agree on a practical change', 'We map the current communication and tools with your team, prioritize gaps and agree on who will carry out and review each change.'],
    approach: ['Define consent and escalation with the care team', 'The organization’s responsible stakeholders define consent, clinical responsibilities and escalation before changes are put into practice.'],
    related: [11, 12],
    faq: [
      ['Do we need to change our current tools?', 'We start with the tools and handoffs you already have. The review helps determine which changes are worth making.'],
      ['Can we discuss one follow-up issue first?', 'Yes. Tell us which team is involved, which tools they use and where communication breaks down.'],
    ],
  },
};

export const industryDetails: Record<string, Detail & { serviceSlugs: string[] }> = {
  laboratories: {
    title: 'Laboratory IT, LIS integration and billing workflows',
    lead: 'Connect orders, instruments, results and billing with laboratory IT and LIS–EMR integration support, so each team gets the information it needs.',
    seoTitle: 'Laboratory IT, LIS Integration & Billing Workflow Support',
    seoDescription: 'Technology and workflow support for medical laboratories, including LIS–EMR integration, instrument interfaces, infrastructure and lab billing handoffs.',
    issue: ['Where lab workflows get stuck', 'An incomplete requisition slows intake. A new instrument needs an interface. A completed result has to reach the ordering provider, and billing may still need a spreadsheet to reconcile it.'],
    steps: ['Order', 'Specimen', 'Testing', 'Result', 'Billing', 'Payment'],
    scope: ['Services for laboratories', 'We work across instrument and clinical interfaces, lab infrastructure and cloud, backup and security, billing workflows, and operational reporting.'],
    approach: ['Work with the team you have', 'We can lead a defined integration, add specialist capacity for internal IT or discuss broader technology support.'],
    serviceSlugs: ['integrations', 'managed-it', 'revenue-optimization', 'ai-automation'],
    related: [18, 2, 21],
    faq: [
      ['Can you help connect a new instrument?', 'Yes. We review the instrument, laboratory information system and supported interface options with their owners.'],
      ['Can you review recurring interface costs?', 'We review the current contracts and architecture before discussing options.'],
      ['Can we start with one project?', 'Yes. One interface or handoff can be a useful starting point.'],
    ],
  },
  'behavioral-health': {
    title: 'Behavioral health EMR integration and billing workflows',
    lead: 'We help behavioral health and addiction treatment centers improve EMR, admissions, lab services, billing and follow-up handoffs.',
    seoTitle: 'Behavioral Health EMR Integration & Addiction Treatment Billing Workflows',
    seoDescription: 'Connect admissions, EMR, lab systems and billing workflows for behavioral health, rehab and addiction treatment centers.',
    issue: ['Where staff lose time', 'Eligibility and authorizations need follow-up. Admissions and clinical teams may repeat information, open another portal for lab results, and rely on scattered messages after discharge.'],
    steps: ['Admission', 'Authorization', 'Treatment', 'Lab results', 'Billing', 'Discharge', 'Follow-up'],
    scope: ['Services for behavioral health', 'We review tools and handoffs for detox, rehabilitation, mental health and dual-diagnosis programs, including addiction treatment center billing workflows and work across multiple locations.'],
    approach: ['Confirm what existing systems can support', 'Our integration work includes KIPU and Sunwave. We confirm the version, access, vendor requirements and scope for your organization.'],
    serviceSlugs: ['engagement-workflows', 'revenue-optimization', 'integrations', 'managed-it'],
    related: [19, 11, 12],
    faq: [
      ['Can you work with our current systems?', 'We start by reviewing the systems you already use and where the work gets stuck.'],
      ['Can you review follow-up after discharge?', 'Yes. We can map communication, tools and staff responsibilities with your care team.'],
      ['Is the behavioral health application available?', 'The application is in development. Contact us to discuss what is currently ready to review.'],
    ],
  },
  clinics: {
    title: 'Get help with a specific technology or workflow issue in your practice',
    lead: 'Bring us a disconnected system, a manual handoff or an infrastructure issue your team has to work around.',
    issue: ['Where to start', 'Look at where orders and results get held up, where staff assemble reports manually, how billing gets the information it needs, and which systems are most disruptive when they go down.'],
    scope: ['Pick the workflow to review', 'We can scope a focused integration, infrastructure or revenue workflow project and agree who will own the work.'],
    approach: ['Use related work to understand the approach', 'The laboratory billing case below shows what a connected handoff can change. We review your own systems and responsibilities to see what applies in your practice.'],
    serviceSlugs: ['integrations', 'managed-it', 'revenue-optimization'],
    related: [1],
    faq: [
      ['Can you evaluate our current EHR?', 'Yes. We review capabilities, access and vendor requirements when we scope the work.'],
      ['Can you work alongside our billing provider?', 'Yes. We can assess the information handoffs and coordinate with the provider where the scope requires it.'],
    ],
  },
};

export const resourceConnections: Record<string, { title: string; lead: string; href: string; action: string; caseNumbers?: number[] }> = {
  'lis-emr-billing-handoffs': {
    title: 'Where LIS, EMR and billing handoffs break down',
    lead: 'Follow one lab order from registration to billing and look for the steps that depend on manual work.',
    href: '/solutions/integrations', action: 'Explore healthcare integrations', caseNumbers: [21],
  },
  'review-healthcare-technology-costs': {
    title: 'Review technology costs before buying another platform',
    lead: 'Map what you pay for today, how each tool is used and who is responsible for it.',
    href: '/solutions/managed-it', action: 'Explore IT infrastructure and security', caseNumbers: [4],
  },
  'behavioral-health-engagement': {
    title: 'Design patient engagement around behavioral health work',
    lead: 'Start with what patients and care teams need between visits and after discharge.',
    href: '/solutions/engagement-workflows', action: 'Explore patient engagement workflows',
  },
};
