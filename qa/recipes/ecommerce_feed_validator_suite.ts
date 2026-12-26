import type { ToolRecipe } from '../types';

export const recipe: ToolRecipe = {
  id: 'ecommerce_feed_validator_suite',
  async run(page) {
    const root = page.locator('[data-testid="feed-suite-root"]');
    await root.waitFor({ state: 'visible', timeout: 10000 });
    const stats = await page.locator('[data-testid="feed-audit-stats"]').textContent();
    if (!stats || !stats.includes('GMC Errors')) {
      throw new Error(`Expected GMC feed audit stats, got: ${stats}`);
    }
  },
};
