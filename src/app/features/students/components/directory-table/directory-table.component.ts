import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Student } from '../../models/student.model';

@Component({
  selector: 'app-directory-table',
  templateUrl: './directory-table.component.html',
  styleUrls: ['./directory-table.component.css'],
})
export class DirectoryTableComponent {
  @Input() students: Student[] = [];
  @Input() loading = false;
  @Input() sortKey: 'name' | 'nuip' = 'name';
  @Input() sortDir: 'asc' | 'desc' = 'asc';
  @Output() sortChange = new EventEmitter<{ sortKey: 'name' | 'nuip'; sortDir: 'asc' | 'desc' }>();
  @Output() viewStudent = new EventEmitter<Student>();

  skeletonRows = Array.from({ length: 8 }, (_, index) => index);

  toggleSort(sortKey: 'name' | 'nuip'): void {
    const sortDir = this.sortKey === sortKey && this.sortDir === 'asc' ? 'desc' : 'asc';
    this.sortChange.emit({ sortKey, sortDir });
  }
}
