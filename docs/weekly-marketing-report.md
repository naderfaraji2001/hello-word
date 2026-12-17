# Weekly marketing report operations

The private website-forms spreadsheet contains four reporting tabs. The report reads Assessment Requests and Contact Requests by their column headers, which preserves the existing form writer and its deployment. The source tabs remain the sales team's records of request and status. MarketingReport.gs is a separate file in the spreadsheet's bound Apps Script project. Run setupMarketingReport once to create the tabs. Reopen the spreadsheet and use **Marketing report → Refresh weekly report** to regenerate the selected period. Existing deployment versions of the form writer do not need to change.

| Tab | Purpose |
| --- | --- |
| Marketing Weekly | Select the Monday and through date in A2:B2 and refresh. Review sessions, form requests, request rate, qualified leads and customers per post. |
| Marketing Posts | One unique post ID per actual post or paid variant. Record the published social post URL, publication date, source, medium, campaign, and tagged landing URL. |
| Marketing GA4 | Paste one aggregate session count per post and reporting period. Keep historical extracts with their dates and extraction timestamp. |
| Marketing QA | Synthetic status/retry calculations and checks of the two previously authorized Production QA rows. |

## Weekly operating procedure

- Marketing maintains the post inventory before publication. Use the same stable ID in the inventory and the tagged landing link's `utm_content`. Use different IDs for paid variants. Leave the actual post URL empty until it is genuinely published. The campaign contract is in [campaign-attribution.md](campaign-attribution.md).
- Every Wednesday, report the previous completed Monday–Sunday in **America/Los_Angeles** (GA4 property's reporting timezone), allowing time for GA4 processing. A partial week may be reviewed by choosing an earlier through date. The spreadsheet timestamps of the original submissions are converted from UTC to this timezone.
- In **Utopia / Websites → Explore → Utopia - weekly post sessions**, set the exact period. Use the **Session manual ad content** dimension, **Sessions** metric and a filter **Hostname exactly matches www.utopiats.com**. Verify the available-data indicator; export all rows. The exploration uses up to 500 visible rows, so use pagination/export as necessary and reconcile to the total. Combine blank or `(not set)` session-content buckets under the literal `Unattributed`. Record counts for known post IDs as integers. Retain only one aggregate input per exact date range and post. Mark any omitted or unavailable denominator as missing; enter an explicit 0 only when the extract establishes zero.
- Sales owns the `lead_status` fields on each source request. Update statuses during the week and before Wednesday's refresh. Use `new`, `contacted`, `qualified`, `customer`, `lost`, `disqualified`, or `duplicate`. For multiple requests belonging to the same sales opportunity, choose one primary request for qualified/customer reporting and mark the other rows duplicate. The marketing report reads the current stage of each cohort at refresh, so revisit historic weeks as sales outcomes mature.
- Marketing enters the exact Monday and through date in Marketing Weekly, then refreshes the report. Inspect any missing links or GA4 inputs, campaign conflicts and the separate Unattributed row. Save the weekly report through the spreadsheet's normal copy/export workflow if an immutable weekly snapshot is needed. QA's sales exclusions are automatic. The initial report is a partial week.

## Metric definitions

| Metric | Definition |
| --- | --- |
| Measured sessions | GA4 Sessions for the session-scoped manual ad content. GA4 covers measurable/consented traffic for this website. |
| Assessment / Contact | Count of distinct confirmed requests in the sheet by request receipt date, excluding QA organizations and repeated submission IDs within the selected period. Attribution uses the stored valid four-field UTM snapshot. |
| Total requests | Assessment + Contact. |
| Request rate | Total requests / measured sessions for the post. A missing or zero session denominator displays n.a. Unattributed requests have no post-specific rate. |
| Qualified leads | Primary request rows with current status qualified or customer. |
| Customers | Primary request rows with current status customer. |

A sheet request can be lodged without Analytics consent. One consented session can yield zero, one or several requests, and a later valid campaign can update the lead attribution while GA4 retains the session's initial acquisition source. These factors can shift the apparent rate or push it above 100%. The report is a post-level request-rate proxy, with denominators obtained from the GA4 session dimension. Sales status, private form data and identifiers stay in the restricted form spreadsheet. Marketing should use the separate Unattributed row rather than assigning direct visits or missing UTM data to a post. Retrying an existing submission retains the original request identity and attribution.

The report filters organizations that contain EXCLUDE FROM SALES or begin UTOPIA TEST. GA4 uses an active Developer Traffic exclusion filter and the Production-hostname filter. While the developer filter propagates, diagnostic sessions may appear in the initial GA4 extract; treat the initial week as provisional. The first complete post-launch reporting week is December 21–27, 2026. No additional QA submissions are needed for normal weekly refresh.

## Integrated validation

Use the existing authorized synthetic organic link:

`https://www.utopiats.com/resources/lis-emr-billing-handoffs?utm_source=linkedin&utm_medium=social&utm_campaign=lab_workflows&utm_content=nader_post_01`

The previous Production test opened the guide using this link and submitted a distinct Assessment with the QA marker. The paid Contact test used `nader_paid_02`. Both exactly matched their UTM fields in the source sheet and were excluded from real sales aggregation. The Marketing QA tab tests the same aggregation against synthetic inputs. The fixture includes one Assessment and one Contact for a tagged post, a repeated submission ID, a direct Contact and an excluded QA submission. With a synthetic denominator of 20 sessions, the post's request rate is 10%; the synthetic Assessment progresses from new to qualified to customer (qualified includes customer). The production QA rows retain their original sales stages; status transitions are simulated without touching them.

The actual GA4 session extract is currently a manual input; it does not require adding OAuth scopes or moving sales data into Analytics. Marketing must populate the inventory with the publicly published post URLs and refresh the GA4 input each week. The presence of conversion events in GA4 DebugView and processed post-ID reporting remains a separate verification dependency.
