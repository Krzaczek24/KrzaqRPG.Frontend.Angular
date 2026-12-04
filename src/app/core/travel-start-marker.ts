import { Injectable, computed, signal } from '@angular/core';
import { HeroMarker, heroMarkerImagePath, isHeroMarker } from './hero-marker';
import {
    TravelMarkerDisplay,
    isTravelMarkerDisplay,
    readTravelMarkerDisplay,
    travelMarkerDisplayIncludes,
} from './travel-marker-display';

export const TRAVEL_START_MARKER_STORAGE_KEY = 'krzaq-rpg:travel-start-marker';
export const TRAVEL_START_MARKER_DISPLAY_STORAGE_KEY = 'krzaq-rpg:travel-start-marker-display';

function readSavedTravelStartMarker(): HeroMarker {
    const savedMarker = localStorage.getItem(TRAVEL_START_MARKER_STORAGE_KEY);
    return isHeroMarker(savedMarker) ? savedMarker : 'mozaic_compass';
}

function readSavedTravelStartDisplay(): TravelMarkerDisplay {
    const savedMarker = localStorage.getItem(TRAVEL_START_MARKER_STORAGE_KEY);
    const fallback = savedMarker === 'none' ? 'none' : 'both';
    return readTravelMarkerDisplay(TRAVEL_START_MARKER_DISPLAY_STORAGE_KEY, fallback);
}

@Injectable({ providedIn: 'root' })
export class TravelStartMarkerService {
    public readonly selectedMarker = signal(readSavedTravelStartMarker());
    public readonly selectedDisplay = signal(readSavedTravelStartDisplay());
    public readonly displayOnMap = computed(() =>
        travelMarkerDisplayIncludes(this.selectedDisplay(), 'map'),
    );
    public readonly displayOnList = computed(() =>
        travelMarkerDisplayIncludes(this.selectedDisplay(), 'list'),
    );

    public get selectedMarkerImage(): string {
        return heroMarkerImagePath(this.selectedMarker());
    }

    public selectMarker(value: string): void {
        if (isHeroMarker(value)) {
            this.selectedMarker.set(value);
            localStorage.setItem(TRAVEL_START_MARKER_STORAGE_KEY, value);
        }
    }

    public setDisplay(value: string): void {
        if (isTravelMarkerDisplay(value)) {
            this.selectedDisplay.set(value);
            localStorage.setItem(TRAVEL_START_MARKER_DISPLAY_STORAGE_KEY, value);
        }
    }
}
