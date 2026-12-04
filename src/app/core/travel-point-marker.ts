import { Injectable, computed, signal } from '@angular/core';
import { HeroMarker, heroMarkerImagePath, isHeroMarker } from './hero-marker';
import {
    TravelMarkerDisplay,
    isTravelMarkerDisplay,
    readTravelMarkerDisplay,
    travelMarkerDisplayIncludes,
} from './travel-marker-display';
import { isMarkerScale, readMarkerScale } from './marker-scale';

export const TRAVEL_VISITED_MARKER_STORAGE_KEY = 'krzaq-rpg:travel-visited-marker';
export const TRAVEL_REMAINING_MARKER_STORAGE_KEY = 'krzaq-rpg:travel-remaining-marker';
export const TRAVEL_VISITED_MARKER_DISPLAY_STORAGE_KEY = 'krzaq-rpg:travel-visited-marker-display';
export const TRAVEL_REMAINING_MARKER_DISPLAY_STORAGE_KEY =
    'krzaq-rpg:travel-remaining-marker-display';
export const TRAVEL_POINT_MARKER_SCALE_STORAGE_KEY = 'krzaq-rpg:travel-point-marker-scale';

const LEGACY_TRAVEL_INTERMEDIATE_MARKER_STORAGE_KEY = 'krzaq-rpg:travel-intermediate-marker';
const DEFAULT_VISITED_POINT_MARKER: HeroMarker = 'druid_staff';
const DEFAULT_REMAINING_POINT_MARKER: HeroMarker = 'wizzard_staff';
const DEFAULT_POINT_MARKER_DISPLAY: TravelMarkerDisplay = 'list';

function readSavedPointSettings(
    markerStorageKey: string,
    displayStorageKey: string,
    defaultMarker: HeroMarker,
    defaultDisplay: TravelMarkerDisplay,
): { marker: HeroMarker; display: TravelMarkerDisplay } {
    const savedMarker = localStorage.getItem(markerStorageKey);
    if (isHeroMarker(savedMarker)) {
        return {
            marker: savedMarker,
            display: readTravelMarkerDisplay(displayStorageKey, defaultDisplay),
        };
    }

    if (savedMarker === 'none') {
        return { marker: defaultMarker, display: 'none' };
    }

    const legacyMarker = localStorage.getItem(LEGACY_TRAVEL_INTERMEDIATE_MARKER_STORAGE_KEY);
    if (isHeroMarker(legacyMarker)) {
        return {
            marker: legacyMarker,
            display: readTravelMarkerDisplay(displayStorageKey, defaultDisplay),
        };
    }

    return { marker: defaultMarker, display: defaultDisplay };
}

@Injectable({ providedIn: 'root' })
export class TravelPointMarkerService {
    private readonly visitedSettings = readSavedPointSettings(
        TRAVEL_VISITED_MARKER_STORAGE_KEY,
        TRAVEL_VISITED_MARKER_DISPLAY_STORAGE_KEY,
        DEFAULT_VISITED_POINT_MARKER,
        DEFAULT_POINT_MARKER_DISPLAY,
    );
    private readonly remainingSettings = readSavedPointSettings(
        TRAVEL_REMAINING_MARKER_STORAGE_KEY,
        TRAVEL_REMAINING_MARKER_DISPLAY_STORAGE_KEY,
        DEFAULT_REMAINING_POINT_MARKER,
        DEFAULT_POINT_MARKER_DISPLAY,
    );
    public readonly visitedMarker = signal(this.visitedSettings.marker);
    public readonly remainingMarker = signal(this.remainingSettings.marker);
    public readonly scale = signal(readMarkerScale(TRAVEL_POINT_MARKER_SCALE_STORAGE_KEY, 150));
    public readonly visitedDisplay = signal(this.visitedSettings.display);
    public readonly remainingDisplay = signal(this.remainingSettings.display);
    public readonly visitedOnMap = computed(() =>
        travelMarkerDisplayIncludes(this.visitedDisplay(), 'map'),
    );
    public readonly visitedOnList = computed(() =>
        travelMarkerDisplayIncludes(this.visitedDisplay(), 'list'),
    );
    public readonly remainingOnMap = computed(() =>
        travelMarkerDisplayIncludes(this.remainingDisplay(), 'map'),
    );
    public readonly remainingOnList = computed(() =>
        travelMarkerDisplayIncludes(this.remainingDisplay(), 'list'),
    );

    public get visitedMarkerImage(): string {
        return this.imagePathFor(this.visitedMarker());
    }

    public get remainingMarkerImage(): string {
        return this.imagePathFor(this.remainingMarker());
    }

    public selectVisitedMarker(value: string): void {
        if (isHeroMarker(value)) {
            this.visitedMarker.set(value);
            localStorage.setItem(TRAVEL_VISITED_MARKER_STORAGE_KEY, value);
        }
    }

    public selectRemainingMarker(value: string): void {
        if (isHeroMarker(value)) {
            this.remainingMarker.set(value);
            localStorage.setItem(TRAVEL_REMAINING_MARKER_STORAGE_KEY, value);
        }
    }

    public setVisitedDisplay(value: string): void {
        if (isTravelMarkerDisplay(value)) {
            this.visitedDisplay.set(value);
            localStorage.setItem(TRAVEL_VISITED_MARKER_DISPLAY_STORAGE_KEY, value);
        }
    }

    public setRemainingDisplay(value: string): void {
        if (isTravelMarkerDisplay(value)) {
            this.remainingDisplay.set(value);
            localStorage.setItem(TRAVEL_REMAINING_MARKER_DISPLAY_STORAGE_KEY, value);
        }
    }

    public setScale(value: number): void {
        if (isMarkerScale(value)) {
            this.scale.set(value);
            localStorage.setItem(TRAVEL_POINT_MARKER_SCALE_STORAGE_KEY, String(value));
        }
    }

    private imagePathFor(marker: HeroMarker): string {
        return heroMarkerImagePath(marker);
    }
}
