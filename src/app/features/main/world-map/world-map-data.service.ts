import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { formatDuration } from '../../../core/auth-session';
import {
    ApiClient,
    AreaDto,
    AvailablePathDto,
    BeginTravelCommand,
    GetCharacterDetailsQueryResult,
    GetTravelDetailsQueryResult,
} from '../../../core/api/api-client';

export interface TravelRouteStop {
    area: AreaDto;
    status: 'current' | 'destination' | 'visited' | 'upcoming';
    travelTime: string | null | undefined;
}

@Injectable({ providedIn: 'root' })
export class WorldMapDataService {
    private readonly apiClient = inject(ApiClient);
    private readonly destroyRef = inject(DestroyRef);
    private loadStarted = false;
    private pathsRequestId = 0;
    private travelRouteRequestId = 0;
    private areasLoaded = false;
    private travelRouteStartAreaId: number | undefined;
    private readonly travelTimeEstimates = new Map<number, number | null>();
    private selectedPathDurations: (number | null | undefined)[] = [];

    public readonly areas = signal<AreaDto[]>([]);
    public readonly character = signal<GetCharacterDetailsQueryResult | null>(null);
    public readonly currentTravelId = signal<number | null>(null);
    public readonly travelDetails = signal<GetTravelDetailsQueryResult | null>(null);
    public readonly travelEndTimestamp = computed(() => {
        const travel = this.travelDetails();
        if (!travel || !travel.startTimestamp || Number.isNaN(travel.startTimestamp.getTime())) {
            return null;
        }

        const duration = this.parseTravelTime(travel.totalTravelTime);
        return duration === null
            ? null
            : new Date(travel.startTimestamp.getTime() + duration);
    });
    public readonly travelRoute = signal<TravelRouteStop[]>([]);
    public readonly isLoadingTravel = signal(false);
    public readonly isLoadingTravelRoute = signal(false);
    public readonly isCancellingTravel = signal(false);
    public readonly travelCancellationError = signal(false);
    public readonly travelPlanningError = signal(false);
    public readonly travelRouteUnavailable = signal(false);
    public readonly isTraveling = computed(() => this.currentTravelId() !== null);
    public readonly availablePaths = signal<AvailablePathDto[]>([]);
    public readonly selectedPaths = signal<AreaDto[]>([]);
    public readonly selectedPathIds = signal<number[]>([]);
    public readonly selectedPathTravelTimes = signal<(string | null | undefined)[]>([]);
    public readonly selectedRouteTravelTime = signal<string | null | undefined>(undefined);
    public readonly isBeginningTravel = signal(false);
    public readonly travelStarted = signal(false);
    public readonly travelTimes = signal<Record<number, string | null>>({});
    public readonly currentArea = computed(() => {
        const location = this.character()?.location;
        if (!location || location.type !== 'Area') {
            return null;
        }

        return this.areas().find((area) => area.id === location.id) ?? null;
    });
    public readonly routeCurrentAreaId = computed(
        () => this.selectedPaths().at(-1)?.id ?? this.currentArea()?.id,
    );
    public readonly routePreviousAreaId = computed(() => {
        const selectedAreas = this.selectedPaths();
        if (selectedAreas.length > 1) {
            return selectedAreas.at(-2)?.id;
        }
        return selectedAreas.length === 1 ? this.currentArea()?.id : undefined;
    });
    public readonly availableDestinations = computed(() => {
        const currentAreaId = this.routeCurrentAreaId();
        const previousAreaId = this.routePreviousAreaId();

        return this.availablePaths().filter(
            ({ targetArea }) =>
                targetArea.id !== currentAreaId && targetArea.id !== previousAreaId,
        );
    });
    private estimatesRequestId = 0;

