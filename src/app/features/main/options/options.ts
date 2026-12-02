import { Component, HostListener, inject } from '@angular/core';
import {
    DATE_FORMATS,
    DateFormat,
    DateTimeFormatService,
    TIME_FORMATS,
    TimeFormat,
} from '../../../core/date-time-format';
import { I18nService } from '../../../core/i18n/i18n.service';
import { isLanguage } from '../../../core/i18n/translations';
import { PALETTES, Palette, ThemeService } from '../../../core/theme';

@Component({
    imports: [],
    selector: 'app-options',
    styleUrl: './options.scss',
    templateUrl: './options.html',
})
export class Options {
    public readonly i18n = inject(I18nService);
    public readonly dateTimeFormats = inject(DateTimeFormatService);
    public readonly theme = inject(ThemeService);
    public readonly languageOptions = [
        { code: 'pl', label: 'Polski' },
        { code: 'uk', label: 'Українська' },
        { code: 'en', label: 'English' },
    ] as const;
    public openDropdown: 'theme' | 'language' | 'timeFormat' | 'dateFormat' | null = null;

    public get timeFormatOptions() {
        return TIME_FORMATS.map((value) => ({
            value,
            label:
                value === '12-hour'
                    ? this.i18n.text.timeFormat12Hour
                    : this.i18n.text.timeFormat24Hour,
        }));
    }

    public readonly dateFormatOptions = DATE_FORMATS;

    public get selectedTimeFormatLabel(): string {
        return this.dateTimeFormats.timeFormat() === '12-hour'
            ? this.i18n.text.timeFormat12Hour
            : this.i18n.text.timeFormat24Hour;
    }

    public get selectedDateFormatLabel(): string {
        return this.dateFormatOptionLabel(this.dateTimeFormats.dateFormat());
    }

    public dateFormatOptionLabel(format: DateFormat): string {
        return format.replace('yyyy', this.i18n.text.dateFormatYearToken);
    }

    public get currentLanguage() {
        return (
            this.languageOptions.find(({ code }) => code === this.i18n.language()) ??
            this.languageOptions[0]
        );
    }

    public get paletteOptions() {
        const labels: Record<Palette, string> = {
            arcane: this.i18n.text.paletteArcane,
            forest: this.i18n.text.paletteForest,
            ember: this.i18n.text.paletteEmber,
            ocean: this.i18n.text.paletteOcean,
            royal: this.i18n.text.paletteRoyal,
            tavern: this.i18n.text.paletteTavern,
        };
        return PALETTES.map((value) => ({ value, label: labels[value] }));
    }

    public get selectedPaletteLabel(): string {
        return (
            this.paletteOptions.find(({ value }) => value === this.theme.selectedPalette())
                ?.label ?? ''
        );
    }

    public toggleDropdown(dropdown: 'theme' | 'language' | 'timeFormat' | 'dateFormat'): void {
        this.openDropdown = this.openDropdown === dropdown ? null : dropdown;
    }

    public selectLanguage(language: string): void {
        if (isLanguage(language)) {
            this.i18n.setLanguage(language);
        }
    }

    public selectTimeFormat(format: TimeFormat): void {
        this.dateTimeFormats.setTimeFormat(format);
        this.openDropdown = null;
    }

    public selectDateFormat(format: DateFormat): void {
        this.dateTimeFormats.setDateFormat(format);
        this.openDropdown = null;
    }

    @HostListener('document:click')
    public closeDropdowns(): void {
        this.openDropdown = null;
    }

    @HostListener('document:keydown.escape')
    public closeDropdownsOnEscape(): void {
        this.openDropdown = null;
    }
}
