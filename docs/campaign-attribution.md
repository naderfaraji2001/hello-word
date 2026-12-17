# Campaign links and lead attribution

Use a unique, stable post identifier in every published marketing link. Maintain a marketing inventory with the post ID, actual social post URL, publication date, source, medium, campaign, and landing URL. Use one ID for a specific post; use separate IDs for distinct posts or paid variants. Never encode a person's contact details, form answers, receipt tokens or customer details.

| Parameter | Format | Example |
| --- | --- | --- |
| utm_source | Platform identifier | linkedin |
| utm_medium | Channel identifier | social or paid_social |
| utm_campaign | Campaign identifier | lab_workflows |
| utm_content | Unique post identifier | nader_post_01 |
| utm_term | Optional keyword identifier | lis_integration |

Example organic link:

`https://www.utopiats.com/resources/lis-emr-billing-handoffs?utm_source=linkedin&utm_medium=social&utm_campaign=lab_workflows&utm_content=nader_post_01`

Example paid link:

`https://www.utopiats.com/resources/lis-emr-billing-handoffs?utm_source=linkedin&utm_medium=paid_social&utm_campaign=lab_workflows&utm_content=nader_paid_01`

All four required identifiers use lowercase ASCII letters, digits, underscores and hyphens, start with a letter or digit and contain up to 100 characters. Optional term uses the same format. Invalid, missing or repeated fields cannot replace an existing valid campaign. Other URL parameters and fragments are excluded.

After Analytics permission is granted, the most recent valid tagged landing in the current tab replaces the previous campaign. The attribution expires 24 hours after that landing or when the tab closes or permission is withdrawn. Direct visits in a fresh tab are unattributed; a direct navigation within the same tab preserves an unexpired campaign. Before consent, there is no campaign persistence. A new form attempt snapshots the current campaign; later retries preserve the attempt identity and original attribution while consent remains valid. On withdrawal, the campaign is removed from browser storage and no later request forwards it. The first confirmed write owns the stored attribution. A changed campaign alone cannot create a duplicate lead.

Each explicit page view and consented confirmed form event includes validated campaign_source, campaign_medium, campaign_name, campaign_content and optional campaign_term. The event-scoped post_id parameter equals utm_content. The page_location and page_referrer stay free of query strings and fragments. Use an event-scoped GA4 custom dimension called Post ID with event parameter post_id to break down page views and conversion events. GA4 session acquisition can retain the initial source when another campaign enters the same session. The weekly report should distinguish sessions using GA4 session-scoped campaign attribution and lead counts using the stored last valid campaign, and disclose that difference.

## Worksheet migration

Assessment keeps A:AE business columns and Apps Script hash AF. Contact keeps business columns A:O and the existing hash P. New campaign fields are appended in Q:U. Existing Contact records consequently have blank UTM values. A direct Sheets API writer also reserves P and appends campaign values Q:U. Local exports contain 20 business columns and pad earlier 15-column Contact rows for consistent interpretation.

Update the existing Apps Script deployment before publishing the website. The updated script accepts the original 15-value Contact row and the new 20-value logical Contact row. Run setup as the deploying owner, confirm the hash remains in P and Q:U match the new headers, then update the existing web app to a new version. Setup checks that previously unnamed columns are empty; it does not move existing business columns or identifiers. Confirm the existing website can still save and read back both forms before deploying the new website. If the migration or deployment is unavailable, keep the existing website live until the backend is ready.

Test with synthetic data. In the weekly report, exclude records whose organization contains EXCLUDE FROM SALES or begins UTOPIA TEST, and exclude diagnostic GA traffic. Pending external verification and DebugView status are recorded in the project progress file.
