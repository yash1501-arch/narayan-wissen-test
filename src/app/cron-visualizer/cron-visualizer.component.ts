import { Component, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
    selector: 'app-cron-visualizer',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './cron-visualizer.component.html',
    styleUrls: ['./cron-visualizer.component.css']
})
export class CronVisualizerComponent {
    expression = signal('10 * 14 * * *');
    parsed = signal<ParsedCron | null>(null);
    error = signal<string | null>(null);

    constructor() {
        effect(() => {
            this.parse(this.expression());
        });
    }

    parse(exp: string) {
        if (!exp) {
            this.parsed.set(null);
            this.error.set(null);
            return;
        }

        const parts = exp.trim().split(/\s+/);
        if (parts.length !== 6) {
            this.error.set('Expression must have exactly 6 parts');
            this.parsed.set(null);
            return;
        }

        const [sec, min, hour, dom, mon, dow] = parts;

        // Basic validation
        if (!this.isValid(sec, 0, 59)) return this.setError('Invalid Seconds (0-59)');
        if (!this.isValid(min, 0, 59)) return this.setError('Invalid Minutes (0-59)');
        if (!this.isValid(hour, 0, 23)) return this.setError('Invalid Hours (0-23)');
        if (!this.isValid(dom, 1, 31)) return this.setError('Invalid Day of Month (1-31)');
        if (!this.isValid(mon, 1, 12)) return this.setError('Invalid Month (1-12)');
        if (!this.isValid(dow, 0, 6)) return this.setError('Invalid Day of Week (0-6)');

        this.error.set(null);
        this.parsed.set({
            seconds: { value: sec, active: sec !== '*' },
            minutes: { value: min, active: min !== '*' },
            hours: { value: hour, active: hour !== '*' },
            dayOfMonth: { value: dom, active: dom !== '*' },
            month: { value: mon, active: mon !== '*' },
            dayOfWeek: { value: dow, active: dow !== '*' }
        });
    }

    isValid(part: string, min: number, max: number): boolean {
        if (part === '*') return true;
        if (part.includes('/')) {
            const split = part.split('/');
            if (split.length !== 2) return false;
            return this.isValid(split[0], min, max) && !isNaN(Number(split[1]));
        }
        if (part.includes('-')) {
            const split = part.split('-');
            if (split.length !== 2) return false;
            return this.checkNum(split[0], min, max) && this.checkNum(split[1], min, max);
        }
        if (part.includes(',')) {
            const split = part.split(',');
            return split.every(s => this.checkNum(s, min, max));
        }
        return this.checkNum(part, min, max);
    }

    checkNum(val: string, min: number, max: number): boolean {
        const num = Number(val);
        return !isNaN(num) && num >= min && num <= max;
    }

    setError(msg: string) {
        this.error.set(msg);
        this.parsed.set(null);
    }
}

interface ParsedCron {
    seconds: ParsedField;
    minutes: ParsedField;
    hours: ParsedField;
    dayOfMonth: ParsedField;
    month: ParsedField;
    dayOfWeek: ParsedField;
}

interface ParsedField {
    value: string;
    active: boolean;
}
