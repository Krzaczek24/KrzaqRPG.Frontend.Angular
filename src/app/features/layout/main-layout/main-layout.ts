import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { interval } from 'rxjs';
import { AuthSessionService, formatDuration } from '../../../core/auth-session';
import { DateTimeFormatService } from '../../../core/date-time-format';
import { HeroMarkerService } from '../../../core/hero-marker';
import { I18nService } from '../../../core/i18n/i18n.service';
import { ThemeService } from '../../../core/theme';
import { TravelEndMarkerService } from '../../../core/travel-end-marker';
import { TravelPointMarkerService } from '../../../core/travel-point-marker';
import { TravelStartMarkerService } from '../../../core/travel-start-marker';
import { TravelRouteStop, WorldMapDataService } from '../../main/world-map/world-map-data.service';
import { AvailablePathDto } from '../../../core/api/api-client';
import { OptionsSectionService } from '../../main/options/options-section.service';

@Component({
    imports: [RouterLink, RouterLinkActive, RouterOutlet],
    selector: 'app-main-layout',
    styleUrl: './main-layout.scss',
    templateUrl: './main-layout.html',
})
export class MainLayout {
    public router = inject(Router);
    private readonly destroyRef = inject(DestroyRef);
    public readonly i18n = inject(I18nService);
    public readonly dateTimeFormats = inject(DateTimeFormatService);
    public readonly theme = inject(ThemeService);
    public readonly heroMarker = inject(HeroMarkerService);
    public readonly travelEndMarker = inject(TravelEndMarkerService);
    public readonly travelPointMarkers = inject(TravelPointMarkerService);
    public readonly travelStartMarker = inject(TravelStartMarkerService);
    public readonly worldMapData = inject(WorldMapDataService);
    public readonly optionsSections = inject(OptionsSectionService);
    private readonly authSession = inject(AuthSessionService);
    private readonly currentTime = signal(new Date());
    public readonly clockTime = computed(() =>
        this.dateTimeFormats.formatTime(this.currentTime(), true),
    );
    public readonly sessionDuration = signal(
        formatDuration(this.authSession.getSessionDurationSeconds()),
    );
    public readonly totalPlaytime = signal(
        formatDuration(this.authSession.getTotalPlaytimeSeconds()),
    );

    public get isWorldMapRoute(): boolean {
        return this.router.isActive('/world-map', {
            paths: 'exact',
            queryParams: 'ignored',
            fragment: 'ignored',
            matrixParams: 'ignored',
        });
    }

    public get isOptionsRoute(): boolean {
        return this.router.isActive('/options', {
            paths: 'exact',
            queryParams: 'ignored',
            fragment: 'ignored',
            matrixParams: 'ignored',
        });
    }

    constructor() {
        this.authSession.ensureStartedAt();
        this.worldMapData.load();

        interval(1000)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => {
                const now = new Date();
                this.currentTime.set(now);
                this.sessionDuration.set(
                    formatDuration(this.authSession.getSessionDurationSeconds(now.getTime())),
                );
                this.totalPlaytime.set(
                    formatDuration(this.authSession.getTotalPlaytimeSeconds(now.getTime())),
                );
            });
    }

    logout() {
        localStorage.removeItem('auth_token');
        this.authSession.finish();
        this.router.navigate(['/']);
    }

    public onTravelDestinationClick(path: AvailablePathDto): void {
        this.worldMapData.selectArea(path.targetArea);
    }

    public openOptions(): void {
        this.optionsSections.reset();
    }

    public formatTravelTimestamp(timestamp: Date): string {
        return this.dateTimeFormats.formatDateTime(timestamp);
    }

    public routeStatusLabel(status: TravelRouteStop['status']): string {
        switch (status) {
            case 'current':
                return this.i18n.text.currentTravelArea;
            case 'destination':
                return this.i18n.text.travelDestinationArea;
            case 'visited':
                return this.i18n.text.visitedTravelArea;
            case 'upcoming':
                return this.i18n.text.upcomingTravelArea;
        }
    }

    public routeMarkerImage(stop: TravelRouteStop, index: number): string | null {
        if (stop.status === 'current') {
            return this.heroMarker.selectedMarkerImage;
        }

        if (stop.status === 'destination') {
            return this.travelEndMarker.displayOnList()
                ? this.travelEndMarker.selectedMarkerImage
                : null;
        }

        if (stop.status === 'visited') {
            if (index === 0) {
                return this.travelStartMarker.displayOnList()
                    ? this.travelStartMarker.selectedMarkerImage
                    : null;
            }

            return this.travelPointMarkers.visitedOnList()
                ? this.travelPointMarkers.visitedMarkerImage
                : null;
        }

        return this.travelPointMarkers.remainingOnList()
            ? this.travelPointMarkers.remainingMarkerImage
            : null;
    }
}
