import { ComponentFixture, TestBed } from '@angular/core/testing';
import { computed, signal } from '@angular/core';
import {
    AreaDto,
    AvailablePathDto,
    GetCharacterDetailsQueryResult,
} from '../../../core/api/api-client';
import {
    HERO_MARKER_BACKDROP_STORAGE_KEY,
    HERO_MARKER_BACKGROUND_TRANSPARENCY_STORAGE_KEY,
    HeroMarkerBackdropService,
} from '../../../core/hero-marker-backdrop';
import {
    HERO_MARKER_SCALE_STORAGE_KEY,
    HERO_MARKER_STORAGE_KEY,
    HeroMarkerService,
} from '../../../core/hero-marker';
import {
    HERO_MARKER_ROUTE_PREVIEW_STORAGE_KEY,
    HeroMarkerRoutePreviewService,
} from '../../../core/hero-marker-route-preview';
import {
    TRAVEL_END_MARKER_DISPLAY_STORAGE_KEY,
    TRAVEL_END_MARKER_STORAGE_KEY,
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
    TRAVEL_START_MARKER_DISPLAY_STORAGE_KEY,
    TRAVEL_START_MARKER_STORAGE_KEY,
    TravelStartMarkerService,
} from '../../../core/travel-start-marker';
import { WorldMap } from './world-map';
import { TravelRouteStop, WorldMapDataService } from './world-map-data.service';

