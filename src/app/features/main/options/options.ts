import { Component, HostListener, inject } from '@angular/core';
import {
    DATE_FORMATS,
    DateFormat,
    DateTimeFormatService,
    TIME_FORMATS,
    TimeFormat,
} from '../../../core/date-time-format';
import {
    HERO_MARKER_BACKDROP_MODES,
    HeroMarkerBackdropMode,
    HeroMarkerBackdropService,
} from '../../../core/hero-marker-backdrop';
import { HERO_MARKERS, HeroMarkerService } from '../../../core/hero-marker';
import { I18nService } from '../../../core/i18n/i18n.service';
import { isLanguage } from '../../../core/i18n/translations';
import { HeroMarkerRoutePreviewService } from '../../../core/hero-marker-route-preview';
import { PALETTES, Palette, ThemeService } from '../../../core/theme';
import { TravelEndMarkerService } from '../../../core/travel-end-marker';
import { TravelIntermediateMarkerService } from '../../../core/travel-intermediate-marker';
import { OptionsSectionService } from './options-section.service';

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
    public readonly heroMarker = inject(HeroMarkerService);
    public readonly heroMarkerBackdrop = inject(HeroMarkerBackdropService);
    public readonly heroMarkerRoutePreview = inject(HeroMarkerRoutePreviewService);
    public readonly travelEndMarker = inject(TravelEndMarkerService);
    public readonly travelIntermediateMarker = inject(TravelIntermediateMarkerService);
    public readonly optionsSections = inject(OptionsSectionService);
    public readonly languageOptions = [
        { code: 'pl', label: 'Polski' },
        { code: 'uk', label: 'Українська' },
        { code: 'en', label: 'English' },
    ] as const;
    public openDropdown:
        | 'theme'
        | 'language'
        | 'timeFormat'
        | 'dateFormat'
        | 'heroMarker'
        | 'heroMarkerBackdrop'
        | 'travelEndMarker'
        | 'travelIntermediateMarker'
        | null = null;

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

    public get heroMarkerOptions() {
        return HERO_MARKERS.map((value) => ({
            value,
            label: value
                .split('_')
                .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                .join(' '),
            image: this.heroMarker.imagePathFor(value),
        }));
    }

    public get selectedHeroMarkerLabel(): string {
        return (
            this.heroMarkerOptions.find(({ value }) => value === this.heroMarker.selectedMarker())
                ?.label ?? ''
        );
    }

    public get heroMarkerBackdropOptions() {
        const labels: Record<HeroMarkerBackdropMode, string> = {
            none: this.i18n.text.heroMarkerBackdropNone,
            outline: this.i18n.text.heroMarkerBackdropOutline,
            background: this.i18n.text.heroMarkerBackdropBackground,
            'outline-background': this.i18n.text.heroMarkerBackdropOutlineBackground,
        };
        return HERO_MARKER_BACKDROP_MODES.map((value) => ({ value, label: labels[value] }));
    }

    public get selectedHeroMarkerBackdropLabel(): string {
        return (
            this.heroMarkerBackdropOptions.find(
                ({ value }) => value === this.heroMarkerBackdrop.mode(),
            )?.label ?? ''
        );
    }

    public get selectedTravelEndMarkerLabel(): string {
        return (
            this.heroMarkerOptions.find(
                ({ value }) => value === this.travelEndMarker.selectedMarker(),
            )?.label ?? ''
        );
    }

    public get travelIntermediateMarkerOptions() {
        return [
            {
                value: 'none' as const,
                label: this.i18n.text.heroMarkerBackdropNone,
                image: '',
            },
            ...this.heroMarkerOptions,
        ];
    }

    public get selectedTravelIntermediateMarkerLabel(): string {
        return (
            this.travelIntermediateMarkerOptions.find(
                ({ value }) => value === this.travelIntermediateMarker.selectedMarker(),
            )?.label ?? ''
        );
    }

    public toggleDropdown(
        dropdown:
            | 'theme'
            | 'language'
            | 'timeFormat'
            | 'dateFormat'
            | 'heroMarker'
            | 'heroMarkerBackdrop'
            | 'travelEndMarker'
            | 'travelIntermediateMarker',
    ): void {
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

    public selectHeroMarker(marker: string): void {
        this.heroMarker.selectMarker(marker);
        this.openDropdown = null;
    }

    public selectHeroMarkerBackdrop(mode: string): void {
        this.heroMarkerBackdrop.selectMode(mode);
        this.openDropdown = null;
    }

    public onHeroMarkerBackgroundTransparencyInput(event: Event): void {
        if (event.target instanceof HTMLInputElement) {
            this.heroMarkerBackdrop.setBackgroundTransparency(Number(event.target.value));
        }
    }

    public onHeroMarkerRoutePreviewChange(event: Event): void {
        if (event.target instanceof HTMLInputElement) {
            this.heroMarkerRoutePreview.setEnabled(event.target.checked);
        }
    }

    public selectTravelEndMarker(marker: string): void {
        this.travelEndMarker.selectMarker(marker);
        this.openDropdown = null;
    }

    public selectTravelIntermediateMarker(marker: string): void {
        this.travelIntermediateMarker.selectMarker(marker);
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
