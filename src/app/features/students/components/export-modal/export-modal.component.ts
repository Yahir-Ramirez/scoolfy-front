import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ExportRequest } from '../../models/filters.model';

@Component({
  selector: 'app-export-modal',
  templateUrl: './export-modal.component.html',
  styleUrls: ['./export-modal.component.css'],
})
export class ExportModalComponent {
  @Input() open = false;
  @Input() activeFilters = 0;
  @Output() close = new EventEmitter<void>();
  @Output() submit = new EventEmitter<ExportRequest>();

  format: ExportRequest['format'] = 'xlsx';
  range: ExportRequest['range'] = 'day';
  from = '';
  to = '';

  closeModal(): void {
    this.close.emit();
  }

  export(): void {
    this.submit.emit({
      format: this.format,
      range: this.range,
      filters: {},
      from: this.from ? this.parseDate(this.from) : undefined,
      to: this.to ? this.parseDate(this.to) : undefined,
    });
  }

  private parseDate(value: string): Date {
    const [year, month, day] = value.split('-').map(Number);
    return new Date(year, month - 1, day);
  }
}
