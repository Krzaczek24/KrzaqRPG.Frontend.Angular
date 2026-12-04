import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
    DATE_FORMAT_STORAGE_KEY,
    DateTimeFormatService,
    TIME_BEFORE_DATE_STORAGE_KEY,
    TIME_FORMAT_STORAGE_KEY,
} from '../../../core/date-time-format';
import {
    HERO_MARKERS,
    HERO_MARKER_SCALE_STORAGE_KEY,
    HERO_MARKER_STORAGE_KEY,
    HeroMarkerService,
} from '../../../core/hero-marker';
import {
    HERO_MARKER_BACKDROP_STORAGE_KEY,
    HERO_MARKER_BACKGROUND_TRANSPARENCY_STORAGE_KEY,
    HeroMarkerBackdropService,
} from '../../../core/hero-marker-backdrop';
import {
    HERO_MARKER_ROUTE_PREVIEW_STORAGE_KEY,
    HeroMarkerRoutePreviewService,
} from '../../../core/hero-marker-route-preview';
import {
    TRAVEL_END_MARKER_STORAGE_KEY,
    TRAVEL_END_MARKER_DISPLAY_STORAGE_KEY,
    TravelEndMarkerService,
} from '../../../core/travel-end-marker';
import { TRAVEL_ENDPOINT_MARKER_SCALE_STORAGE_KEY } from '../../../core/travel-endpoint-marker-scale';
import {
    TRAVEL_REMAINING_MARKER_DISPLAY_STORAGE_KEY,
    TRAVEL_REMAINING_MARKER_STORAGE_KEY,
    TRAVEL_POINT_MARKER_SCALE_STORAGE_KEY,
    TRAVEL_VISITED_MARKER_DISPLAY_STORAGE_KEY,
    TRAVEL_VISITED_MARKER_STORAGE_KEY,
    TravelPointMarkerService,
} from '../../../core/travel-point-marker';
import {
    TRAVEL_START_MARKER_STORAGE_KEY,
    TRAVEL_START_MARKER_DISPLAY_STORAGE_KEY,
    TravelStartMarkerService,
} from '../../../core/travel-start-marker';
import { PALETTE_STORAGE_KEY, ThemeService } from '../../../core/theme';
import { I18nService } from '../../../core/i18n/i18n.service';
import { Options } from './options';
import { OptionsSectionService } from './options-section.service';

