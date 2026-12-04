import { Injectable, signal } from '@angular/core';

export const HERO_MARKER_ROUTE_PREVIEW_STORAGE_KEY = 'krzaq-rpg:hero-marker-route-preview';

function readSavedEnabledState(): boolean {
    const savedValue = localStorage.getItem(HERO_MARKER_ROUTE_PREVIEW_STORAGE_KEY);
    return savedValue === null ? true : savedValue === 'true';
}

@Injectable({ providedIn: 'root' })
export class HeroMarkerRoutePreviewService {
    public readonly enabled = signal(readSavedEnabledState());

    public setEnabled(enabled: boolean): void {
        this.enabled.set(enabled);
        localStorage.setItem(HERO_MARKER_ROUTE_PREVIEW_STORAGE_KEY, String(enabled));
    }
}
