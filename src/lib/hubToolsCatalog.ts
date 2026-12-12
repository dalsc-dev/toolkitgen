export interface HubToolEntry {
  slug: string;
  name: string;
  description: string;
  category: string;
  hub: 'gaming';
  url: string;
  tags: string[];
}

// Legacy AI-replaceable embedded hub calculators (freelancer, startup, wellness) have been retired
// with 301 redirects so the catalog focuses exclusively on real hardware, sensor, and local-engine tools.
export const HUB_TOOLS_CATALOG: HubToolEntry[] = [];