    public load(): void {
        if (this.loadStarted) {
            return;
        }
        this.loadStarted = true;

        this.apiClient
            .getAreas()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: ({ areas }) => {
                    this.areas.set(areas);
                    this.areasLoaded = true;
                    const travel = this.travelDetails();
                    if (travel && this.travelRoute().length === 0) {
                        this.setTravelRoute(travel, this.travelRouteStartAreaId);
                        this.isLoadingTravelRoute.set(false);
                    }
                },
                error: (error: unknown) => console.error('Failed to load map areas.', error),
            });

        this.apiClient
            .getCharacterDetails(1)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (character) => {
                    this.character.set(character);
                    this.travelPlanningError.set(false);
                    if (
                        character.currentTravelId !== undefined &&
                        character.currentTravelId !== null
                    ) {
                        this.currentTravelId.set(character.currentTravelId);
                        this.pathsRequestId++;
                        this.estimatesRequestId++;
                        this.availablePaths.set([]);
                        this.selectedPaths.set([]);
                        this.selectedPathIds.set([]);
                        this.selectedPathTravelTimes.set([]);
                        this.selectedPathDurations = [];
                        this.selectedRouteTravelTime.set(undefined);
                        this.loadTravelDetails(character.currentTravelId);
                        return;
                    }

                    const location = character.location;
                    if (location?.type !== 'Area') {
                        this.availablePaths.set([]);
                        return;
                    }

                    this.loadAvailablePaths(location.id);
                },
                error: (error: unknown) =>
                    console.error('Failed to load character details.', error),
            });
    }

    public isAreaReachable(areaId: number): boolean {
        return this.availableDestinations().some((path) => path.targetArea.id === areaId);
    }

    public selectArea(area: Pick<AreaDto, 'id' | 'name'>): void {
        if (this.isTraveling() || this.isBeginningTravel()) {
            return;
        }

        const selectedAreas = this.selectedPaths();
        if (selectedAreas.at(-1)?.id === area.id) {
            this.removeSelectedPath(selectedAreas.length - 1);
            return;
        }

        if (!this.canSelectArea(area.id)) {
            return;
        }

        const path = this.availablePaths().find(({ targetArea }) => targetArea.id === area.id);
        if (!path) {
            return;
        }

        const selectedArea = this.areas().find(({ id }) => id === area.id) ?? area;
        const pathDuration = this.travelTimeEstimates.get(path.id);
        this.selectedPaths.update((selectedAreas) => [
            ...selectedAreas,
            AreaDto.fromJS(selectedArea),
        ]);
        this.selectedPathIds.update((pathIds) => [...pathIds, path.id]);
        this.selectedPathDurations = [...this.selectedPathDurations, pathDuration];
        this.selectedPathTravelTimes.update((times) => [
            ...times,
            pathDuration === undefined
                ? undefined
                : pathDuration === null
                  ? null
                  : this.formatTravelTime(pathDuration),
        ]);
        this.updateSelectedRouteTravelTime();
        this.travelStarted.set(false);
        this.loadAvailablePaths(area.id);
    }

    public canSelectArea(areaId: number): boolean {
        return (
            !this.isTraveling() &&
            !this.isBeginningTravel() &&
            areaId !== this.routeCurrentAreaId() &&
            areaId !== this.routePreviousAreaId() &&
            this.availableDestinations().some((path) => path.targetArea.id === areaId)
        );
    }

    public removeSelectedPath(index: number): void {
        const selectedAreas = this.selectedPaths();
        if (!Number.isInteger(index) || index < 0 || index >= selectedAreas.length) {
            return;
        }

        this.selectedPaths.set(selectedAreas.slice(0, index));
        this.selectedPathIds.update((pathIds) => pathIds.slice(0, index));
        this.selectedPathDurations = this.selectedPathDurations.slice(0, index);
        this.selectedPathTravelTimes.update((times) => times.slice(0, index));
        this.updateSelectedRouteTravelTime();
        this.travelStarted.set(false);
        const remainingArea = this.selectedPaths().at(-1) ?? this.currentArea();
        if (remainingArea) {
            this.loadAvailablePaths(remainingArea.id);
        } else {
            this.pathsRequestId++;
            this.availablePaths.set([]);
        }
    }

    private loadAvailablePaths(areaId: number): void {
        const requestId = ++this.pathsRequestId;
        this.estimatesRequestId++;
        this.availablePaths.set([]);
        this.travelTimes.set({});
        this.apiClient
            .getAreaAvailablePaths(areaId)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: ({ availablePaths }) => {
                    if (requestId === this.pathsRequestId) {
                        this.availablePaths.set(availablePaths);
                        this.loadTravelEstimates(this.availableDestinations());
                    }
                },
                error: (error: unknown) =>
                    console.error('Failed to load available travel paths.', error),
            });
    }

    public travelTimeFor(areaId: number): string | null | undefined {
        return this.travelTimes()[areaId];
    }

    public selectedPathTravelTimeFor(index: number): string | null | undefined {
        return this.selectedPathTravelTimes()[index];
    }

    public beginTravel(): void {
        const characterId = this.character()?.id;
        const pathIds = this.selectedPathIds();
        const startAreaId = this.currentArea()?.id;
        const plannedAreas = this.selectedPaths();
        const plannedTravelTimes = this.selectedPathTravelTimes();
        if (
            characterId === undefined ||
            pathIds.length === 0 ||
            this.isTraveling() ||
            this.isBeginningTravel() ||
            this.travelStarted()
        ) {
            return;
        }

        this.isBeginningTravel.set(true);
        this.apiClient
            .beginTravel(new BeginTravelCommand({ characterId, pathIds }))
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: ({ id: travelId }) => {
                    this.isBeginningTravel.set(false);
                    this.travelStarted.set(true);
                    this.travelRoute.set([
                        ...(this.currentArea()
                            ? [
                                  {
                                      area: this.currentArea()!,
                                      status: 'current' as const,
                                      travelTime: undefined,
                                  },
                              ]
                            : []),
                        ...plannedAreas.map((area, index) => ({
                            area,
                            status:
                                index === plannedAreas.length - 1
                                    ? ('destination' as const)
                                    : ('upcoming' as const),
                            travelTime: plannedTravelTimes[index],
                        })),
                    ]);
                    this.currentTravelId.set(travelId);
                    this.selectedPaths.set([]);
                    this.selectedPathIds.set([]);
                    this.selectedPathTravelTimes.set([]);
                    this.selectedPathDurations = [];
                    this.selectedRouteTravelTime.set(undefined);
                    this.pathsRequestId++;
                    this.estimatesRequestId++;
                    this.availablePaths.set([]);
                    this.travelTimes.set({});
                    this.loadTravelDetails(travelId, startAreaId, true);
                },
                error: (error: unknown) => {
                    console.error('Failed to begin travel.', error);
                    this.isBeginningTravel.set(false);
                },
            });
    }

    public cancelTravel(): void {
        const character = this.character();
        const travelId = this.currentTravelId();
        if (!character || travelId === null || this.isCancellingTravel()) {
            return;
        }

        this.isCancellingTravel.set(true);
        this.travelCancellationError.set(false);
        this.travelPlanningError.set(false);
        this.apiClient
            .cancelTravel(travelId)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: () => {
                    this.currentTravelId.set(null);
                    this.character.set(
                        GetCharacterDetailsQueryResult.fromJS({
                            ...character.toJSON(),
                            currentTravelId: undefined,
                        }),
                    );
                    this.travelDetails.set(null);
                    this.travelRoute.set([]);
                    this.travelRouteStartAreaId = undefined;
                    this.travelRouteRequestId++;
                    this.isLoadingTravel.set(false);
                    this.isLoadingTravelRoute.set(false);
                    this.travelRouteUnavailable.set(false);
                    this.travelStarted.set(false);
                    this.selectedPaths.set([]);
                    this.selectedPathIds.set([]);
                    this.selectedPathTravelTimes.set([]);
                    this.selectedPathDurations = [];
                    this.selectedRouteTravelTime.set(undefined);
                    this.travelTimes.set({});
                    this.availablePaths.set([]);
                    this.isCancellingTravel.set(false);
                    this.pathsRequestId++;
                    this.estimatesRequestId++;
                    this.apiClient
                        .getCharacterDetails(character.id)
                        .pipe(takeUntilDestroyed(this.destroyRef))
                        .subscribe({
                            next: (updatedCharacter) => {
                                const refreshedCharacter =
                                    GetCharacterDetailsQueryResult.fromJS({
                                        ...updatedCharacter.toJSON(),
                                        currentTravelId: undefined,
                                    });
                                this.character.set(refreshedCharacter);
                                const currentArea = this.currentArea();
                                if (currentArea) {
                                    this.loadAvailablePaths(currentArea.id);
                                } else {
                                    this.travelPlanningError.set(true);
                                }
                            },
                            error: (error: unknown) => {
                                console.error(
                                    'Failed to reload character details after cancelling travel.',
                                    error,
                                );
                                this.travelPlanningError.set(true);
                            },
                        });
                },
                error: (error: unknown) => {
                    console.error(`Failed to cancel travel ${travelId}.`, error);
                    this.isCancellingTravel.set(false);
                    this.travelCancellationError.set(true);
                },
            });
    }

    private loadTravelDetails(
        travelId: number,
        startAreaId?: number,
        preserveRoute = false,
    ): void {
        this.isLoadingTravel.set(true);
        this.isLoadingTravelRoute.set(false);
        this.travelRouteUnavailable.set(false);
        this.travelDetails.set(null);
        if (!preserveRoute) {
            this.travelRoute.set([]);
        }
        this.travelRouteStartAreaId = startAreaId;
        const requestId = ++this.travelRouteRequestId;

        this.apiClient
            .getTravelDetails(travelId)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (travel) => {
                    if (requestId !== this.travelRouteRequestId) {
                        return;
                    }
                    this.travelDetails.set(travel);
                    this.isLoadingTravel.set(false);
                    if (this.areasLoaded) {
                        this.setTravelRoute(travel, this.travelRouteStartAreaId);
                    } else {
                        this.isLoadingTravelRoute.set(true);
                    }
                },
                error: (error: unknown) => {
                    if (requestId !== this.travelRouteRequestId) {
                        return;
                    }
                    console.error(`Failed to load travel details for travel ${travelId}.`, error);
                    this.isLoadingTravel.set(false);
                    this.isLoadingTravelRoute.set(false);
                },
            });
    }

    private setTravelRoute(
        travel: GetTravelDetailsQueryResult,
        startAreaId: number | undefined,
    ): void {
        const endAreaIds = travel.paths.map(({ endAreaId }) => endAreaId);
        const currentLocation = travel.character.location;
        const initialAreaId =
            travel.paths[0]?.startAreaId ??
            startAreaId ??
            (currentLocation?.type === 'Area' && !endAreaIds.includes(currentLocation.id)
                ? currentLocation.id
                : undefined);
        const areaIds =
            initialAreaId === undefined ? endAreaIds : [initialAreaId, ...endAreaIds];
        const firstPathIndex = initialAreaId === undefined ? 0 : 1;
        const route = areaIds.flatMap((areaId, index) => {
            const area = this.areas().find(({ id }) => id === areaId);
            if (!area) {
                return [];
            }
            const path = index < firstPathIndex ? undefined : travel.paths[index - firstPathIndex];
            return [{
                area,
                travelTime: path ? this.formatTravelPathTime(path.travelTime) : undefined,
            }];
        });
        if (route.length !== areaIds.length) {
            console.error('Travel route references an unknown area.');
            if (this.travelRoute().length === 0) {
                this.travelRouteUnavailable.set(true);
            }
            return;
        }
        if (route.length < 2 && this.travelRoute().length > 1) {
            return;
        }

        this.setTravelRouteStatuses(route, travel);
    }

    private setTravelRouteStatuses(
        route: { area: AreaDto; travelTime: string | null | undefined }[],
        travel: GetTravelDetailsQueryResult,
    ): void {
        const location = travel.character.location;
        let currentAreaIndex = 0;
        if (location?.type === 'Area') {
            const matchingIndexes = route.flatMap(({ area }, index) =>
                area.id === location.id ? [index] : [],
            );
            currentAreaIndex = matchingIndexes.at(-1) ?? 0;
        } else if (location?.type === 'Path') {
            const pathIndex = travel.paths.findIndex(({ id }) => id === location.id);
            currentAreaIndex = pathIndex < 0 ? 0 : pathIndex;
        }

        this.travelRoute.set(
            route.map((stop, index) => ({
                ...stop,
                status:
                    index === route.length - 1
                        ? 'destination'
                        : index === currentAreaIndex
                          ? 'current'
                          : index < currentAreaIndex
                            ? 'visited'
                            : 'upcoming',
            })),
        );
    }

    private formatTravelPathTime(value: string): string | null {
        const milliseconds = this.parseTravelTime(value);
        return milliseconds === null ? null : this.formatTravelTime(milliseconds);
    }

    private loadTravelEstimates(paths: AvailablePathDto[]): void {
        const characterId = this.character()?.id;
        if (characterId === undefined) {
            return;
        }

        const requestId = ++this.estimatesRequestId;
        const estimatedTimes = new Map<number, number | null>();

        const updateTravelTimes = (): void => {
            if (requestId !== this.estimatesRequestId) {
                return;
            }

            this.travelTimes.update((times) => {
                const updatedTimes = { ...times };
                for (const [areaId, travelTime] of estimatedTimes) {
                    if (travelTime === null) {
                        updatedTimes[areaId] = null;
                    } else {
                        updatedTimes[areaId] = this.formatTravelTime(travelTime);
                    }
                }
                return updatedTimes;
            });
        };

        for (const path of paths) {
            this.apiClient
                .estimateTravel(characterId, [path.id])
                .pipe(takeUntilDestroyed(this.destroyRef))
                .subscribe({
                    next: ({ totalTravelTime }) => {
                        const duration = this.parseTravelTime(totalTravelTime);
                        this.travelTimeEstimates.set(path.id, duration);
                        this.updateSelectedPathDuration(path.id, duration);
                        if (requestId === this.estimatesRequestId) {
                            estimatedTimes.set(path.targetArea.id, duration);
                            updateTravelTimes();
                        }
                    },
                    error: (error: unknown) => {
                        console.error(
                            `Failed to estimate travel time to area ${path.targetArea.id}.`,
                            error,
                        );
                        this.travelTimeEstimates.set(path.id, null);
                        this.updateSelectedPathDuration(path.id, null);
                        if (requestId === this.estimatesRequestId) {
                            estimatedTimes.set(path.targetArea.id, null);
                            updateTravelTimes();
                        }
                    },
                });
        }
    }

    private updateSelectedPathDuration(pathId: number, duration: number | null): void {
        const index = this.selectedPathIds().indexOf(pathId);
        if (index < 0) {
            return;
        }

        this.selectedPathDurations[index] = duration;
        this.selectedPathTravelTimes.update((times) =>
            times.map((time, pathIndex) =>
                pathIndex !== index
                    ? time
                    : duration === null
                      ? null
                      : this.formatTravelTime(duration),
            ),
        );
        this.updateSelectedRouteTravelTime();
    }

    private updateSelectedRouteTravelTime(): void {
        if (
            this.selectedPathDurations.length === 0 ||
            this.selectedPathDurations.some((duration) => duration === undefined)
        ) {
            this.selectedRouteTravelTime.set(undefined);
            return;
        }

        if (this.selectedPathDurations.some((duration) => duration === null)) {
            this.selectedRouteTravelTime.set(null);
            return;
        }

        const totalTime = this.selectedPathDurations.reduce<number>(
            (total, duration) => total + (duration ?? 0),
            0,
        );
        this.selectedRouteTravelTime.set(this.formatTravelTime(totalTime));
    }

    private parseTravelTime(value: string): number | null {
        const match = /^(?:(\d+)\.)?(\d{1,2}):([0-5]\d):([0-5]\d)(?:\.(\d+))?$/.exec(value);
        if (!match) {
            console.error(`Invalid travel time returned by API: ${value}`);
            return null;
        }

        const [, days = '0', hours, minutes, seconds, fractionalSeconds = ''] = match;
        const milliseconds = Number(`0.${fractionalSeconds}`) * 1000;
        return (
            (Number(days) * 24 * 60 * 60 +
                Number(hours) * 60 * 60 +
                Number(minutes) * 60 +
                Number(seconds)) *
                1000 +
            Math.round(milliseconds)
        );
    }

    private formatTravelTime(milliseconds: number): string {
        return formatDuration(Math.floor(milliseconds / 1000));
    }
}
