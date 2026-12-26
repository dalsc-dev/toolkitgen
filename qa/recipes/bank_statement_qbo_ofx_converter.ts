import type { ToolRecipe } from '../types';

export const recipe: ToolRecipe = {
  id: 'bank_statement_qbo_ofx_converter',
  async run(page) {
    const root = page.locator('[data-testid="bank-converter-root"]');
    await root.waitFor({ state: 'visible', timeout: 10000 });
    const status = await page.locator('[data-testid="bank-recon-status"]').textContent();
    if (!status || !status.includes('Reconciled')) {
      throw new Error(`Expected Reconciled status on synthetic demo, got: ${status}`);
    }
  },
};
