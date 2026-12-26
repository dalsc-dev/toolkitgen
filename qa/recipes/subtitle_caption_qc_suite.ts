import type { ToolRecipe } from '../types';

export const recipe: ToolRecipe = {
  id: 'subtitle_caption_qc_suite',
  async run(page) {
    const root = page.locator('[data-testid="subtitle-qc-root"]');
    await root.waitFor({ state: 'visible', timeout: 10000 });
    await page.locator('button', { hasText: '3. Line-Length & CPS QC' }).click();
    const stats = await page.locator('[data-testid="subtitle-qc-stats"]').textContent();
    if (!stats || !stats.includes('QC issue(s) flagged')) {
      throw new Error(`Expected subtitle QC stats, got: ${stats}`);
    }
  },
};
