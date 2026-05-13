import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-stat-row',
  templateUrl: './stat-row.component.html',
  styleUrls: ['./stat-row.component.css'],
})
export class StatRowComponent {
  @Input() total = 0;
  @Input() ontime = 0;
  @Input() late = 0;
  @Input() dateLabel = '';

  pct(value: number): string {
    return `${this.total === 0 ? 0 : Math.round((value / this.total) * 100)}%`;
  }
}
