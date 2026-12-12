import { describe, it, expect } from 'vitest';
import { evaluateEyeDominance } from './logic';

describe('Eye Dominance Evaluation Logic', () => {
  it('identifies consistent right-eye dominance', () => {
    const res = evaluateEyeDominance(['right', 'right', 'right']);
    expect(res.result).toBe('Right-Eye Dominant');
    expect(res.consistencyPct).toBe(100);
  });

  it('identifies consistent left-eye dominance with 2 of 3 trials', () => {
    const res = evaluateEyeDominance(['left', 'left', 'right']);
    expect(res.result).toBe('Left-Eye Dominant');
    expect(res.consistencyPct).toBe(67);
  });

  it('flags mixed or alternating dominance on split trials', () => {
    const res = evaluateEyeDominance(['left', 'right', 'center']);
    expect(res.result).toBe('Mixed / Alternating Dominance');
    expect(res.rightCount).toBe(1);
    expect(res.leftCount).toBe(1);
    expect(res.centerCount).toBe(1);
  });
});
