import { Injectable, signal } from '@angular/core';
import { isMarkerScale, readMarkerScale } from './marker-scale';

export const TRAVEL_ENDPOINT_MARKER_SCALE_STORAGE_KEY = 'krzaq-rpg:travel-endpoint-marker-scale';

@Injectable({ providedIn: 'root' })
export class TravelEndpointMarkerScaleService {
    public readonly scale = signal(readMarkerScale(TRAVEL_ENDPOINT_MARKER_SCALE_STORAGE_KEY, 175));

    public setScale(value: number): void {
        if (isMarkerScale(value)) {
            this.scale.set(value);
            localStorage.setItem(TRAVEL_ENDPOINT_MARKER_SCALE_STORAGE_KEY, String(value));
        }
    }
}
