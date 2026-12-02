import { Injectable, signal } from '@angular/core';
import { HeroMarker, isHeroMarker } from './hero-marker';

export const TRAVEL_INTERMEDIATE_MARKER_STORAGE_KEY = 'krzaq-rpg:travel-intermediate-marker';

export type TravelIntermediateMarker = HeroMarker | 'none';

function isTravelIntermediateMarker(value: string | null): value is TravelIntermediateMarker {
    return value === 'none' || isHeroMarker(value);
}

function readSavedTravelIntermediateMarker(): TravelIntermediateMarker {
    const savedMarker = localStorage.getItem(TRAVEL_INTERMEDIATE_MARKER_STORAGE_KEY);
    return isTravelIntermediateMarker(savedMarker) ? savedMarker : 'none';
}

@Injectable({ providedIn: 'root' })
export class TravelIntermediateMarkerService {
    public readonly selectedMarker = signal(readSavedTravelIntermediateMarker());

    public get selectedMarkerImage(): string | null {
        const marker = this.selectedMarker();
        return marker === 'none' ? null : `/assets/icons/${marker}.png`;
    }

    public selectMarker(value: string): void {
        if (isTravelIntermediateMarker(value)) {
            this.selectedMarker.set(value);
            localStorage.setItem(TRAVEL_INTERMEDIATE_MARKER_STORAGE_KEY, value);
        }
    }
}
