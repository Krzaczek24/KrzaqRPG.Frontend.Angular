import { Injectable, signal } from '@angular/core';

export const HERO_MARKER_BACKDROP_STORAGE_KEY = 'krzaq-rpg:hero-marker-backdrop';
export const HERO_MARKER_BACKGROUND_TRANSPARENCY_STORAGE_KEY =
    'krzaq-rpg:hero-marker-background-transparency';

export const HERO_MARKER_BACKDROP_MODES = [
    'none',
    'outline',
    'background',
    'outline-background',
] as const;

export type HeroMarkerBackdropMode = (typeof HERO_MARKER_BACKDROP_MODES)[number];

function isHeroMarkerBackdropMode(value: string | null): value is HeroMarkerBackdropMode {
    return HERO_MARKER_BACKDROP_MODES.some((mode) => mode === value);
}

function readSavedBackdropMode(): HeroMarkerBackdropMode {
    const savedMode = localStorage.getItem(HERO_MARKER_BACKDROP_STORAGE_KEY);
    return isHeroMarkerBackdropMode(savedMode) ? savedMode : 'outline-background';
}

function readSavedBackgroundTransparency(): number {
    const savedTransparency = localStorage.getItem(HERO_MARKER_BACKGROUND_TRANSPARENCY_STORAGE_KEY);
    if (savedTransparency === null) {
        return 50;
    }

    const transparency = Number(savedTransparency);
    return Number.isFinite(transparency) && transparency >= 0 && transparency <= 100
        ? Math.round(transparency)
        : 50;
}

@Injectable({ providedIn: 'root' })
export class HeroMarkerBackdropService {
    public readonly mode = signal(readSavedBackdropMode());
    public readonly backgroundTransparency = signal(readSavedBackgroundTransparency());

    public get hasOutline(): boolean {
        return this.mode() === 'outline' || this.mode() === 'outline-background';
    }

    public get hasBackground(): boolean {
        return this.mode() === 'background' || this.mode() === 'outline-background';
    }

    public selectMode(value: string): void {
        if (isHeroMarkerBackdropMode(value)) {
            this.mode.set(value);
            localStorage.setItem(HERO_MARKER_BACKDROP_STORAGE_KEY, value);
        }
    }

    public setBackgroundTransparency(value: number): void {
        if (!Number.isFinite(value) || value < 0 || value > 100) {
            return;
        }

        const transparency = Math.round(value);
        this.backgroundTransparency.set(transparency);
        localStorage.setItem(HERO_MARKER_BACKGROUND_TRANSPARENCY_STORAGE_KEY, String(transparency));
    }
}
