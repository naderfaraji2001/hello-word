import { vendors } from './vendors';

export const clientLogos = [
  { name: 'SBH Laboratories', src: '/media/clients/sbh.png', height: 21 },
  { name: 'HealthQuest Esoterics', src: '/media/clients/healthquest.png', height: 21 },
  { name: 'Atlas Healthcare Group', src: '/media/clients/atlas-cropped.webp', height: 22 },
  { name: 'Detox LA', src: '/media/clients/detoxla.png', height: 20 },
  { name: 'Satori Behavioral Health', src: '/media/clients/satori-bh.png', height: 23 },
  { name: 'Silicon Beach Treatment Center', src: '/media/clients/silicon-beach.png', height: 22 },
  { name: 'Nice North America', src: '/media/clients/nice-wordmark.svg', height: 19 },
] as const;

const vendorSizes: Record<string, { height?: number; width?: number; badge?: boolean }> = {
  athenahealth: { height: 17 },
  'NextGen Healthcare': { height: 23 },
  'Office Ally': { height: 23, badge: true },
  PointClickCare: { height: 19 },
  KIPU: { height: 24 },
  'EHR YOUR WAY': { height: 23, badge: true },
  'Althea Smart EHR': { height: 22 },
  AdvancedMD: { height: 18 },
  'PGM Billing': { height: 23 },
  ADS: { height: 18 },
  'Navix Health': { height: 24 },
};

export const vendorLogos = vendors.map(([name, , src]) => ({ name, src, ...vendorSizes[name] }));
