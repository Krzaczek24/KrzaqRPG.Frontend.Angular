import { Injectable, signal } from '@angular/core';

export type OptionsSection = 'personalization' | 'system';

@Injectable({ providedIn: 'root' })
export class OptionsSectionService {
    public readonly selectedSection = signal<OptionsSection>('personalization');

    public selectSection(section: OptionsSection): void {
        this.selectedSection.set(section);
    }

    public reset(): void {
        this.selectedSection.set('personalization');
    }
}
