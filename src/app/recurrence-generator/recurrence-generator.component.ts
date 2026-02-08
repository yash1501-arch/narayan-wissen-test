import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
    selector: 'app-recurrence-generator',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './recurrence-generator.component.html',
    styleUrls: ['./recurrence-generator.component.css']
})
export class RecurrenceGeneratorComponent {
    pattern = signal<'daily' | 'weekly' | 'monthly'>('daily');
    time = signal<string>('00:00'); // HH:mm
    dayOfMonth = signal<number>(1);

    // Weekly structure
    weekdays = signal([
        { name: 'Monday', selected: false },
        { name: 'Tuesday', selected: false },
        { name: 'Wednesday', selected: false },
        { name: 'Thursday', selected: false },
        { name: 'Friday', selected: false },
        { name: 'Saturday', selected: false },
        { name: 'Sunday', selected: false }
    ]);

    description = computed(() => {
        const p = this.pattern();
        const t = this.formatTime(this.time());

        if (p === 'daily') {
            return `Runs every day at ${t}`;
        }

        if (p === 'weekly') {
            const selected = this.weekdays().filter(d => d.selected).map(d => d.name);
            if (selected.length === 0) return `Select at least one day`;
            if (selected.length === 7) return `Runs every day at ${t}`;

            let daysStr = '';
            if (selected.length === 1) {
                daysStr = selected[0];
            } else if (selected.length === 2) {
                daysStr = `${selected[0]} and ${selected[1]}`;
            } else {
                daysStr = selected.slice(0, -1).join(', ') + ' and ' + selected[selected.length - 1];
            }

            return `Runs every week on ${daysStr} at ${t}`;
        }

        if (p === 'monthly') {
            const day = this.dayOfMonth();
            if (!day || day < 1 || day > 31) return 'Invalid day of month';
            return `Runs every month on the ${this.ordinal(day)} at ${t}`;
        }

        return '';
    });

    formatTime(timeStr: string): string {
        if (!timeStr) return '00:00 AM';
        const [hours, minutes] = timeStr.split(':');
        let h = parseInt(hours, 10);
        const m = minutes || '00';
        const ampm = h >= 12 ? 'PM' : 'AM';
        h = h % 12;
        h = h ? h : 12; // the hour '0' should be '12'
        return `${h}:${m} ${ampm}`;
    }

    ordinal(n: number) {
        const s = ["th", "st", "nd", "rd"];
        const v = n % 100;
        return n + (s[(v - 20) % 10] || s[v] || s[0]);
    }

    updateDay(index: number, selected: boolean) {
        this.weekdays.update(days => {
            const newDays = [...days];
            newDays[index] = { ...newDays[index], selected };
            return newDays;
        });
    }
}
