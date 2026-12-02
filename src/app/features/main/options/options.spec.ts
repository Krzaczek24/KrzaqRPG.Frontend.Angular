import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
    DATE_FORMAT_STORAGE_KEY,
    DateTimeFormatService,
    TIME_FORMAT_STORAGE_KEY,
} from '../../../core/date-time-format';
import {
    HERO_MARKERS,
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
    TravelEndMarkerService,
} from '../../../core/travel-end-marker';
import {
    TRAVEL_INTERMEDIATE_MARKER_STORAGE_KEY,
    TravelIntermediateMarkerService,
} from '../../../core/travel-intermediate-marker';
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
        localStorage.removeItem(HERO_MARKER_STORAGE_KEY);
        localStorage.removeItem(HERO_MARKER_BACKDROP_STORAGE_KEY);
        localStorage.removeItem(HERO_MARKER_BACKGROUND_TRANSPARENCY_STORAGE_KEY);
        localStorage.removeItem(HERO_MARKER_ROUTE_PREVIEW_STORAGE_KEY);
        localStorage.removeItem(TRAVEL_END_MARKER_STORAGE_KEY);
        localStorage.removeItem(TRAVEL_INTERMEDIATE_MARKER_STORAGE_KEY);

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
    });

    it('should show the personalization controls by default', () => {
        expect(
            fixture.nativeElement.querySelectorAll('.appearance-dropdown__trigger'),
        ).toHaveLength(4);
        expect(fixture.nativeElement.querySelectorAll('.palette-option')).toHaveLength(0);
    });

    it('switches between personalization and system settings sections', () => {
        let sections = fixture.nativeElement.querySelectorAll('.options-page__group');

        expect(sections).toHaveLength(1);
        expect(sections[0].querySelector('h2').textContent.trim()).toBe(
            component.i18n.text.personalizationSectionLabel,
        );
        const subgroups = sections[0].querySelectorAll('.options-page__subgroup');
        expect(subgroups).toHaveLength(2);
        expect(subgroups[0].querySelector('h3').textContent.trim()).toBe(
            component.i18n.text.heroOptionsGroupLabel,
        );
        expect(subgroups[1].querySelector('h3').textContent.trim()).toBe(
            component.i18n.text.travelOptionsGroupLabel,
        );
        expect(subgroups[0].querySelector('.travel-end-marker-picker')).toBeNull();
        expect(subgroups[1].querySelector('.travel-intermediate-marker-picker')).not.toBeNull();
        expect(subgroups[1].querySelector('.travel-end-marker-picker')).not.toBeNull();
        const lastHeroSetting = subgroups[0].querySelector(
            '.options-page__subgroup-settings',
        )?.lastElementChild;
        expect(lastHeroSetting?.classList.contains('hero-marker-route-preview')).toBe(true);
        expect(sections[0].querySelector('.hero-marker-picker')).not.toBeNull();
        expect(sections[0].querySelector('.hero-marker-backdrop-picker')).not.toBeNull();
        expect(sections[0].querySelector('.hero-marker-background-transparency')).not.toBeNull();
        expect(sections[0].querySelector('.travel-end-marker-picker')).not.toBeNull();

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
        expect(sections[0].querySelector('.travel-intermediate-marker-picker')).toBeNull();
        expect(sections[0].querySelector('.travel-end-marker-picker')).toBeNull();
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
        expect(backdrop.mode()).toBe('none');
        expect(backdrop.backgroundTransparency()).toBe(50);

        const slider = fixture.nativeElement.querySelector(
            '#hero-marker-background-transparency',
        ) as HTMLInputElement;
        expect(slider.disabled).toBe(true);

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

        expect(checkbox.checked).toBe(false);
        expect(routePreview.enabled()).toBe(false);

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
        const travelEndMarker = TestBed.inject(TravelEndMarkerService);
        expect(travelEndMarker.selectedMarker()).toBe('simple_cross');
        expect(component.selectedTravelEndMarkerLabel).toBe('Simple Cross');

        fixture.nativeElement
            .querySelector('.travel-end-marker-picker .appearance-dropdown__trigger')
            .click();
        fixture.detectChanges();

        expect(
            fixture.nativeElement.querySelectorAll('#travel-end-marker-options [role="option"]'),
        ).toHaveLength(HERO_MARKERS.length);
        fixture.nativeElement
            .querySelector('#travel-end-marker-options [data-travel-end-marker="red_banner"]')
            .click();
        fixture.detectChanges();

        expect(travelEndMarker.selectedMarker()).toBe('red_banner');
        expect(localStorage.getItem(TRAVEL_END_MARKER_STORAGE_KEY)).toBe('red_banner');
        expect(
            fixture.nativeElement
                .querySelector('.travel-end-marker-picker .hero-marker-selection__image')
                .getAttribute('src'),
        ).toBe('/assets/icons/red_banner.png');
    });

    it('should default intermediate point markers to none and allow selecting an icon', () => {
        const intermediateMarker = TestBed.inject(TravelIntermediateMarkerService);
        expect(intermediateMarker.selectedMarker()).toBe('none');
        expect(intermediateMarker.selectedMarkerImage).toBeNull();
        expect(component.selectedTravelIntermediateMarkerLabel).toBe(
            component.i18n.text.heroMarkerBackdropNone,
        );

        fixture.nativeElement
            .querySelector('.travel-intermediate-marker-picker .appearance-dropdown__trigger')
            .click();
        fixture.detectChanges();

        expect(
            fixture.nativeElement.querySelectorAll(
                '#travel-intermediate-marker-options [role="option"]',
            ),
        ).toHaveLength(HERO_MARKERS.length + 1);
        fixture.nativeElement
            .querySelector(
                '#travel-intermediate-marker-options [data-travel-intermediate-marker="monk"]',
            )
            .click();
        fixture.detectChanges();

        expect(intermediateMarker.selectedMarker()).toBe('monk');
        expect(localStorage.getItem(TRAVEL_INTERMEDIATE_MARKER_STORAGE_KEY)).toBe('monk');
        expect(intermediateMarker.selectedMarkerImage).toBe('/assets/icons/monk.png');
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
        expect(selectedDateFormat.textContent.trim()).toBe('dd/mm/rrrr');

        fixture.nativeElement
            .querySelector('.language-picker .appearance-dropdown__trigger')
            .click();
        fixture.detectChanges();
        fixture.nativeElement
            .querySelector('#language-options [role="option"]:nth-child(2)')
            .click();
        fixture.detectChanges();

        expect(selectedDateFormat.textContent.trim()).toBe('dd/mm/рррр');
        (dateDropdown.querySelector('.appearance-dropdown__trigger') as HTMLButtonElement).click();
        fixture.detectChanges();
        expect(
            Array.from(dateDropdown.querySelectorAll('[role="option"]')).map((option) =>
                (option.querySelector('span:first-child') as HTMLSpanElement).textContent.trim(),
            ),
        ).toEqual(['dd/mm/рррр', 'mmm dd, рррр', 'dd mmm рррр']);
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
            .querySelector('#date-format-options [role="option"]:nth-child(2)')
            .click();
        fixture.detectChanges();

        const formats = TestBed.inject(DateTimeFormatService);
        expect(formats.timeFormat()).toBe('12-hour');
        expect(formats.dateFormat()).toBe('mmm dd, yyyy');
        expect(localStorage.getItem(TIME_FORMAT_STORAGE_KEY)).toBe('12-hour');
        expect(localStorage.getItem(DATE_FORMAT_STORAGE_KEY)).toBe('mmm dd, yyyy');
    });
});
