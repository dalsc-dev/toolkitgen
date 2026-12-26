import type { ToolRecipe } from '../types';

export const recipe: ToolRecipe = {
  id: 'gs1_digital_link_suite',
  async run(page) {
    const root = page.locator('[data-testid="gs1-suite-root"]');
    await root.waitFor({ state: 'visible', timeout: 10000 });
    const uri = await page.locator('[data-testid="gs1-uri-output"]').textContent();
    if (!uri || !uri.includes('/01/09506000134352')) {
      throw new Error(`Expected GS1 Digital Link URI, got: ${uri}`);
    }
  },
};
