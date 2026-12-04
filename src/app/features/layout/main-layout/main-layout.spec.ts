import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { BehaviorSubject, of } from 'rxjs';
import {
    ApiClient,
    AreaDto,
    AvailablePathDto,
    GetCharacterDetailsQueryResult,
    GetTravelDetailsQueryResult,
} from '../../../core/api/api-client';
import {
    AUTH_SESSION_STARTED_AT_KEY,
    TOTAL_PLAYTIME_SECONDS_KEY,
} from '../../../core/auth-session';
import {
    DATE_FORMAT_STORAGE_KEY,
    DateTimeFormatService,
    TIME_BEFORE_DATE_STORAGE_KEY,
    TIME_FORMAT_STORAGE_KEY,
} from '../../../core/date-time-format';
import { HERO_MARKER_SCALE_STORAGE_KEY, HERO_MARKER_STORAGE_KEY } from '../../../core/hero-marker';
import { PALETTE_STORAGE_KEY, ThemeService } from '../../../core/theme';
import {
    TRAVEL_END_MARKER_DISPLAY_STORAGE_KEY,
    TRAVEL_END_MARKER_STORAGE_KEY,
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
    TRAVEL_START_MARKER_DISPLAY_STORAGE_KEY,
    TRAVEL_START_MARKER_STORAGE_KEY,
    TravelStartMarkerService,
} from '../../../core/travel-start-marker';
import { I18nService } from '../../../core/i18n/i18n.service';
import { MainLayout } from './main-layout';
import { Options } from '../../main/options/options';
import { OptionsSectionService } from '../../main/options/options-section.service';
import { WorldMapDataService } from '../../main/world-map/world-map-data.service';

@Component({ template: '' })
class RouteStub {}

