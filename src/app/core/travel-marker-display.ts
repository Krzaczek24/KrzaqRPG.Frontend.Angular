export const TRAVEL_MARKER_DISPLAYS = ['none', 'map', 'list', 'both'] as const;
export type TravelMarkerDisplay = (typeof TRAVEL_MARKER_DISPLAYS)[number];

export function isTravelMarkerDisplay(value: string | null): value is TravelMarkerDisplay {
    return TRAVEL_MARKER_DISPLAYS.some((display) => display === value);
}

export function readTravelMarkerDisplay(
    storageKey: string,
    fallback: TravelMarkerDisplay,
): TravelMarkerDisplay {
    const savedDisplay = localStorage.getItem(storageKey);
    return isTravelMarkerDisplay(savedDisplay) ? savedDisplay : fallback;
}

export function travelMarkerDisplayIncludes(
    display: TravelMarkerDisplay,
    location: 'map' | 'list',
): boolean {
    return display === location || display === 'both';
}
