import { Injectable, signal } from '@angular/core';
import { HERO_MARKER_IMAGES, HERO_MARKERS } from './marker-icons.generated';

export { HERO_MARKERS } from './marker-icons.generated';

export const HERO_MARKER_STORAGE_KEY = 'krzaq-rpg:hero-marker';

export type HeroMarker = string;

export function isHeroMarker(value: string | null): value is HeroMarker {
    return value !== null && Object.prototype.hasOwnProperty.call(HERO_MARKER_IMAGES, value);
}

export function heroMarkerImagePath(marker: HeroMarker): string {
    return HERO_MARKER_IMAGES[marker] ?? `/assets/icons/${marker}.png`;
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
        return heroMarkerImagePath(marker);
    }

    public selectMarker(value: string): void {
        if (isHeroMarker(value)) {
            this.selectedMarker.set(value);
            localStorage.setItem(HERO_MARKER_STORAGE_KEY, value);
        }
    }
}