describe('MainLayout', () => {
    let component: MainLayout;
    let fixture: ComponentFixture<MainLayout>;
    const areas = [
        AreaDto.fromJS({ id: 12, name: 'Faramh', coordinates: { x: 840, y: 580 } }),
        AreaDto.fromJS({ id: 13, name: 'Faramh Canals', coordinates: { x: 900, y: 700 } }),
        AreaDto.fromJS({ id: 14, name: 'Faramh Grassland', coordinates: { x: 950, y: 800 } }),
    ];
    const getAreaAvailablePaths = vi.fn(() =>
        of({
            availablePaths: [
                AvailablePathDto.fromJS({
                    id: 411,
                    targetAreaId: 13,
                    name: 'Faramh -> Faramh Canals',
                    targetArea: { id: 13, name: 'Faramh Canals' },
                }),
                AvailablePathDto.fromJS({
                    id: 511,
                    name: 'Faramh -> Faramh Grassland',
                    targetArea: { id: 14, name: 'Faramh Grassland' },
                }),
            ],
        }),
    );
    const estimateTravel = vi.fn((characterId: number, pathIds: number[]) =>
        of({
            characterId,
            pathIds,
            paths: [],
            totalDistance: 0,
            totalTravelTime: pathIds.length === 1 ? '00:12:03.6000000' : '00:24:07.2000000',
        }),
    );
    const beginTravel = vi.fn(() => of({ id: 501 }));
    const cancelTravel = vi.fn(() => of(undefined));
    const getTravelDetails = vi.fn(() =>
        of(
            GetTravelDetailsQueryResult.fromJS({
                character: {
                    id: 1,
                    name: 'Krzaq',
                    location: { type: 'Area', id: 12, name: 'Faramh' },
                },
                paths: [
                    {
                        id: 411,
                        startAreaId: 12,
                        endAreaId: 13,
                        name: 'Faramh -> Faramh Canals',
                        travelTime: '00:12:03.6000000',
                    },
                    {
                        id: 511,
                        startAreaId: 13,
                        endAreaId: 14,
                        name: 'Faramh Canals -> Faramh Grassland',
                        travelTime: '00:12:03.6000000',
                    },
                ],
                startTimestamp: '2026-12-02T10:00:00Z',
                totalTravelTime: '00:24:07.2000000',
            }),
        ),
    );
    let characterDetailsSubject: BehaviorSubject<GetCharacterDetailsQueryResult>;

    beforeEach(async () => {
        getAreaAvailablePaths.mockClear();
        estimateTravel.mockClear();
        beginTravel.mockClear();
        cancelTravel.mockClear();
        getTravelDetails.mockClear();
        characterDetailsSubject = new BehaviorSubject(
            GetCharacterDetailsQueryResult.fromJS({
                id: 1,
                name: 'Krzaq',
                location: { type: 'Area', id: 12, name: 'Faramh' },
            }),
        );
        localStorage.removeItem(PALETTE_STORAGE_KEY);
        localStorage.removeItem('krzaq-rpg:language');
        localStorage.removeItem(AUTH_SESSION_STARTED_AT_KEY);
        localStorage.removeItem(TOTAL_PLAYTIME_SECONDS_KEY);
        localStorage.removeItem(TIME_FORMAT_STORAGE_KEY);
        localStorage.removeItem(DATE_FORMAT_STORAGE_KEY);
        localStorage.removeItem(TIME_BEFORE_DATE_STORAGE_KEY);
        localStorage.setItem('krzaq-rpg:language', 'pl');
        localStorage.setItem(TIME_BEFORE_DATE_STORAGE_KEY, 'false');
        localStorage.removeItem(HERO_MARKER_STORAGE_KEY);
        localStorage.removeItem(HERO_MARKER_SCALE_STORAGE_KEY);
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
            imports: [MainLayout],
            providers: [
                provideRouter([
                    { path: 'world-map', component: RouteStub },
                    { path: 'inventory', component: RouteStub },
                    { path: 'options', component: Options },
                ]),
                {
                    provide: ApiClient,
                    useValue: {
                        getAreas: () => of({ areas }),
                        getCharacterDetails: () => characterDetailsSubject,
                        getAreaAvailablePaths,
                        estimateTravel,
                        beginTravel,
                        cancelTravel,
                        getTravelDetails,
                    },
                },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(MainLayout);
        component = fixture.componentInstance;
        await fixture.whenStable();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should apply the saved palette', async () => {
        TestBed.inject(ThemeService).selectPalette('forest');
        const savedFixture = TestBed.createComponent(MainLayout);
        savedFixture.detectChanges();
        await savedFixture.whenStable();

        expect(savedFixture.nativeElement.querySelector('.main-layout').dataset.palette).toBe(
            'forest',
        );
        savedFixture.destroy();
    });

    it('should fall back to the default palette when the saved value is invalid', () => {
        localStorage.setItem(PALETTE_STORAGE_KEY, 'unknown');
        const defaultFixture = TestBed.createComponent(MainLayout);
        defaultFixture.detectChanges();

        expect(defaultFixture.nativeElement.querySelector('.main-layout').dataset.palette).toBe(
            'tavern',
        );
        defaultFixture.destroy();
    });

    it('should highlight the navigation link matching the current page', async () => {
        const router = TestBed.inject(Router);
        const links = fixture.nativeElement.querySelectorAll('.main-layout__nav-link');

        await router.navigateByUrl('/inventory');
        fixture.detectChanges();

        expect(links[1].classList.contains('main-layout__nav-link--active')).toBe(true);
        expect(links[1].getAttribute('aria-current')).toBe('page');
        expect(links[0].classList.contains('main-layout__nav-link--active')).toBe(false);

        await router.navigateByUrl('/options');
        fixture.detectChanges();

        expect(links[1].classList.contains('main-layout__nav-link--active')).toBe(false);
        expect(links[2].classList.contains('main-layout__nav-link--active')).toBe(true);
        expect(links[2].getAttribute('aria-current')).toBe('page');
        expect(links[5].classList.contains('main-layout__nav-link--active')).toBe(true);
    });

    it('shows and switches options sections from the right panel', async () => {
        const router = TestBed.inject(Router);
        const optionsSections = TestBed.inject(OptionsSectionService);
        await router.navigateByUrl('/options');
        fixture.detectChanges();

        const rightPanel = fixture.nativeElement.querySelector('.main-layout__side--right');
        const sectionButtons = rightPanel.querySelectorAll('button.main-layout__nav-link');
        expect(sectionButtons).toHaveLength(3);
        expect(sectionButtons[0].textContent.trim()).toBe(
            component.i18n.text.heroMarkerSectionLabel,
        );
        expect(sectionButtons[1].textContent.trim()).toBe(
            component.i18n.text.travelMarkersSectionLabel,
        );
        expect(sectionButtons[2].textContent.trim()).toBe(
            component.i18n.text.systemSettingsSectionLabel,
        );
        expect(sectionButtons[0].classList.contains('main-layout__control')).toBe(true);
        expect(sectionButtons[0].classList.contains('main-layout__nav-link--active')).toBe(true);
        expect(sectionButtons[0].getAttribute('aria-pressed')).toBe('true');
        expect(sectionButtons[1].getAttribute('aria-pressed')).toBe('false');
        expect(sectionButtons[2].getAttribute('aria-pressed')).toBe('false');
        expect(fixture.nativeElement.querySelector('.hero-marker-picker')).not.toBeNull();
        expect(fixture.nativeElement.querySelector('[data-travel-marker-row="start"]')).toBeNull();
        expect(fixture.nativeElement.querySelector('.palette-picker')).toBeNull();

        sectionButtons[1].click();
        fixture.detectChanges();
        expect(optionsSections.selectedSection()).toBe('travel-markers');
        expect(sectionButtons[1].classList.contains('main-layout__nav-link--active')).toBe(true);
        expect(sectionButtons[0].getAttribute('aria-pressed')).toBe('false');
        expect(sectionButtons[1].getAttribute('aria-pressed')).toBe('true');
        expect(
            fixture.nativeElement.querySelector('[data-travel-marker-row="start"]'),
        ).not.toBeNull();
        expect(fixture.nativeElement.querySelector('.hero-marker-picker')).toBeNull();

        sectionButtons[2].click();
        fixture.detectChanges();
        expect(optionsSections.selectedSection()).toBe('system');
        expect(sectionButtons[2].classList.contains('main-layout__nav-link--active')).toBe(true);
        expect(fixture.nativeElement.querySelector('.palette-picker')).not.toBeNull();
        expect(fixture.nativeElement.querySelector('.hero-marker-picker')).toBeNull();
        expect(fixture.nativeElement.querySelector('[data-travel-marker-row="start"]')).toBeNull();

        await router.navigateByUrl('/inventory');
        fixture.detectChanges();
        fixture.nativeElement
            .querySelector('.main-layout__side:not(.main-layout__side--right) a[href="/options"]')
            .click();
        await fixture.whenStable();
        fixture.detectChanges();

        expect(optionsSections.selectedSection()).toBe('hero-marker');
        expect(
            fixture.nativeElement
                .querySelector('.main-layout__side--right .main-layout__nav-link')
                .getAttribute('aria-pressed'),
        ).toBe('true');
        expect(fixture.nativeElement.querySelector('.hero-marker-picker')).not.toBeNull();
        expect(fixture.nativeElement.querySelector('.palette-picker')).toBeNull();
    });

    it('should show the travel panel only on the world map and use the shared area action', async () => {
        const router = TestBed.inject(Router);
        await router.navigateByUrl('/inventory');
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('.main-layout__side--right')).toBeNull();
        const leftPanel = fixture.nativeElement.querySelector(
            '.main-layout__side:not(.main-layout__side--right)',
        );
        expect(leftPanel.querySelectorAll('.main-layout__nav-link')).toHaveLength(3);
        expect(leftPanel.classList.contains('main-layout__side--right')).toBe(false);

        await router.navigateByUrl('/options');
        fixture.detectChanges();
        expect(
            fixture.nativeElement
                .querySelector('.main-layout__side--right')
                .querySelectorAll('button.main-layout__nav-link'),
        ).toHaveLength(3);
        expect(leftPanel.querySelectorAll('.main-layout__nav-link')).toHaveLength(3);

        await router.navigateByUrl('/world-map');
        fixture.detectChanges();
        const rightPanel = fixture.nativeElement.querySelector('.main-layout__side--right');
        expect(leftPanel.querySelectorAll('.main-layout__nav-link')).toHaveLength(3);
        let destinations = rightPanel.querySelectorAll('.main-layout__travel-button');
        const selectArea = vi.spyOn(TestBed.inject(WorldMapDataService), 'selectArea');

        expect(rightPanel.querySelectorAll('.main-layout__nav-link')).toHaveLength(0);
        expect(
            (rightPanel.querySelector('.main-layout__begin-travel') as HTMLButtonElement).disabled,
        ).toBe(true);
        expect(rightPanel.querySelector('#current-area-heading').textContent.trim()).toBe(
            'Obecny obszar',
        );
        expect(rightPanel.querySelector('.main-layout__area-name').textContent.trim()).toBe(
            'Faramh',
        );
        expect(
            Array.from(destinations, (button: Element) =>
                button.querySelector('.main-layout__travel-name')?.textContent?.trim(),
            ),
        ).toEqual(['Faramh Canals', 'Faramh Grassland']);
        expect(getAreaAvailablePaths).toHaveBeenCalledWith(12);
        expect(estimateTravel).toHaveBeenCalledWith(1, [411]);
        expect(estimateTravel).toHaveBeenCalledWith(1, [511]);
        expect(destinations[0].querySelector('.main-layout__travel-time').textContent.trim()).toBe(
            '+ 12m 03s',
        );

        destinations[0].dispatchEvent(new MouseEvent('click', { bubbles: true }));
        fixture.detectChanges();
        expect(selectArea).toHaveBeenCalledWith(
            expect.objectContaining({ id: 13, name: 'Faramh Canals' }),
        );
        expect(getAreaAvailablePaths).toHaveBeenLastCalledWith(13);
        expect(
            Array.from(
                rightPanel.querySelectorAll('.main-layout__selected-name'),
                (name: Element) => name.textContent?.trim(),
            ),
        ).toEqual(['Faramh Canals']);
        expect(
            rightPanel
                .querySelector('.main-layout__selected .main-layout__travel-time')
                .textContent.trim(),
        ).toBe('+ 12m 03s');
        expect(
            rightPanel.querySelectorAll('.main-layout__selected .main-layout__travel-button'),
        ).toHaveLength(0);

        destinations = rightPanel.querySelectorAll('.main-layout__travel-button');
        expect(
            Array.from(destinations, (button: Element) =>
                button.querySelector('.main-layout__travel-name')?.textContent?.trim(),
            ),
        ).toEqual(['Faramh Grassland']);
        expect(destinations[0].querySelector('.main-layout__travel-time').textContent.trim()).toBe(
            '+ 12m 03s',
        );
        destinations[0].dispatchEvent(new MouseEvent('click', { bubbles: true }));
        fixture.detectChanges();
        expect(
            Array.from(
                rightPanel.querySelectorAll('.main-layout__selected-name'),
                (name: Element) => name.textContent?.trim(),
            ),
        ).toEqual(['Faramh Canals', 'Faramh Grassland']);
        expect(
            Array.from(
                rightPanel.querySelectorAll('.main-layout__selected .main-layout__travel-time'),
                (time: Element) => time.textContent?.trim(),
            ),
        ).toEqual(['+ 12m 03s', '+ 12m 03s']);
        const beginTravelButton = rightPanel.querySelector(
            '.main-layout__begin-travel',
        ) as HTMLButtonElement;
        expect(beginTravelButton.textContent).toContain('Wyrusz w drogę');
        expect(rightPanel.querySelector('.main-layout__travel-summary').textContent).toContain(
            'Łączny czas podróży',
        );
        expect(
            rightPanel.querySelector('.main-layout__travel-summary-time').textContent.trim(),
        ).toBe('24m 07s');
        expect(beginTravelButton.querySelector('.main-layout__travel-summary-time')).toBeNull();
        const availablePathCallsBeforeBegin = getAreaAvailablePaths.mock.calls.length;
        beginTravelButton.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        await fixture.whenStable();
        fixture.detectChanges();
        expect(beginTravel).toHaveBeenCalledWith(
            expect.objectContaining({ characterId: 1, pathIds: [411, 511] }),
        );
        expect(getTravelDetails).toHaveBeenCalledWith(501);
        expect(getAreaAvailablePaths).toHaveBeenCalledTimes(availablePathCallsBeforeBegin);
        fixture.detectChanges();
        expect(rightPanel.querySelector('#current-area-heading')).toBeNull();
        expect(rightPanel.querySelector('#available-areas-heading')).toBeNull();
        expect(
            rightPanel.querySelector(
                '.main-layout__begin-travel:not(.main-layout__cancel-travel-trigger)',
            ),
        ).toBeNull();
        expect(rightPanel.querySelector('.main-layout__cancel-travel-trigger')).not.toBeNull();
        const routeScroll = rightPanel.querySelector('.main-layout__route-scroll');
        expect(routeScroll.contains(rightPanel.querySelector('#active-travel-heading'))).toBe(
            false,
        );
        expect(routeScroll.contains(rightPanel.querySelector('.main-layout__travel-start'))).toBe(
            false,
        );
        expect(routeScroll.contains(rightPanel.querySelector('.main-layout__travel-end'))).toBe(
            false,
        );
        expect(routeScroll.children).toHaveLength(1);
        const routeList = routeScroll.firstElementChild;
        expect(routeList.classList.contains('main-layout__route-list')).toBe(true);
        expect(getComputedStyle(routeList).borderLeftStyle).toBe('none');
        expect(routeList.querySelector('.main-layout__route-dot')).toBeNull();
        expect(
            getComputedStyle(rightPanel.querySelector('.main-layout__active-travel')).overflowY,
        ).toBe('visible');
        expect(getComputedStyle(routeScroll).overflow).toBe('auto');
        expect(getComputedStyle(routeScroll).marginLeft).toBe('-4px');
        expect(
            Array.from(
                rightPanel.querySelectorAll('.main-layout__route-stop-name'),
                (area: Element) => area.textContent?.trim(),
            ),
        ).toEqual(['Faramh', 'Faramh Canals', 'Faramh Grassland']);
        const routeStops = Array.from(
            rightPanel.querySelectorAll('.main-layout__route-stop'),
        ) as HTMLLIElement[];
        expect(getComputedStyle(routeStops[0]).gap).toBe('5px');
        expect(
            routeStops.map((stop) => stop.querySelector('img')?.getAttribute('src') ?? null),
        ).toEqual([
            '/assets/icons/ranger.png',
            '/assets/icons/wizzard_staff.png',
            '/assets/icons/simple_cross.png',
        ]);
        expect(routeStops[1].querySelector('.main-layout__route-marker--empty')).toBeNull();
        expect(
            Array.from(
                rightPanel.querySelectorAll('.main-layout__route-stop .main-layout__travel-time'),
                (time: Element) => time.textContent.trim(),
            ),
        ).toEqual(['12m 03s', '12m 03s']);
        const travelStart = rightPanel.querySelector('.main-layout__travel-start');
        expect(travelStart.firstElementChild.textContent.trim()).toBe('Rozpoczęto');
        expect(travelStart.querySelector('time').textContent.trim()).toContain('2026');
        expect(getComputedStyle(travelStart).display).toBe('flex');
        expect(getComputedStyle(travelStart).justifyContent).toBe('space-between');
        const travelEnd = rightPanel.querySelector('.main-layout__travel-end time');
        expect(travelEnd.getAttribute('datetime')).toBe('2026-12-02T10:24:07.200Z');
        expect(
            rightPanel
                .querySelector('.main-layout__route-list')
                .compareDocumentPosition(travelEnd.parentElement) &
                Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy();
        expect(getComputedStyle(travelEnd.parentElement).marginTop).toBe('2px');
        expect(getComputedStyle(travelEnd.parentElement).marginBottom).toBe('8px');
        expect(getComputedStyle(travelEnd.parentElement).justifyContent).toBe('space-between');

        expect(TestBed.inject(TravelStartMarkerService).selectedMarker()).toBe('mozaic_compass');
        const pointMarkers = TestBed.inject(TravelPointMarkerService);
        pointMarkers.selectVisitedMarker('monk');
        pointMarkers.selectRemainingMarker('ranger');
        pointMarkers.setVisitedDisplay('list');
        pointMarkers.setRemainingDisplay('list');
        TestBed.inject(WorldMapDataService).travelRoute.set([
            { area: areas[0], status: 'visited', travelTime: undefined },
            { area: areas[1], status: 'visited', travelTime: '12m 03s' },
            { area: areas[2], status: 'current', travelTime: '12m 03s' },
            {
                area: AreaDto.fromJS({ id: 15, name: 'Final Area' }),
                status: 'upcoming',
                travelTime: '12m 03s',
            },
            {
                area: AreaDto.fromJS({ id: 16, name: 'Destination Area' }),
                status: 'destination',
                travelTime: '12m 03s',
            },
        ]);
        fixture.detectChanges();

        expect(
            Array.from(
                rightPanel.querySelectorAll(
                    '.main-layout__route-marker:not(.main-layout__route-marker--empty)',
                ),
                (marker: Element) => marker.getAttribute('src'),
            ),
        ).toEqual([
            '/assets/icons/mozaic_compass.png',
            '/assets/icons/monk.png',
            '/assets/icons/ranger.png',
            '/assets/icons/ranger.png',
            '/assets/icons/simple_cross.png',
        ]);
        TestBed.inject(TravelStartMarkerService).setDisplay('none');
        fixture.detectChanges();
        expect(
            rightPanel.querySelector('.main-layout__route-stop .main-layout__route-marker--empty'),
        ).not.toBeNull();
    });

    it('loads and can cancel the active travel route', async () => {
        await TestBed.inject(Router).navigateByUrl('/world-map');
        fixture.detectChanges();
        const availablePathCalls = getAreaAvailablePaths.mock.calls.length;
        getTravelDetails.mockReturnValue(
            of(
                GetTravelDetailsQueryResult.fromJS({
                    character: {
                        id: 1,
                        name: 'Krzaq',
                        location: { type: 'Area', id: 12, name: 'Faramh' },
                    },
                    paths: [
                        {
                            id: 411,
                            startAreaId: 12,
                            endAreaId: 13,
                            name: 'Faramh -> Faramh Canals',
                            travelTime: '00:12:03.6000000',
                        },
                    ],
                    startTimestamp: '2026-12-02T10:00:00Z',
                    totalTravelTime: '00:12:03.6000000',
                }),
            ),
        );
        characterDetailsSubject.next(
            GetCharacterDetailsQueryResult.fromJS({
                id: 1,
                name: 'Krzaq',
                currentTravelId: 501,
                location: { type: 'Area', id: 12, name: 'Faramh' },
            }),
        );
        await fixture.whenStable();
        fixture.detectChanges();

        const rightPanel = fixture.nativeElement.querySelector('.main-layout__side--right');
        expect(getTravelDetails).toHaveBeenCalledWith(501);
        expect(getAreaAvailablePaths).toHaveBeenCalledTimes(availablePathCalls);
        expect(rightPanel.querySelector('#current-area-heading')).toBeNull();
        expect(rightPanel.querySelector('#available-areas-heading')).toBeNull();
        expect(rightPanel.querySelectorAll('.main-layout__route-stop')).toHaveLength(2);
        expect(
            Array.from(
                rightPanel.querySelectorAll(
                    '.main-layout__route-marker:not(.main-layout__route-marker--empty)',
                ),
                (marker: Element) => marker.getAttribute('src'),
            ),
        ).toEqual(['/assets/icons/ranger.png', '/assets/icons/simple_cross.png']);
        expect(rightPanel.querySelector('.main-layout__route-dot')).toBeNull();

        TestBed.inject(I18nService).setLanguage('en');
        const formats = TestBed.inject(DateTimeFormatService);
        formats.setTimeFormat('12-hour');
        formats.setDateFormat('mmm d, yyyy');
        fixture.detectChanges();
        expect(rightPanel.querySelector('.main-layout__travel-start time').textContent).toMatch(
            /Dec 2, 2026 \d{2}:\d{2} AM/,
        );
        formats.setTimeBeforeDate(true);
        fixture.detectChanges();
        expect(rightPanel.querySelector('.main-layout__travel-start time').textContent).toMatch(
            /\d{2}:\d{2} AM Dec 2, 2026/,
        );
        formats.setTimeBeforeDate(false);
        expect(fixture.nativeElement.querySelector('.main-layout__clock').textContent).toMatch(
            /\d{2}:\d{2}:\d{2}\s?(AM|PM)/,
        );

        formats.setTimeFormat('24-hour');
        formats.setDateFormat('d mmm yyyy');
        fixture.detectChanges();
        expect(rightPanel.querySelector('.main-layout__travel-start time').textContent).toMatch(
            /2 Dec 2026 \d{2}:\d{2}/,
        );
        expect(fixture.nativeElement.querySelector('.main-layout__clock').textContent).toMatch(
            /^\d{2}:\d{2}:\d{2}$/,
        );

        const cancelButton = rightPanel.querySelector(
            '.main-layout__cancel-travel-trigger',
        ) as HTMLButtonElement;
        const dialog = rightPanel.querySelector('.main-layout__cancel-dialog') as HTMLDialogElement;
        expect(dialog.querySelector('.main-layout__cancel-dialog-header h2')).toBeTruthy();
        expect(dialog.querySelector('.main-layout__cancel-dialog-message p')).toBeTruthy();
        expect(
            Array.from(dialog.querySelectorAll('.main-layout__cancel-dialog-actions button')).map(
                (button) => button.classList.contains('main-layout__cancel-travel-confirm'),
            ),
        ).toEqual([true, false]);
        const showModal = vi.fn(() => dialog.setAttribute('open', ''));
        const close = vi.fn(() => dialog.removeAttribute('open'));
        Object.defineProperty(dialog, 'showModal', { configurable: true, value: showModal });
        Object.defineProperty(dialog, 'close', { configurable: true, value: close });

        cancelButton.click();
        expect(showModal).toHaveBeenCalledOnce();
        expect(dialog.hasAttribute('open')).toBe(true);
        expect(cancelTravel).not.toHaveBeenCalled();

        (dialog.querySelector('.main-layout__cancel-travel-dismiss') as HTMLButtonElement).click();
        expect(close).toHaveBeenCalledOnce();
        expect(cancelTravel).not.toHaveBeenCalled();

        cancelButton.click();
        (dialog.querySelector('.main-layout__cancel-travel-confirm') as HTMLButtonElement).click();
        await fixture.whenStable();
        fixture.detectChanges();

        expect(cancelTravel).toHaveBeenCalledWith(501);
        expect(rightPanel.querySelector('#active-travel-heading')).toBeNull();
        expect(rightPanel.querySelector('#current-area-heading')).toBeTruthy();
        expect(getAreaAvailablePaths).toHaveBeenLastCalledWith(12);
    });

    it('should keep navigation controls in the header and left side panel', () => {
        const controls = fixture.nativeElement.querySelectorAll(
            '.main-layout__top .main-layout__control, .main-layout__side .main-layout__control',
        );

        expect(controls).toHaveLength(6);
        expect(
            fixture.nativeElement.querySelectorAll('.main-layout__side .main-layout__control'),
        ).toHaveLength(3);
    });

    it('should keep theme and language controls out of the footer', () => {
        expect(
            fixture.nativeElement.querySelectorAll(
                '.main-layout__bottom .appearance-dropdown__trigger',
            ),
        ).toHaveLength(0);
        expect(
            fixture.nativeElement.querySelectorAll('.main-layout__bottom .palette-option'),
        ).toHaveLength(0);
    });

    it('should render the copyright, centered clock, and both elapsed timers', () => {
        expect(
            fixture.nativeElement.querySelector('.main-layout__copyright').textContent.trim(),
        ).toBe('© 2026 Krzaq RPG');
        expect(
            fixture.nativeElement.querySelector('.main-layout__clock').textContent.trim(),
        ).toMatch(/^\d{2}:\d{2}:\d{2}$/);
        expect(fixture.nativeElement.querySelector('.main-layout__durations')).toBeTruthy();
        expect(fixture.nativeElement.querySelectorAll('.main-layout__duration time')).toHaveLength(
            2,
        );
    });

    it('should render both playtime measurements and the logout icon on the right', () => {
        const footerActions = fixture.nativeElement.querySelector('.main-layout__footer-actions');

        expect(footerActions.querySelectorAll('.main-layout__duration')).toHaveLength(2);
        expect(
            footerActions.querySelector('.main-layout__duration time').getAttribute('aria-label'),
        ).toBe('Czas od zalogowania');
        expect(fixture.nativeElement.querySelector('.main-layout__clock')).toBeTruthy();
        expect(fixture.nativeElement.querySelector('.main-layout__clock').parentElement).toBe(
            fixture.nativeElement.querySelector('.main-layout__bottom'),
        );
        expect(footerActions.querySelector('.main-layout__logout').getAttribute('aria-label')).toBe(
            'Wyloguj',
        );
        expect(
            footerActions.querySelector('.main-layout__logout').getAttribute('data-tooltip'),
        ).toBe('Wyloguj');
    });

    it('formats travel timestamps with a 24-hour clock', () => {
        TestBed.inject(I18nService).setLanguage('en');
        const formats = TestBed.inject(DateTimeFormatService);
        formats.setDateFormat('d.mm.yyyy');
        formats.setTimeFormat('24-hour');
        formats.setTimeBeforeDate(false);
        const timestamp = new Date(2026, 11, 2, 13, 5);

        expect(component.formatTravelTimestamp(timestamp)).toBe('2.12.2026 13:05');
        expect(component.formatTravelTimestamp(timestamp)).not.toMatch(/\b(?:AM|PM)\b/i);
    });

    it('should translate both playtime labels when language changes', () => {
        TestBed.inject(I18nService).setLanguage('uk');
        fixture.detectChanges();

        const labels = fixture.nativeElement.querySelectorAll('.main-layout__duration span');
        expect(Array.from(labels, (label: Element) => label.textContent?.trim())).toEqual([
            'Час від входу',
            'Загальний час гри',
        ]);
    });

    it('should change and persist the selected theme', async () => {
        TestBed.inject(OptionsSectionService).selectSection('system');
        const router = TestBed.inject(Router);
        await router.navigateByUrl('/options');
        fixture.detectChanges();
        fixture.nativeElement.querySelector('.palette-option--forest').click();
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('.main-layout').dataset.palette).toBe('forest');
        expect(localStorage.getItem(PALETTE_STORAGE_KEY)).toBe('forest');
        expect(
            fixture.nativeElement
                .querySelector('.palette-option--forest')
                .getAttribute('aria-pressed'),
        ).toBe('true');
    });

    it('should translate navigation links and logout when language changes', () => {
        TestBed.inject(I18nService).setLanguage('uk');
        fixture.detectChanges();

        const links = fixture.nativeElement.querySelectorAll('.main-layout__nav-link');
        expect(Array.from(links, (link: Element) => link.textContent?.trim())).toEqual([
            'Мапа світу',
            'Інвентар',
            'Налаштування',
            'Мапа світу',
            'Інвентар',
            'Налаштування',
        ]);
        expect(
            fixture.nativeElement.querySelector('.main-layout__logout').getAttribute('aria-label'),
        ).toBe('Вийти');
    });
});
