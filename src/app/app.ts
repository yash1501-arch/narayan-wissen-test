import { Component } from '@angular/core';
import { CronVisualizerComponent } from './cron-visualizer/cron-visualizer.component';
import { RecurrenceGeneratorComponent } from './recurrence-generator/recurrence-generator.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CronVisualizerComponent, RecurrenceGeneratorComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  title = 'wissen-test';
}
