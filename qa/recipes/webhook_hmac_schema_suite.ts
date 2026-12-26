import type { ToolRecipe } from '../types';

export const recipe: ToolRecipe = {
  id: 'webhook_hmac_schema_suite',
  async run(page) {
    const root = page.locator('[data-testid="webhook-suite-root"]');
    await root.waitFor({ state: 'visible', timeout: 10000 });
    const out = await page.locator('[data-testid="hmac-output-box"]').textContent();
    if (!out || !out.includes('Expected Signature')) {
      throw new Error(`Expected WebCrypto HMAC output, got: ${out}`);
    }
  },
};
