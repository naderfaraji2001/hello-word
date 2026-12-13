import type { CaseStudy } from "./_components/case-types";

export const caseStudies: readonly CaseStudy[] = [
  {
    "number": 1,
    "slug": "saving-40-plus-staff-hours-a-week-by-connecting-lab-and-billing-systems",
    "title": "Connecting lab and billing systems",
    "organization": "Medical laboratory",
    "solution": "Revenue cycle & billing",
    "visualType": "revenue-flow",
    "categories": [
      "revenue-billing",
      "systems-integration"
    ],
    "services": [
      "revenue-optimization",
      "integrations"
    ],
    "related": [
      2,
      15
    ],
    "challenge": "The billing team manually matched its records with laboratory data and followed up on discrepancies.",
    "solutionText": "Utopia built an interface between the laboratory information system (LIS) and the billing platform to automate data exchange.",
    "status": "Project case study",
    "outcomeType": "results",
    "outcomes": [
      "The interface reduced manual reconciliation and made discrepancies easier to address."
    ]
  },
  {
    "number": 2,
    "slug": "building-20-lab-interfaces-in-two-months",
    "title": "Building a reusable way to connect lab and EMR systems",
    "organization": "Medical laboratory",
    "solution": "System integration",
    "visualType": "integration-flow",
    "categories": [
      "systems-integration",
      "infrastructure-security"
    ],
    "services": [
      "integrations"
    ],
    "related": [
      1,
      21
    ],
    "challenge": "New interfaces depended on a vendor’s development queue and a separate development fee for each connection.",
    "solutionText": "Utopia established middleware and dedicated development capacity for interfaces between the laboratory information system (LIS) and electronic medical records (EMRs). The team could reuse common parts of the interface as new connections were needed.",
    "status": "Project case study",
    "outcomeType": "results",
    "outcomes": [
      "The lab gained a reusable foundation and more control over new interfaces."
    ]
  },
  {
    "number": 3,
    "slug": "removing-bottlenecks-from-daily-operations",
    "title": "Documenting daily workflows across departments",
    "organization": "Healthcare operations",
    "solution": "Workflow improvement & automation",
    "visualType": "workflow-map",
    "categories": [
      "operations-automation",
      "strategy-ownership"
    ],
    "services": [
      "ai-automation",
      "how-we-work"
    ],
    "related": [
      13,
      14
    ],
    "challenge": "Daily work depended on spreadsheets, manual handoffs and knowledge held by a few employees.",
    "solutionText": "Utopia interviewed department leads, traced the work, validated procedures with staff, and documented ownership and escalation paths.",
    "status": "Project case study",
    "outcomeType": "results",
    "outcomes": [
      "Staff gained documented procedures and clearer escalation paths. The material also gave new hires a reference for training."
    ]
  },
  {
    "number": 4,
    "slug": "cutting-microsoft-365-licensing-costs-by-47-percent",
    "title": "Reducing recurring Microsoft 365 licensing costs",
    "organization": "Medical laboratory",
    "solution": "IT cost & vendor optimization",
    "visualType": "cost-reduction",
    "categories": [
      "infrastructure-security",
      "strategy-ownership"
    ],
    "services": [
      "managed-it"
    ],
    "related": [
      19,
      16
    ],
    "challenge": "The laboratory purchased Microsoft 365 licenses through GoDaddy, with a reseller between its team and Microsoft support.",
    "solutionText": "Utopia reviewed the licenses and planned the transition to a direct Microsoft arrangement around the lab’s email and account needs.",
    "status": "Project case study",
    "outcomeType": "results",
    "outcomes": [
      "The lab reduced recurring licensing costs and gained direct access to Microsoft support."
    ]
  },
  {
    "number": 5,
    "slug": "making-patient-results-reliably-accessible",
    "title": "Moving a lab results portal to cloud hosting",
    "organization": "Medical laboratory",
    "solution": "Infrastructure modernization",
    "visualType": "infrastructure",
    "categories": [
      "infrastructure-security"
    ],
    "services": [
      "managed-it"
    ],
    "related": [
      20,
      17
    ],
    "challenge": "The results portal ran on an aging on-site server. Local outages could interrupt access for people waiting for results.",
    "solutionText": "Utopia moved the results portal to AWS, changing where the application was hosted.",
    "status": "Project case study",
    "outcomeType": "results",
    "outcomes": [
      "The portal no longer depended on the lab’s local server and power supply."
    ]
  },
  {
    "number": 6,
    "slug": "turning-disconnected-data-into-daily-business-insight",
    "title": "Bringing lab, billing and finance data into one view",
    "organization": "Medical laboratory",
    "solution": "Data & business intelligence",
    "visualType": "data-reporting",
    "categories": [
      "data-ai",
      "operations-automation"
    ],
    "services": [
      "ai-automation"
    ],
    "related": [
      18,
      10
    ],
    "challenge": "Lab, billing and finance data lived in separate systems, so leadership had to assemble information from multiple sources.",
    "solutionText": "Utopia brought data from the three environments into a warehouse and built Power BI reporting around a shared view.",
    "status": "Project case study",
    "outcomeType": "results",
    "outcomes": [
      "Leadership gained consolidated daily reporting."
    ]
  },
  {
    "number": 7,
    "slug": "bringing-reliable-wi-fi-across-the-facility",
    "title": "Designing more consistent Wi‑Fi coverage",
    "organization": "Facility operations",
    "solution": "Wireless design & implementation",
    "visualType": "infrastructure",
    "categories": [
      "infrastructure-security"
    ],
    "services": [
      "managed-it"
    ],
    "related": [
      5,
      20
    ],
    "challenge": "Dead zones and interference interrupted staff access as they moved through the facility.",
    "solutionText": "Utopia reviewed the layout, devices and capacity requirements, then designed access point placement and centralized management.",
    "status": "Intended benefits",
    "outcomeType": "intended-benefits",
    "outcomes": [
      "The design aimed to improve coverage and simplify troubleshooting."
    ]
  },
  {
    "number": 8,
    "slug": "protecting-patient-records-and-passing-inspection",
    "title": "Building a backup and recovery process for a laboratory",
    "organization": "Medical laboratory",
    "solution": "Backup & disaster recovery",
    "visualType": "security-recovery",
    "categories": [
      "infrastructure-security"
    ],
    "services": [
      "managed-it"
    ],
    "related": [
      9,
      18
    ],
    "challenge": "The laboratory needed to protect records and clarify what it could restore while working within budget.",
    "solutionText": "Utopia implemented backups, long-term archiving and a defined restoration process.",
    "status": "Project case study",
    "outcomeType": "results",
    "outcomes": [
      "The lab gained long-term archiving and a defined recovery process."
    ]
  },
  {
    "number": 9,
    "slug": "strengthening-security-and-inspection-readiness",
    "title": "Strengthening laboratory access and endpoint protection",
    "organization": "Medical laboratory",
    "solution": "Cybersecurity & access protection",
    "visualType": "security-recovery",
    "categories": [
      "infrastructure-security",
      "strategy-ownership"
    ],
    "services": [
      "managed-it"
    ],
    "related": [
      8,
      20
    ],
    "challenge": "Device protection was inconsistent, and the laboratory had limited visibility into who could access its systems.",
    "solutionText": "Utopia strengthened endpoint protection, introduced multifactor authentication, reviewed access and improved monitoring.",
    "status": "Project case study",
    "outcomeType": "results",
    "outcomes": [
      "The lab gained stronger controls and clearer visibility into access."
    ]
  },
  {
    "number": 10,
    "slug": "putting-ai-to-work-in-everyday-operations",
    "title": "Exploring an AI assistant for lab operations",
    "organization": "Laboratory operations",
    "solution": "Data & AI enablement",
    "visualType": "ai-assistant",
    "categories": [
      "data-ai",
      "operations-automation"
    ],
    "services": [
      "ai-automation"
    ],
    "related": [
      6,
      18
    ],
    "challenge": "The team wanted to explore AI but needed to identify a useful question and understand whether the right data was available.",
    "solutionText": "Utopia explored data readiness and is designing an assistant around practical questions, staff access and review of the answers.",
    "status": "In development",
    "outcomeType": "intended-benefits",
    "outcomes": [
      "The concept explores plain-language questions about operational and financial data."
    ]
  },
  {
    "number": 11,
    "slug": "keeping-patients-connected-after-treatment",
    "title": "Exploring patient follow-up after discharge",
    "organization": "Behavioral health",
    "solution": "Patient engagement & aftercare",
    "visualType": "patient-journey",
    "categories": [
      "patient-engagement",
      "operations-automation"
    ],
    "services": [
      "engagement-workflows"
    ],
    "related": [
      12,
      19
    ],
    "challenge": "After discharge, follow-up depended on calls and messages scattered across tools and staff members.",
    "solutionText": "The concept brings check-ins, reminders, recovery resources and alumni connections into one interface, with a path to reach the care team.",
    "status": "In development",
    "outcomeType": "intended-benefits",
    "outcomes": [
      "The intended workflow brings follow-up activities into one place for patients and care teams."
    ]
  },
  {
    "number": 12,
    "slug": "giving-therapists-more-time-for-patient-care",
    "title": "Exploring digital workflows for group therapy",
    "organization": "Behavioral health",
    "solution": "Digital group therapy workflows",
    "visualType": "patient-journey",
    "categories": [
      "patient-engagement",
      "operations-automation"
    ],
    "services": [
      "engagement-workflows"
    ],
    "related": [
      11,
      19
    ],
    "challenge": "Therapists spent time preparing paper worksheets, collecting responses and organizing materials for documentation.",
    "solutionText": "The concept explores digital worksheets, shared session materials and documentation that a therapist can review.",
    "status": "In development",
    "outcomeType": "intended-benefits",
    "outcomes": [
      "The intended workflow brings session materials and documentation into one process."
    ]
  },
  {
    "number": 13,
    "slug": "creating-a-clear-technology-roadmap",
    "title": "Creating a technology roadmap leadership could use",
    "organization": "Healthcare operations",
    "solution": "Technology leadership & roadmap",
    "visualType": "technology-roadmap",
    "categories": [
      "strategy-ownership"
    ],
    "services": [
      "how-we-work"
    ],
    "related": [
      14,
      3
    ],
    "challenge": "Technology purchases were reactive, and it was unclear who owned some of the decisions.",
    "solutionText": "Utopia assessed the current state, ranked changes with leadership, and placed them on a roadmap with dependencies and ownership.",
    "status": "Project case study",
    "outcomeType": "results",
    "outcomes": [
      "Leadership gained a phased roadmap with priorities and responsibilities."
    ]
  },
  {
    "number": 14,
    "slug": "returning-technology-control-to-the-business",
    "title": "Giving a business control of its technology accounts",
    "organization": "Healthcare operations",
    "solution": "Technology ownership & transparency",
    "visualType": "technology-roadmap",
    "categories": [
      "strategy-ownership",
      "infrastructure-security"
    ],
    "services": [
      "how-we-work",
      "managed-it"
    ],
    "related": [
      13,
      4
    ],
    "challenge": "An outside vendor held much of the system knowledge and administrative access.",
    "solutionText": "Utopia organized client-controlled administrative access, documented systems and responsibilities, and helped the team understand costs and access.",
    "status": "Project case study",
    "outcomeType": "results",
    "outcomes": [
      "The organization gained direct access to its systems and documentation for future decisions."
    ]
  },
  {
    "number": 15,
    "slug": "clearing-a-billing-backlog-without-adding-permanent-staff",
    "title": "Clearing an eligibility and billing backlog",
    "organization": "Healthcare billing",
    "solution": "Revenue cycle & billing",
    "visualType": "revenue-flow",
    "categories": [
      "revenue-billing",
      "operations-automation"
    ],
    "services": [
      "revenue-optimization"
    ],
    "related": [
      1,
      3
    ],
    "challenge": "Eligibility work, older claims and denials had accumulated while the billing team still needed to handle new work.",
    "solutionText": "Utopia reviewed the revenue workflow and brought in temporary billing specialists so the internal team could stay focused on current work.",
    "status": "Project case study",
    "outcomeType": "results",
    "outcomes": [
      "The backlog was cleared with temporary specialist support."
    ]
  },
  {
    "number": 16,
    "slug": "cutting-cloud-hosting-costs-by-48-percent",
    "title": "Reviewing and reducing AWS hosting costs",
    "organization": "Technology operations",
    "solution": "Cloud cost review",
    "visualType": "cost-reduction",
    "categories": [
      "infrastructure-security",
      "strategy-ownership"
    ],
    "services": [
      "managed-it"
    ],
    "related": [
      4,
      5
    ],
    "challenge": "AWS hosting costs had grown beyond what the workload needed.",
    "solutionText": "Utopia reviewed resource usage and removed or resized resources based on how the environment was being used.",
    "status": "Project case study",
    "outcomeType": "results",
    "outcomes": [
      "The review reduced recurring AWS hosting costs."
    ]
  },
  {
    "number": 17,
    "slug": "shrinking-lab-system-storage-by-56-percent",
    "title": "Reducing the storage footprint of a laboratory system",
    "organization": "Medical laboratory",
    "solution": "Laboratory infrastructure",
    "visualType": "infrastructure",
    "categories": [
      "infrastructure-security",
      "systems-integration"
    ],
    "services": [
      "managed-it"
    ],
    "related": [
      5,
      8
    ],
    "challenge": "The size of the LabDaq environment made it harder to manage and back up.",
    "solutionText": "Utopia reviewed how storage was being used and cleaned up the environment.",
    "status": "Project case study",
    "outcomeType": "results",
    "outcomes": [
      "The lab had a smaller storage environment to manage and back up."
    ]
  },
  {
    "number": 18,
    "slug": "healthquest-connected-operations",
    "title": "Connecting operations at a growing laboratory",
    "organization": "Medical laboratory",
    "solution": "Connected lab operations",
    "visualType": "integration-flow",
    "categories": [
      "systems-integration",
      "data-ai",
      "infrastructure-security",
      "revenue-billing"
    ],
    "services": [
      "integrations",
      "ai-automation",
      "managed-it"
    ],
    "related": [
      6,
      21
    ],
    "challenge": "Growing testing demand exposed manual spreadsheet transfers, fragmented reporting and a need for more resilient infrastructure.",
    "solutionText": "Utopia helped modernize servers and backups, connected lab, clinical and billing systems through middleware, and built a warehouse and reporting layer. The work connected data to customer service and included coordination with a security specialist.",
    "status": "Project case study",
    "outcomeType": "results",
    "outcomes": [
      "The lab gained connected handoffs and a more consolidated reporting view."
    ]
  },
  {
    "number": 19,
    "slug": "sbh-integration-and-licensing",
    "title": "Reviewing licensing and integration costs together",
    "organization": "Laboratory and behavioral health operations",
    "solution": "Integration & licensing",
    "visualType": "integration-flow",
    "categories": [
      "systems-integration",
      "infrastructure-security",
      "strategy-ownership"
    ],
    "services": [
      "integrations",
      "managed-it"
    ],
    "related": [
      4,
      2
    ],
    "challenge": "Reseller licensing and interface costs were being reviewed separately across related organizations.",
    "solutionText": "Utopia reviewed licensing, planned a migration around email continuity and developed middleware that could support future interfaces.",
    "status": "Project case study",
    "outcomeType": "results",
    "outcomes": [
      "The engagement consolidated licensing and established a reusable integration foundation."
    ]
  },
  {
    "number": 20,
    "slug": "monarch-laboratory-buildout",
    "title": "Building the technology foundation for a new laboratory facility",
    "organization": "Medical laboratory",
    "solution": "New laboratory facility",
    "visualType": "infrastructure",
    "categories": [
      "infrastructure-security",
      "systems-integration"
    ],
    "services": [
      "managed-it",
      "integrations"
    ],
    "related": [
      5,
      21
    ],
    "challenge": "A new site needed networks, servers, security, cloud services and systems designed around the laboratory’s work.",
    "solutionText": "Utopia planned infrastructure around the lab’s operating needs, reviewed software choices, and coordinated the move from Google Workspace to Microsoft 365.",
    "status": "Project case study",
    "outcomeType": "results",
    "outcomes": [
      "The new site gained a technology foundation aligned to the laboratory’s workflow."
    ]
  },
  {
    "number": 21,
    "slug": "bella-instrument-integration",
    "title": "Connecting a BioFire instrument to the LIS",
    "organization": "Respiratory-testing laboratory",
    "solution": "Instrument connectivity",
    "visualType": "integration-flow",
    "categories": [
      "systems-integration"
    ],
    "services": [
      "integrations"
    ],
    "related": [
      2,
      18
    ],
    "challenge": "A BioFire instrument used for respiratory testing sat outside the laboratory’s wider information workflow.",
    "solutionText": "Utopia scoped and implemented the connection between the BioFire instrument and the laboratory information system (LIS).",
    "status": "Project case study",
    "outcomeType": "results",
    "outcomes": [
      "Instrument information became part of the lab’s connected workflow."
    ]
  }
];

export function caseHref(study: CaseStudy) {
  return `/case-studies/${study.slug}`;
}

export function caseSummary(study: CaseStudy) {
  return study.introduction || study.challenge;
}

export function featuredOutcomes(study: CaseStudy) {
  return study.outcomes;
}

export const featuredCases = [18, 1, 4].map(number => caseStudies.find(study => study.number === number)!);
