/**
 * Google AdSense Configuration, Policy Guardrails & Experiment Helpers
 * Enforces strict numeric slot ID validation, production-only hostname allowlist,
 * max-3 manual slot caps, safety/thin-page exclusions, and deterministic A/B bucketing.
 */

export interface SlotDefinition {
  slotId: string;
  format: 'auto' | 'autorelaxed' | 'rectangle' | 'horizontal' | 'vertical' | 'fluid';
  layout?: string;
  fullWidthResponsive?: boolean;
  minHeight?: number;
}

export const ALLOWED_AD_HOSTNAMES = ['toolkitgen.com', 'www.toolkitgen.com'] as const;

export const EXCLUDED_AD_TOOL_IDS = new Set<string>([
  'seizure_flash_check',
  'cpr_metronome_bpm',
  'iv_drip_rate_tapper',
]);

export const EXCLUDED_AD_PATHS = new Set<string>([
  '/404',
  '/404.html',
  '/sitemap',
  '/support',
  '/thanks',
  '/privacy',
  '/terms',
  '/disclaimer',
  '/about',
  '/contact',
  '/tool',
  '/tool/seizure_flash_check',
  '/tool/cpr_metronome_bpm',
  '/tool/iv_drip_rate_tapper',
]);

export const EXCLUDED_AD_PREFIXES = ['/hubs', '/arcade', '/category'] as const;

export const MAX_MANUAL_AD_SLOTS = 3;

export const ADSENSE_CONFIG = {
  publisherId: 'ca-pub-4675079345370949',
  slots: {
    // 1. toolkitgen_display_AdSense1_1x1_as (Display ad: auto, full-width)
    homeMidBanner: {
      slotId: '4383065349',
      format: 'auto',
      fullWidthResponsive: true,
      minHeight: 250,
    },
    // 2. toolkitgen_display_AdSense1_1x1_as (In-content display ad below tool summary)
    toolMidBanner: {
      slotId: '4383065349',
      format: 'auto',
      fullWidthResponsive: true,
      minHeight: 250,
    },
    // 3. autorelaxed Multiplex unit (Matched content at bottom of tool/guide)
    toolBottomBanner: {
      slotId: '4516155615',
      format: 'autorelaxed',
      fullWidthResponsive: false,
      minHeight: 280,
    },
    // 4. toolkitgen_sidebar_AdSense1_1x1_as
    sidebarBanner: {
      slotId: '5828686602',
      format: 'auto',
      fullWidthResponsive: true,
      minHeight: 250,
    },
    // 5. toolkitgen_sidebar_AdSense2_1x1_as
    sidebarAd2: {
      slotId: '3429859173',
      format: 'auto',
      fullWidthResponsive: true,
      minHeight: 250,
    },
    // 6. toolkitgen_sidebar_vertical (High-RPM desktop skyscraper / half-page unit)
    sidebarVertical: {
      slotId: '7550869994',
      format: 'vertical',
      fullWidthResponsive: false,
      minHeight: 600,
    },
    // 7. autorelaxed Multiplex unit 2
    bottomMultiplex: {
      slotId: '3200561447',
      format: 'autorelaxed',
      fullWidthResponsive: false,
      minHeight: 280,
    },
    // 8. toolkitgen_inarticle_AdSense1_1x1_as (In-article unit 1)
    inArticle1: {
      slotId: '2437137864',
      format: 'fluid',
      layout: 'in-article',
      fullWidthResponsive: false,
      minHeight: 250,
    },
    toolkitgen_inarticle_AdSense1_1x1_as: {
      slotId: '2437137864',
      format: 'fluid',
      layout: 'in-article',
      fullWidthResponsive: false,
      minHeight: 250,
    },
    toolInArticle: {
      slotId: '2437137864',
      format: 'fluid',
      layout: 'in-article',
      fullWidthResponsive: false,
      minHeight: 250,
    },
    // 9. toolkitgen_in_article (In-article unit 2)
    inArticle2: {
      slotId: '9490637620',
      format: 'fluid',
      layout: 'in-article',
      fullWidthResponsive: false,
      minHeight: 250,
    },
    toolkitgen_in_article: {
      slotId: '9490637620',
      format: 'fluid',
      layout: 'in-article',
      fullWidthResponsive: false,
      minHeight: 250,
    },
    categoryInArticle: {
      slotId: '9490637620',
      format: 'fluid',
      layout: 'in-article',
      fullWidthResponsive: false,
      minHeight: 250,
    },
  } as Record<string, SlotDefinition>,
  autoAdsEnabled: true,
};