describe('Options', () => {
    let component: Options;
    let fixture: ComponentFixture<Options>;

    beforeEach(async () => {
        localStorage.removeItem(PALETTE_STORAGE_KEY);
        localStorage.removeItem('krzaq-rpg:language');
        localStorage.removeItem(TIME_FORMAT_STORAGE_KEY);
        localStorage.removeItem(DATE_FORMAT_STORAGE_KEY);
        localStorage.removeItem(TIME_BEFORE_DATE_STORAGE_KEY);
        localStorage.removeItem(HERO_MARKER_STORAGE_KEY);
        localStorage.removeItem(HERO_MARKER_SCALE_STORAGE_KEY);
        localStorage.removeItem(HERO_MARKER_BACKDROP_STORAGE_KEY);
        localStorage.removeItem(HERO_MARKER_BACKGROUND_TRANSPARENCY_STORAGE_KEY);
        localStorage.removeItem(HERO_MARKER_ROUTE_PREVIEW_STORAGE_KEY);
        localStorage.removeItem(TRAVEL_END_MARKER_STORAGE_KEY);
        localStorage.removeItem(TRAVEL_END_MARKER_DISPLAY_STORAGE_KEY);
        localStorage.removeItem('krzaq-rpg:travel-intermediate-marker');
        localStorage.removeItem(TRAVEL_VISITED_MARKER_STORAGE_KEY);
        localStorage.removeItem(TRAVEL_REMAINING_MARKER_STORAGE_KEY);
        localStorage.removeItem(TRAVEL_VISITED_MARKER_DISPLAY_STORAGE_KEY);
        localStorage.removeItem(TRAVEL_REMAINING_MARKER_DISPLAY_STORAGE_KEY);
        localStorage.removeItem(TRAVEL_POINT_MARKER_SCALE_STORAGE_KEY);
        localStorage.removeItem(TRAVEL_ENDPOINT_MARKER_SCALE_STORAGE_KEY);
        localStorage.removeItem(TRAVEL_START_MARKER_STORAGE_KEY);
        localStorage.removeItem(TRAVEL_START_MARKER_DISPLAY_STORAGE_KEY);

        await TestBed.configureTestingModule({
            imports: [Options],
        }).compileComponents();

        fixture = TestBed.createComponent(Options);
        component = fixture.componentInstance;
        component.optionsSections.reset();
        fixture.detectChanges();
        await fixture.whenStable();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
        expect(component.i18n.language()).toBe('en');
    });

    it('should show the hero marker controls by default', () => {
        expect(
            fixture.nativeElement.querySelectorAll('.appearance-dropdown__trigger'),
        ).toHaveLength(2);
        expect(fixture.nativeElement.querySelectorAll('.palette-option')).toHaveLength(0);
    });

    it('switches between hero marker, travel marker, and system settings sections', () => {
        let sections = fixture.nativeElement.querySelectorAll('.options-page__group');

        expect(sections).toHaveLength(1);
        expect(sections[0].querySelector('h2').textContent.trim()).toBe(
            component.i18n.text.heroMarkerSectionLabel,
        );
        const lastHeroSetting = sections[0].querySelector(
            '.options-page__subgroup-settings',
        )?.lastElementChild;
        expect(lastHeroSetting?.classList.contains('hero-marker-route-preview')).toBe(true);
        expect(sections[0].querySelector('.hero-marker-picker')).not.toBeNull();
        expect(sections[0].querySelector('.hero-marker-backdrop-picker')).not.toBeNull();
        expect(sections[0].querySelector('.hero-marker-background-transparency')).not.toBeNull();
        expect(sections[0].querySelector('.travel-end-marker-picker')).toBeNull();

        component.optionsSections.selectSection('travel-markers');
        fixture.detectChanges();

        sections = fixture.nativeElement.querySelectorAll('.options-page__group');
        expect(sections).toHaveLength(1);
        expect(sections[0].querySelector('h2').textContent.trim()).toBe(
            component.i18n.text.travelMarkersSectionLabel,
        );
        expect(sections[0].querySelector('.hero-marker-picker')).toBeNull();
        expect(sections[0].querySelectorAll('.travel-marker-grid__row')).toHaveLength(5);
        expect(
            sections[0].querySelectorAll('.travel-marker-grid__row--header [role="columnheader"]'),
        ).toHaveLength(2);
        expect(sections[0].querySelector('[data-travel-marker-row="start"]')).not.toBeNull();
        expect(sections[0].querySelector('[data-travel-marker-row="end"]')).not.toBeNull();

        component.optionsSections.selectSection('system');
        fixture.detectChanges();

        sections = fixture.nativeElement.querySelectorAll('.options-page__group');
        expect(sections).toHaveLength(1);
        expect(sections[0].querySelector('h2').textContent.trim()).toBe(
            component.i18n.text.systemSettingsSectionLabel,
        );
        expect(sections[0].querySelector('.palette-picker')).not.toBeNull();
        expect(sections[0].querySelector('.hero-marker-picker')).toBeNull();
        expect(sections[0].querySelector('.hero-marker-backdrop-picker')).toBeNull();
        expect(sections[0].querySelector('.hero-marker-background-transparency')).toBeNull();
        expect(sections[0].querySelector('[data-travel-marker-row]')).toBeNull();
        expect(sections[0].querySelector('.time-before-date')).not.toBeNull();
    });

    it('should change and persist the selected theme', () => {
        component.optionsSections.selectSection('system');
        fixture.detectChanges();
        fixture.nativeElement.querySelector('.palette-option--forest').click();
        fixture.detectChanges();

        expect(TestBed.inject(ThemeService).selectedPalette()).toBe('forest');
        expect(localStorage.getItem(PALETTE_STORAGE_KEY)).toBe('forest');
        expect(
            fixture.nativeElement
                .querySelector('.palette-option--forest')
                .getAttribute('aria-pressed'),
        ).toBe('true');
    });

    it('should change and persist the selected language', () => {
        component.optionsSections.selectSection('system');
        fixture.detectChanges();
        fixture.nativeElement
            .querySelector('.language-picker .appearance-dropdown__trigger')
            .click();
        fixture.detectChanges();
        fixture.nativeElement
            .querySelector('#language-options [role="option"]:nth-child(2)')
            .click();
        fixture.detectChanges();

        expect(TestBed.inject(I18nService).language()).toBe('uk');
        expect(localStorage.getItem('krzaq-rpg:language')).toBe('uk');
        expect(
            fixture.nativeElement
                .querySelector('.palette-picker .appearance-control__label')
                .textContent.trim(),
        ).toBe('Тема');
    });

    it('should change and persist the selected hero marker', () => {
        const heroMarker = TestBed.inject(HeroMarkerService);
        expect(heroMarker.selectedMarker()).toBe('ranger');
        expect(heroMarker.scale()).toBe(125);

        fixture.nativeElement
            .querySelector('.hero-marker-picker .appearance-dropdown__trigger')
            .click();
        fixture.detectChanges();

        expect(
            fixture.nativeElement.querySelectorAll('#hero-marker-options [role="option"]'),
        ).toHaveLength(HERO_MARKERS.length);
        fixture.nativeElement
            .querySelector('#hero-marker-options [data-hero-marker="hooded_rogue"]')
            .click();
        fixture.detectChanges();

        expect(heroMarker.selectedMarker()).toBe('hooded_rogue');
        expect(localStorage.getItem(HERO_MARKER_STORAGE_KEY)).toBe('hooded_rogue');
        expect(
            fixture.nativeElement
                .querySelector('.hero-marker-selection__image')
                .getAttribute('src'),
        ).toBe('/assets/icons/hooded_rogue.png');
    });

    it('should save the hero marker backdrop mode and background transparency', () => {
        const backdrop = TestBed.inject(HeroMarkerBackdropService);
        expect(backdrop.mode()).toBe('outline-background');
        expect(backdrop.backgroundTransparency()).toBe(50);

        const slider = fixture.nativeElement.querySelector(
            '#hero-marker-background-transparency',
        ) as HTMLInputElement;
        expect(slider.disabled).toBe(false);

        fixture.nativeElement
            .querySelector('.hero-marker-backdrop-picker .appearance-dropdown__trigger')
            .click();
        fixture.detectChanges();
        fixture.nativeElement
            .querySelector(
                '#hero-marker-backdrop-options [data-hero-marker-backdrop="outline-background"]',
            )
            .click();
        fixture.detectChanges();

        expect(backdrop.mode()).toBe('outline-background');
        expect(localStorage.getItem(HERO_MARKER_BACKDROP_STORAGE_KEY)).toBe('outline-background');
        expect(slider.disabled).toBe(false);

        slider.value = '35';
        slider.dispatchEvent(new Event('input', { bubbles: true }));
        fixture.detectChanges();

        expect(backdrop.backgroundTransparency()).toBe(35);
        expect(localStorage.getItem(HERO_MARKER_BACKGROUND_TRANSPARENCY_STORAGE_KEY)).toBe('35');
        expect(
            fixture.nativeElement
                .querySelector('.hero-marker-background-transparency output')
                .textContent.trim(),
        ).toBe('35%');
    });

    it('should persist the hero marker path preview checkbox', () => {
        const routePreview = TestBed.inject(HeroMarkerRoutePreviewService);
        const checkbox = fixture.nativeElement.querySelector(
            '.hero-marker-route-preview input',
        ) as HTMLInputElement;

        expect(checkbox.checked).toBe(true);
        expect(routePreview.enabled()).toBe(true);

        checkbox.checked = true;
        checkbox.dispatchEvent(new Event('change', { bubbles: true }));
        fixture.detectChanges();

        expect(routePreview.enabled()).toBe(true);
        expect(localStorage.getItem(HERO_MARKER_ROUTE_PREVIEW_STORAGE_KEY)).toBe('true');

        checkbox.checked = false;
        checkbox.dispatchEvent(new Event('change', { bubbles: true }));
        fixture.detectChanges();

        expect(routePreview.enabled()).toBe(false);
        expect(localStorage.getItem(HERO_MARKER_ROUTE_PREVIEW_STORAGE_KEY)).toBe('false');
    });

    it('should default and persist the selected travel end marker', () => {
        component.optionsSections.selectSection('travel-markers');
        fixture.detectChanges();
        const travelEndMarker = TestBed.inject(TravelEndMarkerService);
        expect(travelEndMarker.selectedMarker()).toBe('simple_cross');
        expect(component.selectedTravelEndMarkerLabel).toBe('Simple Cross');

        fixture.nativeElement
            .querySelector(
                '[data-travel-marker-row="end"] .travel-marker-grid__marker .appearance-dropdown__trigger',
            )
            .click();
        fixture.detectChanges();

        expect(
            fixture.nativeElement.querySelectorAll('#travel-marker-options-end [role="option"]'),
        ).toHaveLength(HERO_MARKERS.length);
        expect(
            fixture.nativeElement.querySelector(
                '#travel-marker-options-end [data-travel-marker-option="none"]',
            ),
        ).toBeNull();

        fixture.nativeElement
            .querySelector('#travel-marker-options-end [data-travel-marker-option="red_banner"]')
            .click();
        fixture.detectChanges();

        expect(travelEndMarker.selectedMarker()).toBe('red_banner');
        expect(localStorage.getItem(TRAVEL_END_MARKER_STORAGE_KEY)).toBe('red_banner');
        expect(
            fixture.nativeElement
                .querySelector(
                    '[data-travel-marker-row="end"] .travel-marker-grid__marker .hero-marker-selection__image',
                )
                .getAttribute('src'),
        ).toBe('/assets/icons/red_banner.png');

        fixture.nativeElement
            .querySelector(
                '[data-travel-marker-row="end"] .travel-marker-grid__display .appearance-dropdown__trigger',
            )
            .click();
        fixture.detectChanges();
        expect(
            fixture.nativeElement.querySelectorAll(
                '#travel-marker-display-options-end [role="option"]',
            ),
        ).toHaveLength(4);
        fixture.nativeElement
            .querySelector(
                '#travel-marker-display-options-end [data-travel-marker-display-option="none"]',
            )
            .click();
        fixture.detectChanges();

        expect(travelEndMarker.selectedDisplay()).toBe('none');
        expect(travelEndMarker.displayOnMap()).toBe(false);
        expect(travelEndMarker.displayOnList()).toBe(false);
        expect(localStorage.getItem(TRAVEL_END_MARKER_DISPLAY_STORAGE_KEY)).toBe('none');
    });

    it('should allow choosing a marker and display location for the travel start', () => {
        component.optionsSections.selectSection('travel-markers');
        fixture.detectChanges();
        const startMarker = TestBed.inject(TravelStartMarkerService);
        expect(startMarker.selectedMarker()).toBe('mozaic_compass');
        expect(component.selectedTravelStartMarkerLabel).toBe('Mozaic Compass');
        expect(startMarker.selectedDisplay()).toBe('both');

        fixture.nativeElement
            .querySelector(
                '[data-travel-marker-row="start"] .travel-marker-grid__marker .appearance-dropdown__trigger',
            )
            .click();
        fixture.detectChanges();

        const options = fixture.nativeElement.querySelectorAll(
            '#travel-marker-options-start [role="option"]',
        );
        expect(options).toHaveLength(HERO_MARKERS.length);
        expect(
            fixture.nativeElement.querySelector(
                '#travel-marker-options-start [data-travel-marker-option="none"]',
            ),
        ).toBeNull();

        fixture.nativeElement
            .querySelector('#travel-marker-options-start [data-travel-marker-option="monk"]')
            .click();
        fixture.detectChanges();

        expect(startMarker.selectedMarker()).toBe('monk');
        expect(startMarker.selectedMarkerImage).toBe('/assets/icons/monk.png');
        expect(localStorage.getItem(TRAVEL_START_MARKER_STORAGE_KEY)).toBe('monk');

        fixture.nativeElement
            .querySelector(
                '[data-travel-marker-row="start"] .travel-marker-grid__display .appearance-dropdown__trigger',
            )
            .click();
        fixture.detectChanges();
        fixture.nativeElement
            .querySelector(
                '#travel-marker-display-options-start [data-travel-marker-display-option="list"]',
            )
            .click();
        fixture.detectChanges();

        expect(startMarker.selectedDisplay()).toBe('list');
        expect(startMarker.displayOnMap()).toBe(false);
        expect(startMarker.displayOnList()).toBe(true);
        expect(localStorage.getItem(TRAVEL_START_MARKER_DISPLAY_STORAGE_KEY)).toBe('list');
    });

    it('should configure visited and remaining point markers and display locations', () => {
        component.optionsSections.selectSection('travel-markers');
        fixture.detectChanges();
        const pointMarkers = TestBed.inject(TravelPointMarkerService);
        expect(pointMarkers.visitedMarker()).toBe('druid_staff');
        expect(pointMarkers.remainingMarker()).toBe('wizzard_staff');
        expect(component.selectedRemainingPointMarkerLabel).toBe('Wizard Staff');
        expect(pointMarkers.visitedDisplay()).toBe('list');
        expect(pointMarkers.remainingDisplay()).toBe('list');
        expect(pointMarkers.visitedMarkerImage).toBe('/assets/icons/druid_staff.png');
        expect(pointMarkers.remainingMarkerImage).toBe('/assets/icons/wizzard_staff.png');

        fixture.nativeElement
            .querySelector(
                '[data-travel-marker-row="visited"] .travel-marker-grid__marker .appearance-dropdown__trigger',
            )
            .click();
        fixture.detectChanges();

        expect(
            fixture.nativeElement.querySelectorAll(
                '#travel-marker-options-visited [role="option"]',
            ),
        ).toHaveLength(HERO_MARKERS.length);
        expect(
            fixture.nativeElement.querySelector(
                '#travel-marker-options-visited [data-travel-marker-option="none"]',
            ),
        ).toBeNull();
        fixture.nativeElement
            .querySelector('#travel-marker-options-visited [data-travel-marker-option="monk"]')
            .click();
        fixture.detectChanges();

        expect(pointMarkers.visitedMarker()).toBe('monk');
        expect(localStorage.getItem(TRAVEL_VISITED_MARKER_STORAGE_KEY)).toBe('monk');
        expect(pointMarkers.visitedMarkerImage).toBe('/assets/icons/monk.png');

        fixture.nativeElement
            .querySelector(
                '[data-travel-marker-row="visited"] .travel-marker-grid__display .appearance-dropdown__trigger',
            )
            .click();
        fixture.detectChanges();
        expect(
            Array.from(
                fixture.nativeElement.querySelectorAll(
                    '#travel-marker-display-options-visited [role="option"]',
                ),
                (option: Element) => option.getAttribute('data-travel-marker-display-option'),
            ),
        ).toEqual(['none', 'map', 'list', 'both']);
        fixture.nativeElement
            .querySelector(
                '#travel-marker-display-options-visited [data-travel-marker-display-option="list"]',
            )
            .click();
        fixture.detectChanges();

        expect(pointMarkers.visitedDisplay()).toBe('list');
        expect(pointMarkers.visitedOnList()).toBe(true);
        expect(pointMarkers.visitedOnMap()).toBe(false);
        expect(localStorage.getItem(TRAVEL_VISITED_MARKER_DISPLAY_STORAGE_KEY)).toBe('list');

        fixture.nativeElement
            .querySelector(
                '[data-travel-marker-row="remaining"] .travel-marker-grid__marker .appearance-dropdown__trigger',
            )
            .click();
        fixture.detectChanges();
        fixture.nativeElement
            .querySelector('#travel-marker-options-remaining [data-travel-marker-option="ranger"]')
            .click();
        fixture.detectChanges();
        expect(pointMarkers.remainingMarker()).toBe('ranger');
        expect(localStorage.getItem(TRAVEL_REMAINING_MARKER_STORAGE_KEY)).toBe('ranger');
        fixture.nativeElement
            .querySelector(
                '[data-travel-marker-row="remaining"] .travel-marker-grid__display .appearance-dropdown__trigger',
            )
            .click();
        fixture.detectChanges();
        fixture.nativeElement
            .querySelector(
                '#travel-marker-display-options-remaining [data-travel-marker-display-option="map"]',
            )
            .click();
        fixture.detectChanges();
        expect(pointMarkers.remainingDisplay()).toBe('map');
        expect(pointMarkers.remainingOnMap()).toBe(true);
        expect(pointMarkers.remainingOnList()).toBe(false);
        expect(localStorage.getItem(TRAVEL_REMAINING_MARKER_DISPLAY_STORAGE_KEY)).toBe('map');
    });

    it('should persist the waypoint marker scale selected by the slider', () => {
        component.optionsSections.selectSection('travel-markers');
        fixture.detectChanges();

        const slider = fixture.nativeElement.querySelector(
            '#travel-point-marker-scale',
        ) as HTMLInputElement;
        expect(slider.min).toBe('50');
        expect(slider.max).toBe('200');
        expect(slider.step).toBe('5');
        expect(slider.value).toBe('150');

        slider.value = '145';
        slider.dispatchEvent(new Event('input'));
        fixture.detectChanges();

        expect(component.travelPointMarkers.scale()).toBe(145);
        expect(localStorage.getItem(TRAVEL_POINT_MARKER_SCALE_STORAGE_KEY)).toBe('145');
        expect(
            fixture.nativeElement
                .querySelector('.travel-point-marker-scale__control output')
                .textContent.trim(),
        ).toBe('145%');
    });

    it('should persist route endpoint marker scale selected by its slider', () => {
        component.optionsSections.selectSection('travel-markers');
        fixture.detectChanges();

        const slider = fixture.nativeElement.querySelector(
            '#travel-endpoint-marker-scale',
        ) as HTMLInputElement;
        expect(slider.min).toBe('50');
        expect(slider.max).toBe('200');
        expect(slider.step).toBe('5');
        expect(slider.value).toBe('175');

        slider.value = '200';
        slider.dispatchEvent(new Event('input'));
        fixture.detectChanges();

        expect(component.travelEndpointMarkerScale.scale()).toBe(200);
        expect(localStorage.getItem(TRAVEL_ENDPOINT_MARKER_SCALE_STORAGE_KEY)).toBe('200');
    });

    it('should persist hero marker scale selected by its slider', () => {
        const slider = fixture.nativeElement.querySelector(
            '#hero-marker-scale',
        ) as HTMLInputElement;
        expect(slider.min).toBe('50');
        expect(slider.max).toBe('200');
        expect(slider.step).toBe('5');
        expect(slider.value).toBe('125');

        slider.value = '175';
        slider.dispatchEvent(new Event('input'));
        fixture.detectChanges();

        expect(component.heroMarker.scale()).toBe(175);
        expect(localStorage.getItem(HERO_MARKER_SCALE_STORAGE_KEY)).toBe('175');
    });

    it('should localize the year token in date format choices when the language changes', () => {
        component.optionsSections.selectSection('system');
        fixture.detectChanges();
        const i18n = TestBed.inject(I18nService);
        i18n.setLanguage('pl');
        fixture.detectChanges();

        const dateDropdown = fixture.nativeElement.querySelector(
            '.date-format-dropdown',
        ) as HTMLElement;
        const selectedDateFormat = dateDropdown.querySelector(
            '.appearance-dropdown__trigger span:first-child',
        ) as HTMLSpanElement;
        expect(selectedDateFormat.textContent.trim()).toBe('d.mm.rrrr');

        fixture.nativeElement
            .querySelector('.language-picker .appearance-dropdown__trigger')
            .click();
        fixture.detectChanges();
        fixture.nativeElement
            .querySelector('#language-options [role="option"]:nth-child(2)')
            .click();
        fixture.detectChanges();

        expect(selectedDateFormat.textContent.trim()).toBe('d.mm.рррр');
        (dateDropdown.querySelector('.appearance-dropdown__trigger') as HTMLButtonElement).click();
        fixture.detectChanges();
        expect(
            Array.from(dateDropdown.querySelectorAll('[role="option"]')).map((option) =>
                (option.querySelector('span:first-child') as HTMLSpanElement).textContent.trim(),
            ),
        ).toEqual(['mmm d, рррр', 'd.mm.рррр', 'd mmm рррр', 'рррр-mm-dd']);
    });

    it('should change and persist the time and date formats', () => {
        component.optionsSections.selectSection('system');
        fixture.detectChanges();
        const formatDropdowns = fixture.nativeElement.querySelectorAll('.format-picker__dropdown');
        formatDropdowns[0].querySelector('.appearance-dropdown__trigger').click();
        fixture.detectChanges();
        fixture.nativeElement
            .querySelector('#time-format-options [role="option"]:first-child')
            .click();

        formatDropdowns[1].querySelector('.appearance-dropdown__trigger').click();
        fixture.detectChanges();
        fixture.nativeElement
            .querySelector('#date-format-options [role="option"]:first-child')
            .click();
        fixture.detectChanges();

        const formats = TestBed.inject(DateTimeFormatService);
        expect(formats.timeFormat()).toBe('12-hour');
        expect(formats.dateFormat()).toBe('mmm d, yyyy');
        expect(localStorage.getItem(TIME_FORMAT_STORAGE_KEY)).toBe('12-hour');
        expect(localStorage.getItem(DATE_FORMAT_STORAGE_KEY)).toBe('mmm d, yyyy');
    });

    it('should format dates using each supported pattern', () => {
        TestBed.inject(I18nService).setLanguage('en');
        const formats = TestBed.inject(DateTimeFormatService);
        const date = new Date(2026, 0, 5);

        formats.setDateFormat('mmm d, yyyy');
        expect(formats.formatDate(date)).toBe('Jan 5, 2026');

        formats.setDateFormat('d.mm.yyyy');
        expect(formats.formatDate(date)).toBe('5.01.2026');

        formats.setDateFormat('d mmm yyyy');
        expect(formats.formatDate(date)).toBe('5 Jan 2026');

        formats.setDateFormat('yyyy-mm-dd');
        expect(formats.formatDate(date)).toBe('2026-01-05');
    });

    it('should change and persist the time-before-date option', () => {
        component.optionsSections.selectSection('system');
        fixture.detectChanges();

        const checkbox = fixture.nativeElement.querySelector(
            '.time-before-date input',
        ) as HTMLInputElement;
        const formats = TestBed.inject(DateTimeFormatService);

        expect(checkbox.checked).toBe(true);
        expect(formats.timeBeforeDate()).toBe(true);

        checkbox.checked = false;
        checkbox.dispatchEvent(new Event('change', { bubbles: true }));
        fixture.detectChanges();

        expect(formats.timeBeforeDate()).toBe(false);
        expect(localStorage.getItem(TIME_BEFORE_DATE_STORAGE_KEY)).toBe('false');
    });
});
