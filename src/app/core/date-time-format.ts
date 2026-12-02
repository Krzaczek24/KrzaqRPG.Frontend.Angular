import { Injectable, inject, signal } from '@angular/core';
import { I18nService } from './i18n/i18n.service';

export const TIME_FORMAT_STORAGE_KEY = 'krzaq-rpg:time-format';
export const DATE_FORMAT_STORAGE_KEY = 'krzaq-rpg:date-format';

export const TIME_FORMATS = ['12-hour', '24-hour'] as const;
export type TimeFormat = (typeof TIME_FORMATS)[number];

export const DATE_FORMATS = ['dd/mm/yyyy', 'mmm dd, yyyy', 'dd mmm yyyy'] as const;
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
    return isDateFormat(savedFormat) ? savedFormat : 'dd/mm/yyyy';
}

@Injectable({ providedIn: 'root' })
export class DateTimeFormatService {
    private readonly i18n = inject(I18nService);
    public readonly timeFormat = signal(readTimeFormat());
    public readonly dateFormat = signal(readDateFormat());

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
        const year = String(date.getFullYear());

        switch (this.dateFormat()) {
            case 'dd/mm/yyyy':
                return `${day}/${month}/${year}`;
            case 'mmm dd, yyyy': {
                const monthName = date.toLocaleDateString(this.i18n.language(), {
                    month: 'short',
                });
                return `${monthName} ${day}, ${year}`;
            }
            case 'dd mmm yyyy': {
                const monthName = date.toLocaleDateString(this.i18n.language(), {
                    month: 'short',
                });
                return `${day} ${monthName} ${year}`;
            }
        }
    }

    public formatDateTime(date: Date): string {
        return `${this.formatDate(date)} ${this.formatTime(date)}`;
    }
}
