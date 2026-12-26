import type { ToolRecipe } from '../types';

export const recipe: ToolRecipe = {
  id: 'utm_ga4_campaign_suite',
  async run(page) {
    const root = page.locator('[data-testid="utm-ga4-root"]');
    await root.waitFor({ state: 'visible', timeout: 10000 });
    const list = await page.locator('[data-testid="utm-results-list"]').textContent();
    if (!list || !list.includes('utm_source=linkedin')) {
      throw new Error(`Expected bulk UTM output, got: ${list}`);
    }
  },
};
