import { Injectable, inject, signal } from '@angular/core';
import { I18nService } from './i18n/i18n.service';

export const TIME_FORMAT_STORAGE_KEY = 'krzaq-rpg:time-format';
export const DATE_FORMAT_STORAGE_KEY = 'krzaq-rpg:date-format';
export const TIME_BEFORE_DATE_STORAGE_KEY = 'krzaq-rpg:time-before-date';

export const TIME_FORMATS = ['12-hour', '24-hour'] as const;
export type TimeFormat = (typeof TIME_FORMATS)[number];

export const DATE_FORMATS = ['mmm d, yyyy', 'd.mm.yyyy', 'd mmm yyyy', 'yyyy-mm-dd'] as const;
export type DateFormat = (typeof DATE_FORMATS)[number];

function isTimeFormat(value: string | null): value is TimeFormat {
    return TIME_FORMATS.some((format) => format === value);
}

function isDateFormat(value: string | null): value is DateFormat {
    return DATE_FORMATS.some((format) => format === value);
}

function readTimeFormat(): TimeFormat {
    const savedFormat = localStorage.getItem(TIME_FORMAT_STORAGE_KEY);
    return isTimeFormat(savedFormat) ? savedFormat : '24-hour';
}

function readDateFormat(): DateFormat {
    const savedFormat = localStorage.getItem(DATE_FORMAT_STORAGE_KEY);
    if (isDateFormat(savedFormat)) {
        return savedFormat;
    }

    const migratedFormat: Partial<Record<string, DateFormat>> = {
        'dd/mm/yyyy': 'd.mm.yyyy',
        'dd.mm.yyyy': 'd.mm.yyyy',
        'mmm dd, yyyy': 'mmm d, yyyy',
        'dd mmm yyyy': 'd mmm yyyy',
    };
    const migrated = savedFormat ? migratedFormat[savedFormat] : undefined;
    if (migrated) {
        localStorage.setItem(DATE_FORMAT_STORAGE_KEY, migrated);
        return migrated;
    }

    return 'd.mm.yyyy';
}

function readTimeBeforeDate(): boolean {
    const savedValue = localStorage.getItem(TIME_BEFORE_DATE_STORAGE_KEY);
    return savedValue === null ? true : savedValue === 'true';
}

@Injectable({ providedIn: 'root' })
export class DateTimeFormatService {
    private readonly i18n = inject(I18nService);
    public readonly timeFormat = signal(readTimeFormat());
    public readonly dateFormat = signal(readDateFormat());
    public readonly timeBeforeDate = signal(readTimeBeforeDate());

    public setTimeFormat(value: string): void {
        if (isTimeFormat(value)) {
            this.timeFormat.set(value);
            localStorage.setItem(TIME_FORMAT_STORAGE_KEY, value);
        }
    }

    public setDateFormat(value: string): void {
        if (isDateFormat(value)) {
            this.dateFormat.set(value);
            localStorage.setItem(DATE_FORMAT_STORAGE_KEY, value);
        }
    }

    public setTimeBeforeDate(value: boolean): void {
        this.timeBeforeDate.set(value);
        localStorage.setItem(TIME_BEFORE_DATE_STORAGE_KEY, String(value));
    }

    public formatTime(date: Date, includeSeconds = false): string {
        const options: Intl.DateTimeFormatOptions = {
            hour: '2-digit',
            minute: '2-digit',
            hourCycle: this.timeFormat() === '12-hour' ? 'h12' : 'h23',
        };
        if (includeSeconds) {
            options.second = '2-digit';
        }

        return date.toLocaleTimeString(this.i18n.language(), options);
    }

    public formatDate(date: Date): string {
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const unpaddedDay = String(date.getDate());
        const year = String(date.getFullYear());

        switch (this.dateFormat()) {
            case 'mmm d, yyyy': {
                const monthName = date.toLocaleDateString(this.i18n.language(), {
                    month: 'short',
                });
                return `${monthName} ${unpaddedDay}, ${year}`;
            }
            case 'd.mm.yyyy':
                return `${unpaddedDay}.${month}.${year}`;
            case 'd mmm yyyy': {
                const monthName = date.toLocaleDateString(this.i18n.language(), {
                    month: 'short',
                });
                return `${unpaddedDay} ${monthName} ${year}`;
            }
            case 'yyyy-mm-dd':
                return `${year}-${month}-${day}`;
        }
    }

    public formatDateTime(date: Date): string {
        const formattedDate = this.formatDate(date);
        const formattedTime = this.formatTime(date);
        return this.timeBeforeDate()
            ? `${formattedTime} ${formattedDate}`
            : `${formattedDate} ${formattedTime}`;
    }
}
