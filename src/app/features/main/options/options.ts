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
import { TravelEndpointMarkerScaleService } from '../../../core/travel-endpoint-marker-scale';
import { TravelPointMarkerService } from '../../../core/travel-point-marker';
import { TravelStartMarkerService } from '../../../core/travel-start-marker';
import { TRAVEL_MARKER_DISPLAYS, TravelMarkerDisplay } from '../../../core/travel-marker-display';
import { OptionsSectionService } from './options-section.service';

type TravelMarkerRowId = 'start' | 'visited' | 'remaining' | 'end';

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
    public readonly travelEndpointMarkerScale = inject(TravelEndpointMarkerScaleService);
    public readonly travelPointMarkers = inject(TravelPointMarkerService);
    public readonly travelStartMarker = inject(TravelStartMarkerService);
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
        | 'travelStartMarker'
        | 'travelStartDisplay'
        | 'travelEndMarker'
        | 'travelEndDisplay'
        | 'visitedPointMarker'
        | 'visitedPointDisplay'
        | 'remainingPointMarker'
        | 'remainingPointDisplay'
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
        return this.markerLabel(this.travelEndMarker.selectedMarker());
    }

    public get selectedTravelStartMarkerLabel(): string {
        return this.markerLabel(this.travelStartMarker.selectedMarker());
    }

    public get selectedTravelStartDisplayLabel(): string {
        return this.travelMarkerDisplayLabel(this.travelStartMarker.selectedDisplay());
    }

    public get selectedVisitedPointMarkerLabel(): string {
        return this.markerLabel(this.travelPointMarkers.visitedMarker());
    }

    public get selectedRemainingPointMarkerLabel(): string {
        return this.markerLabel(this.travelPointMarkers.remainingMarker());
    }

    public get travelMarkerRows() {
        return [
            {
                id: 'start',
                label: this.i18n.text.travelStartMarkerLabel,
                marker: this.travelStartMarker.selectedMarker(),
                markerLabel: this.selectedTravelStartMarkerLabel,
                display: this.travelStartMarker.selectedDisplay(),
                displayLabel: this.selectedTravelStartDisplayLabel,
                markerDropdown: 'travelStartMarker',
                displayDropdown: 'travelStartDisplay',
            },
            {
                id: 'visited',
                label: this.i18n.text.travelVisitedPointsLabel,
                marker: this.travelPointMarkers.visitedMarker(),
                markerLabel: this.selectedVisitedPointMarkerLabel,
                display: this.travelPointMarkers.visitedDisplay(),
                displayLabel: this.selectedVisitedPointDisplayLabel,
                markerDropdown: 'visitedPointMarker',
                displayDropdown: 'visitedPointDisplay',
            },
            {
                id: 'remaining',
                label: this.i18n.text.travelRemainingPointsLabel,
                marker: this.travelPointMarkers.remainingMarker(),
                markerLabel: this.selectedRemainingPointMarkerLabel,
                display: this.travelPointMarkers.remainingDisplay(),
                displayLabel: this.selectedRemainingPointDisplayLabel,
                markerDropdown: 'remainingPointMarker',
                displayDropdown: 'remainingPointDisplay',
            },
            {
                id: 'end',
                label: this.i18n.text.travelEndMarkerLabel,
                marker: this.travelEndMarker.selectedMarker(),
                markerLabel: this.selectedTravelEndMarkerLabel,
                display: this.travelEndMarker.selectedDisplay(),
                displayLabel: this.selectedTravelEndDisplayLabel,
                markerDropdown: 'travelEndMarker',
                displayDropdown: 'travelEndDisplay',
            },
        ] as const;
    }

    public get travelMarkerDisplayOptions() {
        const labels: Record<TravelMarkerDisplay, string> = {
            none: this.i18n.text.travelMarkerDisplayNone,
            map: this.i18n.text.travelMarkerDisplayMap,
            list: this.i18n.text.travelMarkerDisplayList,
            both: this.i18n.text.travelMarkerDisplayBoth,
        };
        return TRAVEL_MARKER_DISPLAYS.map((value) => ({ value, label: labels[value] }));
    }

    public get selectedTravelEndDisplayLabel(): string {
        return this.travelMarkerDisplayLabel(this.travelEndMarker.selectedDisplay());
    }
    public get selectedVisitedPointDisplayLabel(): string {
        return this.travelMarkerDisplayLabel(this.travelPointMarkers.visitedDisplay());
    }

    public get selectedRemainingPointDisplayLabel(): string {
        return this.travelMarkerDisplayLabel(this.travelPointMarkers.remainingDisplay());
    }

    public toggleDropdown(
        dropdown:
            | 'theme'
            | 'language'
            | 'timeFormat'
            | 'dateFormat'
            | 'heroMarker'
            | 'heroMarkerBackdrop'
            | 'travelStartMarker'
            | 'travelStartDisplay'
            | 'travelEndMarker'
            | 'travelEndDisplay'
            | 'visitedPointMarker'
            | 'visitedPointDisplay'
            | 'remainingPointMarker'
            | 'remainingPointDisplay',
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

    public onTravelPointMarkerScaleInput(event: Event): void {
        if (event.target instanceof HTMLInputElement) {
            this.travelPointMarkers.setScale(Number(event.target.value));
        }
    }

    public onTravelEndpointMarkerScaleInput(event: Event): void {
        if (event.target instanceof HTMLInputElement) {
            this.travelEndpointMarkerScale.setScale(Number(event.target.value));
        }
    }

    public onHeroMarkerScaleInput(event: Event): void {
        if (event.target instanceof HTMLInputElement) {
            this.heroMarker.setScale(Number(event.target.value));
        }
    }

    public onHeroMarkerRoutePreviewChange(event: Event): void {
        if (event.target instanceof HTMLInputElement) {
            this.heroMarkerRoutePreview.setEnabled(event.target.checked);
        }
    }

    public onTimeBeforeDateChange(event: Event): void {
        if (event.target instanceof HTMLInputElement) {
            this.dateTimeFormats.setTimeBeforeDate(event.target.checked);
        }
    }

    public selectTravelMarker(rowId: TravelMarkerRowId, marker: string): void {
        switch (rowId) {
            case 'start':
                this.travelStartMarker.selectMarker(marker);
                break;
            case 'visited':
                this.travelPointMarkers.selectVisitedMarker(marker);
                break;
            case 'remaining':
                this.travelPointMarkers.selectRemainingMarker(marker);
                break;
            case 'end':
                this.travelEndMarker.selectMarker(marker);
                break;
        }
        this.openDropdown = null;
    }

    public setTravelMarkerDisplay(rowId: TravelMarkerRowId, display: TravelMarkerDisplay): void {
        switch (rowId) {
            case 'start':
                this.travelStartMarker.setDisplay(display);
                break;
            case 'visited':
                this.travelPointMarkers.setVisitedDisplay(display);
                break;
            case 'remaining':
                this.travelPointMarkers.setRemainingDisplay(display);
                break;
            case 'end':
                this.travelEndMarker.setDisplay(display);
                break;
        }
        this.openDropdown = null;
    }

    private markerLabel(marker: (typeof HERO_MARKERS)[number]): string {
        if (marker === 'wizzard_staff') {
            return 'Wizard Staff';
        }

        return this.heroMarkerOptions.find(({ value }) => value === marker)?.label ?? '';
    }

    private travelMarkerDisplayLabel(display: TravelMarkerDisplay): string {
        return this.travelMarkerDisplayOptions.find(({ value }) => value === display)?.label ?? '';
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
