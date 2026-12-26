import type { ToolRecipe } from '../types';

export const recipe: ToolRecipe = {
  id: 'i18n_localization_fixer_suite',
  async run(page) {
    const root = page.locator('[data-testid="i18n-suite-root"]');
    await root.waitFor({ state: 'visible', timeout: 10000 });
    await page.locator('button', { hasText: '2. Missing Keys & Placeholders' }).click();
    const stats = await page.locator('[data-testid="i18n-audit-stats"]').textContent();
    if (!stats || !stats.includes('Placeholder Errors')) {
      throw new Error(`Expected i18n audit stats, got: ${stats}`);
    }
  },
};