describe('WorldMap', () => {
    let component: WorldMap;
    let fixture: ComponentFixture<WorldMap>;
    const areas = [
        AreaDto.fromJS({ id: 1, name: 'Abandoned Mines', coordinates: { x: 280, y: 140 } }),
        AreaDto.fromJS({ id: 2, name: 'Invalid position', coordinates: { x: 2001, y: 20 } }),
        AreaDto.fromJS({ id: 3, name: 'Reachable place', coordinates: { x: 500, y: 600 } }),
    ];
    const mapAreas = signal(areas);
    const character = signal(
        GetCharacterDetailsQueryResult.fromJS({
            id: 1,
            name: 'Krzaq',
            location: { type: 'Area', id: 1, name: 'Abandoned Mines' },
        }),
    );
    const currentArea = computed(
        () => areas.find((area) => area.id === character()?.location?.id) ?? null,
    );
    const paths = [
        AvailablePathDto.fromJS({
            id: 12,
            name: 'Abandoned Mines -> Reachable place',
            targetArea: { id: 3, name: 'Reachable place' },
        }),
    ];
    const selectedPaths = signal<AreaDto[]>([]);
    const travelRoute = signal<TravelRouteStop[]>([]);
    const availablePaths = signal(paths);
    const availableDestinations = computed(() => {
        const selectedAreas = selectedPaths();
        const previousAreaId =
            selectedAreas.length > 1
                ? selectedAreas.at(-2)?.id
                : selectedAreas.length === 1
                  ? currentArea()?.id
                  : undefined;
        const currentAreaId = selectedAreas.at(-1)?.id ?? currentArea()?.id;
        return availablePaths().filter(
            (path) => path.targetArea.id !== currentAreaId && path.targetArea.id !== previousAreaId,
        );
    });

    beforeEach(async () => {
        character.set(
            GetCharacterDetailsQueryResult.fromJS({
                id: 1,
                name: 'Krzaq',
                location: { type: 'Area', id: 1, name: 'Abandoned Mines' },
            }),
        );
        mapAreas.set(areas);
        selectedPaths.set([]);
        travelRoute.set([]);
        availablePaths.set(paths);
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
            imports: [WorldMap],
            providers: [
                {
                    provide: WorldMapDataService,
                    useValue: {
                        areas: mapAreas,
                        character,
                        currentArea,
                        availablePaths,
                        availableDestinations,
                        selectedPaths,
                        travelRoute,
                        isAreaReachable: (areaId: number) =>
                            availableDestinations().some((path) => path.targetArea.id === areaId),
                        canSelectArea: (areaId: number) =>
                            availableDestinations().some((path) => path.targetArea.id === areaId),
                        selectArea: vi.fn(),
                    },
                },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(WorldMap);
        component = fixture.componentInstance;
        await fixture.whenStable();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('uses the selected hero icon for the current position marker', () => {
        const heroMarker = TestBed.inject(HeroMarkerService);
        const player = fixture.nativeElement.querySelector(
            '.world-map__player--character',
        ) as HTMLElement;
        const marker = fixture.nativeElement.querySelector(
            '.world-map__player-icon',
        ) as HTMLImageElement;

        expect(marker.getAttribute('src')).toBe('/assets/icons/ranger.png');
        expect(player.style.scale).toBe('1');
        expect(marker.style.scale).toBe('');
        heroMarker.setScale(175);
        fixture.detectChanges();
        expect(player.style.scale).toBe('1.75');
        heroMarker.selectMarker('monk');
        fixture.detectChanges();

        expect(marker.getAttribute('src')).toBe('/assets/icons/monk.png');
    });

    it('applies the selected hero marker outline, background, and transparency', () => {
        const backdrop = TestBed.inject(HeroMarkerBackdropService);
        const marker = fixture.nativeElement.querySelector(
            '.world-map__player--character',
        ) as HTMLElement;

        expect(marker.classList.contains('world-map__player--with-outline')).toBe(false);
        expect(marker.classList.contains('world-map__player--with-background')).toBe(false);

        backdrop.selectMode('outline-background');
        backdrop.setBackgroundTransparency(35);
        fixture.detectChanges();

        expect(marker.classList.contains('world-map__player--with-outline')).toBe(true);
        expect(marker.classList.contains('world-map__player--with-background')).toBe(true);
        expect(marker.style.getPropertyValue('--hero-marker-background-opacity')).toBe('65%');

        backdrop.selectMode('outline');
        fixture.detectChanges();
        expect(marker.classList.contains('world-map__player--with-outline')).toBe(true);
        expect(marker.classList.contains('world-map__player--with-background')).toBe(false);
    });

    it('shows zoom and reset buttons without a percentage indicator', () => {
        expect(fixture.nativeElement.querySelectorAll('.world-map__button')).toHaveLength(4);
        expect(fixture.nativeElement.querySelector('.world-map__zoom')).toBeNull();
        const zoomOut = fixture.nativeElement.querySelector(
            '.world-map__controls .world-map__button',
        );
        expect(zoomOut.getAttribute('data-tooltip')).toBe(component.i18n.text.zoomOut);
        expect(zoomOut.hasAttribute('title')).toBe(false);
    });

    it('shows map coordinates under the cursor after zoom and pan', () => {
        const viewport = fixture.nativeElement.querySelector('.world-map__viewport');
        Object.defineProperty(viewport, 'getBoundingClientRect', {
            value: () => ({
                left: 100,
                top: 50,
                right: 500,
                bottom: 350,
                width: 400,
                height: 300,
            }),
        });
        component.zoom = 2;
        component.offsetX = 20;
        component.offsetY = -10;

        component.onPointerMove({
            clientX: 120,
            clientY: 70,
            currentTarget: viewport,
        } as PointerEvent);
        fixture.detectChanges();

        expect(component.cursorCoordinates()).toEqual({ x: 500, y: 600 });
        expect(
            fixture.nativeElement.querySelector('.world-map__coordinates').textContent,
        ).toContain('500');
        expect(
            fixture.nativeElement.querySelector('.world-map__coordinates').textContent,
        ).toContain('600');

        const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
        viewport.dispatchEvent(
            new MouseEvent('click', {
                bubbles: true,
                clientX: 120,
                clientY: 70,
            }),
        );

        expect(logSpy).toHaveBeenCalledWith('Map coordinates:', { x: 500, y: 600 });
        logSpy.mockRestore();

        component.clearCursorCoordinates();

        expect(component.cursorCoordinates()).toBeNull();
    });

    it('copies the last ten clicked map coordinates and clears them after success', async () => {
        const viewport = fixture.nativeElement.querySelector('.world-map__viewport');
        Object.defineProperty(viewport, 'getBoundingClientRect', {
            value: () => ({
                left: 100,
                top: 50,
                right: 500,
                bottom: 350,
                width: 400,
                height: 300,
            }),
        });
        component.zoom = 2;
        component.offsetX = 20;
        component.offsetY = -10;

        const originalClipboard = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
        const writeText = vi.fn().mockResolvedValue(undefined);
        const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
        Object.defineProperty(navigator, 'clipboard', {
            configurable: true,
            value: { writeText },
        });

        try {
            for (let clientX = 120; clientX < 132; clientX++) {
                viewport.dispatchEvent(
                    new MouseEvent('click', {
                        bubbles: true,
                        clientX,
                        clientY: 70,
                    }),
                );
            }

            expect(component.recentClickedCoordinates()).toHaveLength(10);
            expect(component.recentClickedCoordinates()[0]).toEqual({ x: 505, y: 600 });
            expect(component.recentClickedCoordinates().at(-1)).toEqual({ x: 528, y: 600 });

            await component.copyRecentCoordinates();

            expect(writeText).toHaveBeenCalledWith(
                [
                    '[',
                    '    { x: 505, y: 600 },',
                    '    { x: 508, y: 600 },',
                    '    { x: 510, y: 600 },',
                    '    { x: 513, y: 600 },',
                    '    { x: 515, y: 600 },',
                    '    { x: 518, y: 600 },',
                    '    { x: 520, y: 600 },',
                    '    { x: 523, y: 600 },',
                    '    { x: 525, y: 600 },',
                    '    { x: 528, y: 600 },',
                    ']',
                ].join('\n'),
            );
            expect(component.recentClickedCoordinates()).toEqual([]);
        } finally {
            logSpy.mockRestore();
            if (originalClipboard) {
                Object.defineProperty(navigator, 'clipboard', originalClipboard);
            } else {
                Reflect.deleteProperty(navigator, 'clipboard');
            }
        }
    });

    it('renders only valid API locations at their map coordinates', () => {
        const markers = fixture.nativeElement.querySelectorAll('.world-map__area');
        const abandonedMines = fixture.nativeElement.querySelector(
            '.world-map__area[aria-label="Abandoned Mines"]',
        );

        expect(markers).toHaveLength(2);
        expect(abandonedMines.classList.contains('world-map__area--small')).toBe(true);
        expect(abandonedMines.style.left).toBe('14%');
        expect(abandonedMines.style.top).toBe('7%');
        expect(abandonedMines.getAttribute('data-tooltip')).toBe('Abandoned Mines');
        expect(abandonedMines.hasAttribute('title')).toBe(false);
    });

    it('places tooltips below map areas near the upper edge', () => {
        const marker = fixture.nativeElement.querySelector(
            '.world-map__area[aria-label="Abandoned Mines"]',
        );

        expect(marker.classList.contains('world-map__area--tooltip-below')).toBe(true);
    });

    it('loads character 1 and renders the player marker at their area location', () => {
        const marker = fixture.nativeElement.querySelector('.world-map__player');

        expect(component.worldMapData.character()?.id).toBe(1);
        expect(marker).toBeTruthy();
        expect(marker.classList.contains('world-map__player--destination')).toBe(false);
        expect(fixture.nativeElement.querySelector('.world-map__player--destination')).toBeNull();
        expect(marker.getAttribute('aria-label')).toBe('Krzaq');
        expect(marker.style.left).toBe('14%');
        expect(marker.style.top).toBe('7%');
    });

    it('keeps the start marker fixed and moves the destination marker with each selected area', () => {
        const playerMarker = fixture.nativeElement.querySelector(
            '.world-map__player:not(.world-map__player--destination)',
        );

        expect(fixture.nativeElement.querySelector('.world-map__player--destination')).toBeNull();

        selectedPaths.set([areas[2]]);
        fixture.detectChanges();

        let destinationMarker = fixture.nativeElement.querySelector(
            '.world-map__player--destination',
        );

        expect(playerMarker.style.left).toBe('14%');
        expect(playerMarker.style.top).toBe('7%');
        expect(destinationMarker.style.left).toBe('25%');
        expect(destinationMarker.style.top).toBe('30%');

        selectedPaths.set([
            areas[2],
            AreaDto.fromJS({ id: 999, name: 'Final place', coordinates: { x: 700, y: 900 } }),
        ]);
        fixture.detectChanges();

        destinationMarker = fixture.nativeElement.querySelector('.world-map__player--destination');

        expect(playerMarker.style.left).toBe('14%');
        expect(playerMarker.style.top).toBe('7%');
        expect(destinationMarker.style.left).toBe('35%');
        expect(destinationMarker.style.top).toBe('45%');
        expect(destinationMarker.getAttribute('aria-label')).toBe('Final place');
    });

    it('uses the selected travel end icon for the destination marker', () => {
        TestBed.inject(TravelEndpointMarkerScaleService).setScale(50);
        selectedPaths.set([areas[2]]);
        fixture.detectChanges();

        const travelEndMarker = TestBed.inject(TravelEndMarkerService);
        let destinationIcon = fixture.nativeElement.querySelector(
            '.world-map__player--destination .world-map__player-icon',
        ) as HTMLImageElement;
        expect(destinationIcon.getAttribute('src')).toBe('/assets/icons/simple_cross.png');
        expect(destinationIcon.style.scale).toBe('0.5');

        travelEndMarker.selectMarker('red_banner');
        fixture.detectChanges();

        destinationIcon = fixture.nativeElement.querySelector(
            '.world-map__player--destination .world-map__player-icon',
        ) as HTMLImageElement;
        expect(destinationIcon.getAttribute('src')).toBe('/assets/icons/red_banner.png');
        expect(destinationIcon.style.scale).toBe('0.5');

        travelEndMarker.setDisplay('none');
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('.world-map__player--destination')).toBeNull();
    });

    it('shows visited and remaining markers according to their map display settings', () => {
        const finalArea = AreaDto.fromJS({
            id: 999,
            name: 'Final place',
            coordinates: { x: 700, y: 900 },
        });
        const pointMarkers = TestBed.inject(TravelPointMarkerService);
        const endpointMarkerScale = TestBed.inject(TravelEndpointMarkerScaleService);

        selectedPaths.set([areas[2], finalArea]);
        endpointMarkerScale.setScale(125);
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('.world-map__player--remaining')).toBeNull();
        expect(
            (
                fixture.nativeElement.querySelector(
                    '.world-map__player--destination .world-map__player-icon',
                ) as HTMLImageElement
            ).style.scale,
        ).toBe('1.25');

        pointMarkers.selectRemainingMarker('monk');
        pointMarkers.setRemainingDisplay('map');
        pointMarkers.setScale(150);
        fixture.detectChanges();

        let marker = fixture.nativeElement.querySelector(
            '.world-map__player--remaining .world-map__player-icon',
        ) as HTMLImageElement;
        expect(marker.getAttribute('src')).toBe('/assets/icons/monk.png');
        expect(marker.style.scale).toBe('1.5');
        expect(marker.parentElement?.style.scale).toBe('');
        expect(marker.parentElement?.style.left).toBe('25%');
        expect(marker.parentElement?.style.top).toBe('30%');

        selectedPaths.set([]);
        travelRoute.set([
            { area: areas[0], status: 'visited', travelTime: undefined },
            { area: areas[2], status: 'upcoming', travelTime: '12m 00s' },
            { area: finalArea, status: 'destination', travelTime: '12m 00s' },
        ]);
        fixture.detectChanges();

        const visitedMarker = fixture.nativeElement.querySelector(
            '.world-map__player--visited .world-map__player-icon',
        ) as HTMLImageElement;
        marker = fixture.nativeElement.querySelector(
            '.world-map__player--remaining .world-map__player-icon',
        ) as HTMLImageElement;
        expect(visitedMarker.getAttribute('src')).toBe('/assets/icons/signpost.png');
        expect(visitedMarker.style.scale).toBe('1.25');
        expect(marker.getAttribute('src')).toBe('/assets/icons/monk.png');
        expect(marker.parentElement?.style.left).toBe('25%');
        expect(marker.parentElement?.style.top).toBe('30%');

        pointMarkers.setVisitedDisplay('list');
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('.world-map__player--visited')).not.toBeNull();
        TestBed.inject(TravelStartMarkerService).setDisplay('none');
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('.world-map__player--visited')).toBeNull();
        expect(fixture.nativeElement.querySelector('.world-map__player--remaining')).not.toBeNull();

        pointMarkers.setRemainingDisplay('list');
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('.world-map__player--remaining')).toBeNull();
    });

    it('draws the selected route from the current area', () => {
        selectedPaths.set([
            areas[2],
            AreaDto.fromJS({ id: 999, name: 'Final place', coordinates: { x: 700, y: 900 } }),
        ]);
        fixture.detectChanges();

        expect(component.routePath?.d).toMatch(/^M 14,7 L /);
        expect(component.routePath?.d).toContain(' Q 25,30 ');
        expect(component.routePath?.d).toMatch(/L 35,45$/);
        const route = fixture.nativeElement.querySelector('.world-map__route-outline');
        const outlines = fixture.nativeElement.querySelectorAll('.world-map__route-outline');
        const line = fixture.nativeElement.querySelector('.world-map__route-line');
        expect(outlines).toHaveLength(1);
        expect(outlines[0].getAttribute('d')).toBe(route.getAttribute('d'));
        expect(line.getAttribute('d')).toBe(route.getAttribute('d'));
        const gradients = fixture.nativeElement.querySelectorAll(
            'linearGradient#world-map-route-gradient',
        );
        expect(gradients).toHaveLength(1);
        const stops = gradients[0].querySelectorAll('stop');
        expect(stops[0].getAttribute('stop-color')).toBe('#765033');
        expect(stops[1].getAttribute('stop-color')).toBe('#dfb783');
    });

    it('draws the active travel route without making it editable', () => {
        const destination = AreaDto.fromJS({
            id: 999,
            name: 'Final place',
            coordinates: { x: 700, y: 900 },
        });
        travelRoute.set([
            { area: areas[0], status: 'current', travelTime: undefined },
            { area: areas[2], status: 'upcoming', travelTime: '12m 00s' },
            { area: destination, status: 'destination', travelTime: '12m 00s' },
        ]);
        fixture.detectChanges();

        const destinationMarker = fixture.nativeElement.querySelector(
            '.world-map__player--destination',
        );

        const route = fixture.nativeElement.querySelector('.world-map__route-outline');
        expect(route.getAttribute('d')).toMatch(/^M 14,7 L /);
        expect(route.getAttribute('d')).toMatch(/L 35,45$/);
        expect(destinationMarker.style.left).toBe('35%');
        expect(destinationMarker.style.top).toBe('45%');
        expect(selectedPaths()).toEqual([]);
    });

    it('uses configured map waypoints between connected areas', () => {
        selectedPaths.set([
            AreaDto.fromJS({
                id: 30,
                name: 'Ignaroth',
                coordinates: { x: 125, y: 370 },
            }),
        ]);

        expect(component.routePath?.d).toContain(' Q ');
    });

    it('highlights areas that are available through a travel path', () => {
        const reachableMarker = fixture.nativeElement.querySelector(
            '.world-map__area[aria-label="Reachable place"]',
        );

        expect(reachableMarker.classList.contains('world-map__area--available')).toBe(true);
    });

    it('draws a path from the current area to each available destination', () => {
        const path = fixture.nativeElement.querySelector(
            '.world-map__available-path',
        ) as SVGPathElement;

        expect(path.getAttribute('d')).toMatch(/^M 14,7/);
        expect(path.getAttribute('d')).toMatch(/25,30$/);
        const outline = fixture.nativeElement.querySelector(
            '.world-map__available-path-outline',
        ) as SVGPathElement;
        expect(outline.getAttribute('d')).toBe(path.getAttribute('d'));
    });

    it('shows the moving dot only while hovering its destination', () => {
        const reachableMarker = fixture.nativeElement.querySelector(
            '.world-map__area[aria-label="Reachable place"]',
        ) as HTMLButtonElement;
        const currentMarker = fixture.nativeElement.querySelector(
            '.world-map__area[aria-label="Abandoned Mines"]',
        ) as HTMLButtonElement;

        currentMarker.dispatchEvent(new MouseEvent('mouseenter'));
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('.world-map__available-path-pulse')).toBeNull();
        expect(
            fixture.nativeElement
                .querySelector('.world-map__available-path-group')
                .classList.contains('world-map__available-path-group--dimmed'),
        ).toBe(false);

        reachableMarker.dispatchEvent(new MouseEvent('mouseenter'));
        fixture.detectChanges();
        const pulse = fixture.nativeElement.querySelector(
            '.world-map__available-path-pulse',
        ) as SVGPathElement;
        const pulseOutline = fixture.nativeElement.querySelector(
            '.world-map__available-path-pulse-outline',
        ) as SVGPathElement;
        expect(pulse).not.toBeNull();
        expect(pulseOutline).not.toBeNull();
        expect(pulseOutline.getAttribute('d')).toBe(pulse.getAttribute('d'));

        reachableMarker.dispatchEvent(new MouseEvent('mouseleave'));
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('.world-map__available-path-pulse')).toBeNull();
        expect(
            fixture.nativeElement.querySelector('.world-map__available-path-pulse-outline'),
        ).toBeNull();
    });

    it('moves the hero preview along the selected route until a new area is hovered', () => {
        const nextArea = AreaDto.fromJS({
            id: 4,
            name: 'Another reachable place',
            coordinates: { x: 700, y: 800 },
        });
        mapAreas.set([...areas, nextArea]);
        availablePaths.set([
            ...paths,
            AvailablePathDto.fromJS({
                id: 13,
                name: 'Reachable place -> Another reachable place',
                targetArea: { id: 4, name: 'Another reachable place' },
            }),
        ]);
        selectedPaths.set([areas[2]]);
        const routePreview = TestBed.inject(HeroMarkerRoutePreviewService);
        TestBed.inject(HeroMarkerService).setScale(150);
        routePreview.setEnabled(true);
        fixture.detectChanges();

        const selectedRouteMarker = fixture.nativeElement.querySelector(
            '.world-map__selected-route-marker-preview',
        ) as SVGImageElement;
        const selectedRoute = component.selectedRoutePreview;
        expect(selectedRouteMarker).not.toBeNull();
        expect(Number(selectedRouteMarker.getAttribute('width'))).toBeCloseTo(3.6);
        expect(Number(selectedRouteMarker.getAttribute('x'))).toBeCloseTo(-1.8);
        expect(selectedRouteMarker.querySelector('animateMotion')?.getAttribute('path')).toBe(
            component.routePath?.d,
        );
        expect(selectedRouteMarker.querySelector('animateMotion')?.getAttribute('dur')).toBe(
            selectedRoute?.duration,
        );
        expect(
            selectedRoute && selectedRoute.length / Number.parseFloat(selectedRoute.duration),
        ).toBeCloseTo(12, 4);
        expect(
            fixture.nativeElement.querySelector('.world-map__available-path-marker-preview'),
        ).toBeNull();

        component.onAreaHover(4, true);
        fixture.detectChanges();

        expect(
            fixture.nativeElement.querySelector('.world-map__selected-route-marker-preview'),
        ).toBeNull();
        const nextSegmentMarker = fixture.nativeElement.querySelector(
            '.world-map__available-path-marker-preview',
        ) as SVGImageElement;
        const nextSegment = component.availableTravelPaths.find(
            ({ targetAreaId }) => targetAreaId === 4,
        );
        expect(nextSegmentMarker).not.toBeNull();
        expect(Number(nextSegmentMarker.getAttribute('width'))).toBeCloseTo(3.6);
        expect(Number(nextSegmentMarker.getAttribute('x'))).toBeCloseTo(-1.8);
        expect(nextSegmentMarker.querySelector('animateMotion')?.getAttribute('path')).toBe(
            nextSegment?.d,
        );
        expect(nextSegmentMarker.querySelector('animateMotion')?.getAttribute('dur')).toBe(
            nextSegment?.duration,
        );
        expect(
            nextSegment && nextSegment.length / Number.parseFloat(nextSegment.duration),
        ).toBeCloseTo(12, 4);

        routePreview.setEnabled(false);
        fixture.detectChanges();

        const nextSegmentPulse = fixture.nativeElement.querySelector(
            '.world-map__available-path-pulse',
        ) as SVGPathElement;
        expect(nextSegmentPulse.style.animationDuration).toBe(nextSegment?.duration);

        component.onAreaHover(4, false);
        fixture.detectChanges();

        const selectedRoutePulse = fixture.nativeElement.querySelector(
            '.world-map__available-path-pulse',
        ) as SVGPathElement;
        expect(selectedRoutePulse.getAttribute('d')).toBe(component.routePath?.d);
        expect(selectedRoutePulse.style.animationDuration).toBe(selectedRoute?.duration);
    });

    it('uses the selected hero icon instead of the moving dot when path preview is enabled', () => {
        const reachableMarker = fixture.nativeElement.querySelector(
            '.world-map__area[aria-label="Reachable place"]',
        ) as HTMLButtonElement;
        const routePreview = TestBed.inject(HeroMarkerRoutePreviewService);
        const heroMarker = TestBed.inject(HeroMarkerService);

        reachableMarker.dispatchEvent(new MouseEvent('mouseenter'));
        fixture.detectChanges();

        routePreview.setEnabled(true);
        heroMarker.selectMarker('monk');
        fixture.detectChanges();

        const preview = fixture.nativeElement.querySelector(
            '.world-map__available-path-marker-preview',
        ) as SVGImageElement;
        expect(preview.getAttribute('href')).toBe('/assets/icons/monk.png');
        const motion = preview.querySelector('animateMotion');
        expect(motion).not.toBeNull();
        expect(motion?.getAttribute('path')).toBeTruthy();
        expect(fixture.nativeElement.querySelector('.world-map__available-path-pulse')).toBeNull();

        routePreview.setEnabled(false);
        fixture.detectChanges();

        expect(
            fixture.nativeElement.querySelector('.world-map__available-path-marker-preview'),
        ).toBeNull();
        expect(
            fixture.nativeElement.querySelector('.world-map__available-path-pulse'),
        ).not.toBeNull();
    });

    it('emphasizes the hovered destination path and dims the other available paths', () => {
        mapAreas.set([
            ...areas,
            AreaDto.fromJS({
                id: 4,
                name: 'Another reachable place',
                coordinates: { x: 700, y: 800 },
            }),
        ]);
        availablePaths.set([
            ...paths,
            AvailablePathDto.fromJS({
                id: 14,
                name: 'Abandoned Mines -> Another reachable place',
                targetArea: { id: 4, name: 'Another reachable place' },
            }),
        ]);
        fixture.detectChanges();

        const hoveredPath = fixture.nativeElement.querySelector(
            '.world-map__available-path-group[data-target-area-id="3"]',
        );
        const otherPath = fixture.nativeElement.querySelector(
            '.world-map__available-path-group[data-target-area-id="4"]',
        );
        const reachableMarker = fixture.nativeElement.querySelector(
            '.world-map__area[aria-label="Reachable place"]',
        ) as HTMLButtonElement;

        reachableMarker.dispatchEvent(new MouseEvent('mouseenter'));
        fixture.detectChanges();

        expect(hoveredPath.classList.contains('world-map__available-path-group--active')).toBe(
            true,
        );
        expect(otherPath.classList.contains('world-map__available-path-group--dimmed')).toBe(true);
    });

    it('smooths available paths using configured route waypoints', () => {
        const destination = AreaDto.fromJS({
            id: 30,
            name: 'Ignaroth',
            coordinates: { x: 125, y: 370 },
        });
        mapAreas.set([...areas, destination]);
        availablePaths.set([
            AvailablePathDto.fromJS({
                id: 13,
                name: 'Abandoned Mines -> Ignaroth',
                targetArea: { id: 30, name: 'Ignaroth' },
            }),
        ]);
        fixture.detectChanges();

        const path = fixture.nativeElement.querySelector(
            '.world-map__available-path',
        ) as SVGPathElement;
        expect(path.getAttribute('d')).toContain(' Q ');
    });

    it('does not highlight the current or already selected areas', () => {
        selectedPaths.set([areas[2]]);
        fixture.detectChanges();

        const currentMarker = fixture.nativeElement.querySelector(
            '.world-map__area[aria-label="Abandoned Mines"]',
        );
        const selectedMarker = fixture.nativeElement.querySelector(
            '.world-map__area[aria-label="Reachable place"]',
        );

        expect(currentMarker.classList.contains('world-map__area--available')).toBe(false);
        expect(selectedMarker.classList.contains('world-map__area--available')).toBe(false);
        expect(availableDestinations()).toHaveLength(0);
    });

    it('sizes marker hit areas according to their area type', () => {
        expect(
            component.getAreaMarkerClass(AreaDto.fromJS({ id: 3, name: 'Capital', type: 'CITY' })),
        ).toBe('world-map__area--extra-large');
        expect(
            component.getAreaMarkerClass(AreaDto.fromJS({ id: 4, name: 'Town', type: 'TOWN' })),
        ).toBe('world-map__area--medium');
        expect(
            component.getAreaMarkerClass(AreaDto.fromJS({ id: 5, name: 'Tavern', type: 'TAVERN' })),
        ).toBe('world-map__area--medium');
        expect(
            component.getAreaMarkerClass(
                AreaDto.fromJS({ id: 6, name: 'Village', type: 'VILLAGE' }),
            ),
        ).toBe('world-map__area--medium');
        expect(
            component.getAreaMarkerClass(
                AreaDto.fromJS({ id: 7, name: 'Encampment', type: 'ENCAMPMENT' }),
            ),
        ).toBe('world-map__area--medium');
        expect(
            component.getAreaMarkerClass(AreaDto.fromJS({ id: 8, name: 'Ruins', type: 'RUINS' })),
        ).toBe('world-map__area--medium');
        expect(
            component.getAreaMarkerClass(AreaDto.fromJS({ id: 9, name: 'Mines', type: 'MINES' })),
        ).toBe('world-map__area--medium');
        expect(
            component.getAreaMarkerClass(AreaDto.fromJS({ id: 10, name: 'Cave', type: 'CAVE' })),
        ).toBe('world-map__area--small');
    });

    it('passes a clicked area to the action handler', () => {
        const handleAreaClick = vi.spyOn(component, 'onAreaClick');
        const selectArea = vi.spyOn(component.worldMapData, 'selectArea');

        fixture.nativeElement
            .querySelector('.world-map__area[aria-label="Abandoned Mines"]')
            .click();

        expect(handleAreaClick).toHaveBeenCalledWith(areas[0], expect.any(MouseEvent));
        expect(selectArea).toHaveBeenCalledWith(areas[0]);
    });

    it('zooms in and out within the supported range', () => {
        for (let step = 0; step < 10; step++) {
            component.zoomIn();
        }
        expect(component.zoom).toBe(3);

        for (let step = 0; step < 12; step++) {
            component.zoomOut();
        }
        expect(component.zoom).toBe(0.75);
    });

    it('allows zooming out to 75% and resets to the default view', () => {
        for (let step = 0; step < 10; step++) {
            component.zoomOut();
        }

        expect(component.zoom).toBe(0.75);

        component.resetView();

        expect(component.zoom).toBe(1);
    });

    it('resets the zoom and pan offsets', () => {
        component.zoomIn();
        component.offsetX = 80;
        component.offsetY = -40;

        component.resetView();

        expect(component.zoom).toBe(1);
        expect(component.offsetX).toBe(0);
        expect(component.offsetY).toBe(0);
    });

    it('allows panning the map at base zoom when it overflows the viewport', () => {
        const viewport = fixture.nativeElement.querySelector('.world-map__viewport');
        Object.defineProperty(viewport, 'getBoundingClientRect', {
            value: () => ({ width: 300, height: 600 }),
        });
        Object.defineProperty(viewport, 'setPointerCapture', { value: () => {} });

        component.startDragging({
            button: 0,
            clientX: 100,
            clientY: 100,
            currentTarget: viewport,
            pointerId: 1,
        } as PointerEvent);
        component.drag({
            clientX: 0,
            clientY: 100,
            currentTarget: viewport,
        } as PointerEvent);

        expect(component.canPan).toBe(true);
        expect(component.offsetX).toBe(-100);
        expect(component.offsetY).toBe(0);
    });

    it('allows dragging to start on an interactive area without selecting it afterward', () => {
        const viewport = fixture.nativeElement.querySelector('.world-map__viewport');
        const area = fixture.nativeElement.querySelector(
            '.world-map__area[aria-label="Abandoned Mines"]',
        ) as HTMLButtonElement;
        const capturePointer = vi.fn();
        const selectArea = vi.spyOn(component.worldMapData, 'selectArea');

        Object.defineProperty(viewport, 'getBoundingClientRect', {
            value: () => ({
                left: 0,
                top: 0,
                right: 300,
                bottom: 600,
                width: 300,
                height: 600,
            }),
        });
        Object.defineProperty(area, 'setPointerCapture', { value: capturePointer });

        const pointerDown = new MouseEvent('pointerdown', {
            bubbles: true,
            button: 0,
            clientX: 100,
            clientY: 100,
        });
        Object.defineProperty(pointerDown, 'pointerId', { value: 1 });
        area.dispatchEvent(pointerDown);

        expect(component.isDragging).toBe(true);
        expect(capturePointer).toHaveBeenCalledWith(1);

        area.dispatchEvent(
            new MouseEvent('pointermove', {
                bubbles: true,
                clientX: 60,
                clientY: 100,
            }),
        );
        fixture.detectChanges();

        expect(component.offsetX).toBe(-40);

        const pointerUp = new MouseEvent('pointerup', {
            bubbles: true,
            button: 0,
            clientX: 60,
            clientY: 100,
        });
        Object.defineProperty(pointerUp, 'pointerId', { value: 1 });
        area.dispatchEvent(pointerUp);

        expect(component.isDragging).toBe(false);
        area.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 0 }));

        expect(selectArea).not.toHaveBeenCalled();
    });
});
