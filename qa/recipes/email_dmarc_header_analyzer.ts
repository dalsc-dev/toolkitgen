import type { ToolRecipe } from '../types';

export const recipe: ToolRecipe = {
  id: 'email_dmarc_header_analyzer',
  async run(page) {
    const root = page.locator('[data-testid="email-dmarc-root"]');
    await root.waitFor({ state: 'visible', timeout: 10000 });
    const stats = await page.locator('[data-testid="dmarc-summary-stats"]').textContent();
    if (!stats || !stats.includes('Aligned Pass Rate')) {
      throw new Error(`Expected DMARC summary stats, got: ${stats}`);
    }
  },
};
