export function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export function mapRange(v: number, inMin: number, inMax: number, outMin: number, outMax: number): number {
  if (inMax === inMin) return outMin;
  return outMin + ((v - inMin) / (inMax - inMin)) * (outMax - outMin);
}

export function frameIndexForProgress(progress: number, totalFrames: number): number {
  const p = clamp01(progress);
  return Math.min(totalFrames - 1, Math.floor(p * totalFrames));
}

export function sceneProgress(scroll: number, start: number, end: number): number {
  return clamp01(mapRange(scroll, start, end, 0, 1));
}
