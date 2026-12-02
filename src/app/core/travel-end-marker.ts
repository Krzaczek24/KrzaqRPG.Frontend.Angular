import { Injectable, signal } from '@angular/core';
import { HERO_MARKERS, HeroMarker, isHeroMarker } from './hero-marker';

export const TRAVEL_END_MARKER_STORAGE_KEY = 'krzaq-rpg:travel-end-marker';

function readSavedTravelEndMarker(): HeroMarker {
    const savedMarker = localStorage.getItem(TRAVEL_END_MARKER_STORAGE_KEY);
    return isHeroMarker(savedMarker) ? savedMarker : 'simple_cross';
}

@Injectable({ providedIn: 'root' })
export class TravelEndMarkerService {
    public readonly selectedMarker = signal(readSavedTravelEndMarker());

    public get selectedMarkerImage(): string {
        return this.imagePathFor(this.selectedMarker());
    }

    public imagePathFor(marker: HeroMarker): string {
        return `/assets/icons/${marker}.png`;
    }

    public selectMarker(value: string): void {
        if (isHeroMarker(value)) {
            this.selectedMarker.set(value);
            localStorage.setItem(TRAVEL_END_MARKER_STORAGE_KEY, value);
        }
    }
}
