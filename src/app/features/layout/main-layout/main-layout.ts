import { Component, DestroyRef, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { interval } from 'rxjs';
import { AuthSessionService, formatDuration } from '../../../core/auth-session';
import { I18nService } from '../../../core/i18n/i18n.service';
import { ThemeService } from '../../../core/theme';
import { TravelRouteStop, WorldMapDataService } from '../../main/world-map/world-map-data.service';
import { AvailablePathDto } from '../../../core/api/api-client';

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
    public readonly theme = inject(ThemeService);
    public readonly worldMapData = inject(WorldMapDataService);
    private readonly authSession = inject(AuthSessionService);
    public readonly clockTime = signal(this.formatTime(new Date()));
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

    constructor() {
        this.authSession.ensureStartedAt();
        this.worldMapData.load();

        interval(1000)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => {
                const now = new Date();
                this.clockTime.set(this.formatTime(now));
                this.sessionDuration.set(
                    formatDuration(this.authSession.getSessionDurationSeconds(now.getTime())),
                );
                this.totalPlaytime.set(
                    formatDuration(this.authSession.getTotalPlaytimeSeconds(now.getTime())),
                );
            });
    }

    private formatTime(date: Date): string {
        return date.toLocaleTimeString('en-GB', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hourCycle: 'h23',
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

    public formatTravelTimestamp(timestamp: Date): string {
        const date = timestamp.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
        });
        const time = timestamp.toLocaleTimeString('en-GB', {
            hour: '2-digit',
            minute: '2-digit',
            hourCycle: 'h23',
        });
        return `${date} ${time}`;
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

    public routeDotColor(status: TravelRouteStop['status']): string {
        switch (status) {
            case 'current':
                return '#43a047';
            case 'destination':
                return '#e5484d';
            case 'visited':
                return '#858585';
            case 'upcoming':
                return '#f5f5f5';
        }
    }
}
