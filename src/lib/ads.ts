/**
 * Google AdSense Configuration & Validation
 * Enforces strict numeric slot ID validation with real publisher ad unit slots.
 */

export interface SlotDefinition {
  slotId: string;
  format: 'auto' | 'autorelaxed' | 'rectangle' | 'horizontal' | 'vertical' | 'fluid';
  layout?: string;
  fullWidthResponsive?: boolean;
  minHeight?: number;
}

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
    // 2. toolkitgen_display_AdSense1_1x1_as (In-content display ad between app and docs)
    toolMidBanner: {
      slotId: '4383065349',
      format: 'auto',
      fullWidthResponsive: true,
      minHeight: 250,
    },
    // 3. autorelaxed Multiplex unit (Matched content at bottom of tool)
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

export function resolveSlot(slotKeyOrId?: string): SlotDefinition | undefined {
  if (!slotKeyOrId) return undefined;
  const trimmed = slotKeyOrId.trim();

  // 1. Direct match in slots object
  if (trimmed in ADSENSE_CONFIG.slots) {
    return ADSENSE_CONFIG.slots[trimmed];
  }

  // 2. Kebab-case to camelCase conversion (e.g. tool-mid-banner -> toolMidBanner, tool-in-article -> toolInArticle)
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