export function normalizeAdPath(pathname: string): string {
  const clean = (pathname || '/').trim().toLowerCase().replace(/\.html$/i, '').replace(/\/+$/, '');
  return clean || '/';
}

export function isAllowedAdHostname(hostname: string): boolean {
  const normalized = (hostname || '').trim().toLowerCase();
  return (ALLOWED_AD_HOSTNAMES as readonly string[]).includes(normalized);
}

export function isAdExcludedPath(pathname: string): boolean {
  const normalized = normalizeAdPath(pathname);
  if (EXCLUDED_AD_PATHS.has(normalized)) return true;
  return EXCLUDED_AD_PREFIXES.some(
    (prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`),
  );
}

/**
 * Policy-safe manual ad density calculator (shared AdSense account protection).
 * - 0 units on excluded paths, safety-excluded tools, noindex pages, or thin pages (<300 words)
 * - 1 unit on 300-499 word content pages
 * - 2 units on 500-799 word guides
 * - 3 units (hard cap) on >=500 word tools and >=800 word longform guides
 */
export function getMaxManualAdSlots(
  pathname: string,
  wordCount: number,
  noindex = false,
): 0 | 1 | 2 | 3 {
  if (noindex || isAdExcludedPath(pathname) || wordCount < 300) {
    return 0;
  }
  const normalized = normalizeAdPath(pathname);
  if (normalized.startsWith('/guide/')) {
    if (wordCount >= 800) return 3;
    if (wordCount >= 500) return 2;
    return 1;
  }
  if (wordCount >= 500) return 3;
  return 1;
}

/**
 * Deterministic 50/50 slug-hash bucketing (FNV-1a) for Phase C static A/B layout experiment.
 * Variant A (control): Slot 1 after Specs box, Slot 3 directly above FAQ.
 * Variant B (treatment): Slot 1 directly below Quick Summary, Slot 3 directly below Article/CTA.
 * Both variants maintain strict separation from interactive tool controls and <= 3 total units.
 */
export function getAdExperimentVariant(slug: string): 'A' | 'B' {
  const key = (slug || '').trim().toLowerCase();
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) % 2 === 0 ? 'A' : 'B';
}

export function resolveSlot(slotKeyOrId?: string): SlotDefinition | undefined {
  if (!slotKeyOrId) return undefined;
  const trimmed = slotKeyOrId.trim();

  // 1. Direct match in slots object
  if (trimmed in ADSENSE_CONFIG.slots) {
    return ADSENSE_CONFIG.slots[trimmed];
  }

  // 2. Kebab-case to camelCase conversion (e.g. tool-mid-banner -> toolMidBanner)
  const camelKey = trimmed.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
  if (camelKey in ADSENSE_CONFIG.slots) {
    return ADSENSE_CONFIG.slots[camelKey];
  }

  // 3. Direct slot ID lookup
  if (/^\d{8,12}$/.test(trimmed)) {
    if (trimmed === '4516155615' || trimmed === '3200561447') {
      return { slotId: trimmed, format: 'autorelaxed', fullWidthResponsive: false, minHeight: 280 };
    }
    if (trimmed === '2437137864' || trimmed === '9490637620') {
      return { slotId: trimmed, format: 'fluid', layout: 'in-article', fullWidthResponsive: false, minHeight: 250 };
    }
    if (trimmed === '7550869994') {
      return { slotId: trimmed, format: 'vertical', fullWidthResponsive: false, minHeight: 600 };
    }
    return { slotId: trimmed, format: 'auto', fullWidthResponsive: true, minHeight: 250 };
  }

  return undefined;
}

export function resolveSlotId(slotKeyOrId?: string): string | undefined {
  const slotDef = resolveSlot(slotKeyOrId);
  return slotDef?.slotId;
}
