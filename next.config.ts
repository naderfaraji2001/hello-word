import type { NextConfig } from 'next';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants';
import { publicIndexingEnabled, siteOrigin } from './src/lib/content/metadata';

export default function config(phase: string): NextConfig {
  return {
    distDir: phase === PHASE_DEVELOPMENT_SERVER ? '.next-dev' : '.next',
    devIndicators: false,
    async headers() {
      const noindex = [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }];
      if (!publicIndexingEnabled) {
        return [{ source: '/:path*', headers: noindex }];
      }
      return [
        { source: '/assessment/thank-you', headers: noindex },
        {
          source: '/:path*',
          missing: [{ type: 'host', value: new URL(siteOrigin).hostname.replaceAll('.', '\\.') }],
          headers: noindex,
        },
      ];
    },
    async redirects() {
      return [
        { source: '/solutions/patient-engagement', destination: '/products/behavioral-health-application', permanent: true },
        {
          source: '/case-studies/saving-40-plus-staff-hours-a-week-by-connecting-lab-and-billing-systems',
          destination: '/case-studies/connecting-lab-and-billing-systems',
          permanent: true,
        },
        {
          source: '/case-studies/building-20-lab-interfaces-in-two-months',
          destination: '/case-studies/reusable-lis-emr-interfaces',
          permanent: true,
        },
        {
          source: '/case-studies/cutting-microsoft-365-licensing-costs-by-47-percent',
          destination: '/case-studies/microsoft-365-licensing-review',
          permanent: true,
        },
        {
          source: '/case-studies/cutting-cloud-hosting-costs-by-48-percent',
          destination: '/case-studies/aws-hosting-cost-review',
          permanent: true,
        },
        {
          source: '/case-studies/shrinking-lab-system-storage-by-56-percent',
          destination: '/case-studies/laboratory-system-storage-review',
          permanent: true,
        },
      ];
    },
    outputFileTracingExcludes: {
      '/*': ['./inputs/**/*', './.agents/**/*', './docs/**/*', './tests/**/*', './.next-dev/**/*'],
    },
    webpack(config, { dev }) {
      if (dev) {
        const prior = config.watchOptions?.ignored;
        const extra = /[\/](docs|inputs|data|test-results|playwright-report|\.agents|\.next)([\/]|$)/;
        config.watchOptions = {
          ...config.watchOptions,
          ignored: new RegExp(`${prior instanceof RegExp ? prior.source : 'node_modules|\\.git'}|${extra.source}`),
        };
      }
      return config;
    },
  };
}
