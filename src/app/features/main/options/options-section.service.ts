import { Injectable, signal } from '@angular/core';

export type OptionsSection = 'hero-marker' | 'travel-markers' | 'system';

@Injectable({ providedIn: 'root' })
export class OptionsSectionService {
    public readonly selectedSection = signal<OptionsSection>('hero-marker');

    public selectSection(section: OptionsSection): void {
        this.selectedSection.set(section);
    }

    public reset(): void {
        this.selectedSection.set('hero-marker');
    }
}
