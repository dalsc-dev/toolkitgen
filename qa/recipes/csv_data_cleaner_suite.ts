import type { ToolRecipe } from '../types';

export const recipe: ToolRecipe = {
  id: 'csv_data_cleaner_suite',
  async run(page) {
    const root = page.locator('[data-testid="csv-cleaner-root"]');
    await root.waitFor({ state: 'visible', timeout: 10000 });
    const stats = await page.locator('[data-testid="csv-stats"]').textContent();
    if (!stats || !stats.includes('Clean Rows')) {
      throw new Error(`Expected CSV stats readout, got: ${stats}`);
    }
  },
};
