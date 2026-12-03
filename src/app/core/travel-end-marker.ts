import { Injectable, computed, signal } from '@angular/core';
import { HeroMarker, heroMarkerImagePath, isHeroMarker } from './hero-marker';
import {
    TravelMarkerDisplay,
    isTravelMarkerDisplay,
    readTravelMarkerDisplay,
    travelMarkerDisplayIncludes,
} from './travel-marker-display';

export const TRAVEL_END_MARKER_STORAGE_KEY = 'krzaq-rpg:travel-end-marker';
export const TRAVEL_END_MARKER_DISPLAY_STORAGE_KEY = 'krzaq-rpg:travel-end-marker-display';

function readSavedTravelEndMarker(): HeroMarker {
    const savedMarker = localStorage.getItem(TRAVEL_END_MARKER_STORAGE_KEY);
    return isHeroMarker(savedMarker) ? savedMarker : 'simple_cross';
}

function readSavedTravelEndDisplay(): TravelMarkerDisplay {
    const savedMarker = localStorage.getItem(TRAVEL_END_MARKER_STORAGE_KEY);
    const fallback = savedMarker === 'none' ? 'none' : 'both';
    return readTravelMarkerDisplay(TRAVEL_END_MARKER_DISPLAY_STORAGE_KEY, fallback);
}

@Injectable({ providedIn: 'root' })
export class TravelEndMarkerService {
    public readonly selectedMarker = signal(readSavedTravelEndMarker());
    public readonly selectedDisplay = signal(readSavedTravelEndDisplay());
    public readonly displayOnMap = computed(() =>
        travelMarkerDisplayIncludes(this.selectedDisplay(), 'map'),
    );
    public readonly displayOnList = computed(() =>
        travelMarkerDisplayIncludes(this.selectedDisplay(), 'list'),
    );

    public get selectedMarkerImage(): string {
        return this.imagePathFor(this.selectedMarker());
    }

    public imagePathFor(marker: HeroMarker): string {
        return heroMarkerImagePath(marker);
    }

    public selectMarker(value: string): void {
        if (isHeroMarker(value)) {
            this.selectedMarker.set(value);
            localStorage.setItem(TRAVEL_END_MARKER_STORAGE_KEY, value);
        }
    }

    public setDisplay(value: string): void {
        if (isTravelMarkerDisplay(value)) {
            this.selectedDisplay.set(value);
            localStorage.setItem(TRAVEL_END_MARKER_DISPLAY_STORAGE_KEY, value);
        }
    }
}
