import type { ToolRecipe } from '../types';

export const recipe: ToolRecipe = {
  id: 'ai_text_prompt_cleaner_suite',
  async run(page) {
    const root = page.locator('[data-testid="ai-cleaner-root"]');
    await root.waitFor({ state: 'visible', timeout: 10000 });
    const out = await page.locator('[data-testid="ai-docs-output"]').textContent();
    if (!out || !out.includes('Executive Summary')) {
      throw new Error(`Expected cleaned AI docs output, got: ${out}`);
    }
  },
};
