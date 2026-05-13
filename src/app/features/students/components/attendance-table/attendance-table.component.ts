import { Component, EventEmitter, Input, Output } from '@angular/core';
import { AttendanceEntry } from '../../models/attendance-entry.model';

@Component({
  selector: 'app-attendance-table',
  templateUrl: './attendance-table.component.html',
  styleUrls: ['./attendance-table.component.css'],
})
export class AttendanceTableComponent {
  @Input() entries: AttendanceEntry[] = [];
  @Input() loading = false;
  @Input() sortKey: 'time' | 'name' = 'time';
  @Input() sortDir: 'asc' | 'desc' = 'desc';
  @Output() sortChange = new EventEmitter<{ sortKey: 'time' | 'name'; sortDir: 'asc' | 'desc' }>();
  @Output() viewStudent = new EventEmitter<string>();

  skeletonRows = Array.from({ length: 8 }, (_, index) => index);

  toggleSort(sortKey: 'time' | 'name'): void {
    const sortDir = this.sortKey === sortKey && this.sortDir === 'asc' ? 'desc' : 'asc';
    this.sortChange.emit({ sortKey, sortDir });
  }
}
