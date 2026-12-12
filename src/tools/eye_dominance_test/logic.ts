export type DominanceObservation = 'left' | 'right' | 'center';

export interface DominanceSummary {
  result: 'Right-Eye Dominant' | 'Left-Eye Dominant' | 'Mixed / Alternating Dominance' | 'Incomplete';
  rightCount: number;
  leftCount: number;
  centerCount: number;
  consistencyPct: number;
  guidance: string;
}

export function evaluateEyeDominance(trials: DominanceObservation[]): DominanceSummary {
  if (!trials.length) {
    return {
      result: 'Incomplete',
      rightCount: 0,
      leftCount: 0,
      centerCount: 0,
      consistencyPct: 0,
      guidance: 'Complete at least 3 sightings (Miles triangle + Porta pointing) for a clear dominance pattern.',
    };
  }

  let rightCount = 0;
  let leftCount = 0;
  let centerCount = 0;

  for (const t of trials) {
    if (t === 'right') rightCount++;
    else if (t === 'left') leftCount++;
    else centerCount++;
  }

  const total = trials.length;
  const maxDirectional = Math.max(rightCount, leftCount);
  const consistencyPct = Math.round((maxDirectional / total) * 100);

  if (rightCount > leftCount && rightCount / total >= 0.6) {
    return {
      result: 'Right-Eye Dominant',
      rightCount,
      leftCount,
      centerCount,
      consistencyPct,
      guidance:
        'Your visual cortex primarily prioritizes input from your right eye for aiming and spatial alignment. In monovision contact lens fitting, optometrists commonly assign distance focus to the dominant eye after clinical confirmation.',
    };
  }

  if (leftCount > rightCount && leftCount / total >= 0.6) {
    return {
      result: 'Left-Eye Dominant',
      rightCount,
      leftCount,
      centerCount,
      consistencyPct,
      guidance:
        'Your visual cortex primarily prioritizes input from your left eye for sighting alignment. Right-handed individuals with left-eye dominance have cross-dominance—useful context for photography viewfinders, archery, and optometric monovision exams.',
    };
  }

  return {
    result: 'Mixed / Alternating Dominance',
    rightCount,
    leftCount,
    centerCount,
    consistencyPct,
    guidance:
      'Your trials split between eyes or stayed balanced—a normal pattern called mixed or weak ocular dominance. Repeat at 2 to 3 meters with both eyes relaxed and mention to an optometrist if fitting monovision lenses.',
  };
}
