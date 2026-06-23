export function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
}
export function mapRange(v, inMin, inMax, outMin, outMax) {
    if (inMax === inMin)
        return outMin;
    return outMin + ((v - inMin) / (inMax - inMin)) * (outMax - outMin);
}
export function frameIndexForProgress(progress, totalFrames) {
    const p = clamp01(progress);
    return Math.min(totalFrames - 1, Math.floor(p * totalFrames));
}
export function sceneProgress(scroll, start, end) {
    return clamp01(mapRange(scroll, start, end, 0, 1));
}
