export const MARKER_SCALE_MIN = 50;
export const MARKER_SCALE_MAX = 200;
export const MARKER_SCALE_STEP = 5;
export const DEFAULT_MARKER_SCALE = 100;

export function isMarkerScale(value: number): boolean {
    return (
        Number.isInteger(value) &&
        value >= MARKER_SCALE_MIN &&
        value <= MARKER_SCALE_MAX &&
        (value - MARKER_SCALE_MIN) % MARKER_SCALE_STEP === 0
    );
}

export function readMarkerScale(
    storageKey: string,
    defaultScale: number = DEFAULT_MARKER_SCALE,
): number {
    const savedScale = localStorage.getItem(storageKey);
    if (savedScale === null) {
        return defaultScale;
    }

    const scale = Number(savedScale);
    return isMarkerScale(scale) ? scale : defaultScale;
}
