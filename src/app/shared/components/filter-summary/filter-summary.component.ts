import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-filter-summary',
  standalone: true,
  imports: [CommonModule, IconComponent],
  templateUrl: './filter-summary.component.html',
  styleUrls: ['./filter-summary.component.css'],
})
export class FilterSummaryComponent {
  @Input() count = 0;
  @Output() clear = new EventEmitter<void>();
}
