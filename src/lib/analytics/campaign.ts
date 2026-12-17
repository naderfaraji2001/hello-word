import { z } from 'zod';

const identifier = z.string().regex(/^[a-z0-9][a-z0-9_-]{0,99}$/);
export const campaignSchema = z.object({
  source: identifier,
  medium: identifier,
  campaign: identifier,
  content: identifier,
  term: identifier.optional(),
});
export type Campaign = z.infer<typeof campaignSchema>;

const fields = ['source', 'medium', 'campaign', 'content', 'term'] as const;

export function campaignFromSearch(search: URLSearchParams): Campaign | undefined {
  const values: Record<string, string> = {};
  for (const field of fields) {
    const entries = search.getAll('utm_' + field);
    if (entries.length > 1) return;
    if (entries.length === 1) values[field] = entries[0];
  }
  const parsed = campaignSchema.safeParse(values);
  return parsed.success ? parsed.data : undefined;
}

export function campaignEventParameters(campaign?: Campaign) {
  if (!campaign) return {};
  return {
    campaign_source: campaign.source,
    campaign_medium: campaign.medium,
    campaign_name: campaign.campaign,
    campaign_content: campaign.content,
    ...(campaign.term ? { campaign_term: campaign.term } : {}),
    post_id: campaign.content,
  };
}
