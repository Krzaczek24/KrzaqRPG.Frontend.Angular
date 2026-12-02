import { Injectable, signal } from '@angular/core';

export const HERO_MARKER_STORAGE_KEY = 'krzaq-rpg:hero-marker';

export const HERO_MARKERS = [
    'adventures_backpack',
    'alchemists_backpack',
    'bard_sign',
    'blacksmith_sign',
    'blue_banner',
    'blue_shield',
    'bronze_shield',
    'buckler',
    'cleric_sign',
    'driftwood_cross',
    'druid_staff',
    'flag_pole',
    'green_shield',
    'hooded_rogue',
    'jagged_cross',
    'knight_bust',
    'monk',
    'ornate_compass',
    'paladin_sign',
    'purple_banner',
    'ranger',
    'red_banner',
    'red_shield',
    'runic_compass',
    'runic_cross',
    'runic_stone',
    'runestone_cross',
    'signpost',
    'simple_compass',
    'simple_cross',
    'steel_shield',
    'warrior_silhouette',
    'wizzard_staff',
] as const;

export type HeroMarker = (typeof HERO_MARKERS)[number];

export function isHeroMarker(value: string | null): value is HeroMarker {
    return HERO_MARKERS.some((marker) => marker === value);
}

function readSavedHeroMarker(): HeroMarker {
    const savedMarker = localStorage.getItem(HERO_MARKER_STORAGE_KEY);
    return isHeroMarker(savedMarker) ? savedMarker : 'ranger';
}

@Injectable({ providedIn: 'root' })
export class HeroMarkerService {
    public readonly selectedMarker = signal(readSavedHeroMarker());

    public get selectedMarkerImage(): string {
        return this.imagePathFor(this.selectedMarker());
    }

    public imagePathFor(marker: HeroMarker): string {
        return `/assets/icons/${marker}.png`;
    }

    public selectMarker(value: string): void {
        if (isHeroMarker(value)) {
            this.selectedMarker.set(value);
            localStorage.setItem(HERO_MARKER_STORAGE_KEY, value);
        }
    }
}
