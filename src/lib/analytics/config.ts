export const GOOGLE_ANALYTICS_ID = 'G-1VH3KLDV9N';
export const ANALYTICS_COOKIE_DAYS = 180;
export const ANALYTICS_COOKIES = ['_ga', `_ga_${GOOGLE_ANALYTICS_ID.slice(2)}`] as const;

export const analyticsEnabled = process.env.ANALYTICS_ENABLED === 'true'
  || (process.env.ANALYTICS_ENABLED !== 'false' && process.env.VERCEL_ENV === 'production');
