# LinkedIn advertising measurement readiness

Campaign Manager opened on December 19, 2026, but the accessible account showed the new-ad-account onboarding screen. No existing Utopia advertising account or Partner ID could be verified. No ads, tag, conversion action, audience, tracking, account or billing setup was created.

The Cookie Settings panel stores the Marketing preference separately from Analytics. Marketing is inactive regardless of the saved selection. The Privacy Policy and Cookie Policy explain this state. Before activation, obtain the real Partner ID and the approved advertising account, review the terms and domain status, update the disclosures with actual data and retention details, and request a fresh consent decision (increment the consent version). A positive network or Campaign Manager conversion test cannot be completed while the account and tag are unavailable.

## Candidate B2B pages for account review

An explicit list must be reviewed against the current LinkedIn healthcare domain rules before implementing the tag. Initial candidates are the home page, /about, /how-we-work, /partners, /solutions, /solutions/integrations, /solutions/managed-it, /solutions/revenue-optimization, /solutions/ai-automation, /industries/laboratories and the general B2B laboratory handoff guide. Their content targets organizations and professional roles. Do not treat the list as a confirmed policy approval.

Exclude all inquiry forms, contact, assessment, confirmation and API endpoints, patient-facing or patient engagement/product pages, treatment-specific content, any unknown path, and URLs that contain private parameters or receipt tokens. Never share lead details, form answers, customer status, health information or private identifiers. Keep the tag inactive if the current terms or LinkedIn's domain eligibility review do not permit the implementation. Confirm that any enabled implementation stops on navigation to an excluded route and after consent withdrawal; removing a script element alone does not unload an executed vendor script.

Future conversion actions should be limited to approved B2B intent events on approved pages, separate from the GA4 confirmed form conversions. Do not track receipt/form pages as conversions. The account must confirm the eligible domain, Partner ID, tag status and approved conversion events. Organic LinkedIn posts remain attributable through the UTM scheme.

Official references:
- [Insight Tag and healthcare-related domains](https://www.linkedin.com/help/lms/answer/a7158661)
- [Access the partner ID](https://www.linkedin.com/help/lms/answer/a417869/access-your-linkedin-partner-id)
- [Insight Tag conversion guidance](https://www.linkedin.com/help/lms/answer/a518487)
