import type { ToolRecipe } from '../types';

export const recipe: ToolRecipe = {
  id: 'hall_effect_socd_tester',
  async run(page) {
    const demoBtn = page.locator('#socd-demo-btn');
    await demoBtn.waitFor({ state: 'visible', timeout: 10000 });
    await demoBtn.click();
    const readout = await page.locator('#socd-mode-readout').textContent();
    if (!readout || !readout.includes('Last-Input Priority')) {
      throw new Error(`Expected Last-Input Priority readout, got: ${readout}`);
    }
  },
};
