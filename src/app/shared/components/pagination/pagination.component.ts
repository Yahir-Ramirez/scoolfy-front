import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule, FormsModule, IconComponent],
  templateUrl: './pagination.component.html',
  styleUrls: ['./pagination.component.css'],
})
export class PaginationComponent {
  @Input() page = 0;
  @Input() pageSize = 25;
  @Input() total = 0;
  @Input() sizes: number[] = [10, 25, 50];
  @Input() label = 'registros';
  @Output() pageChange = new EventEmitter<number>();
  @Output() pageSizeChange = new EventEmitter<number>();

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.total / this.pageSize));
  }

  get from(): number {
    return this.total === 0 ? 0 : this.page * this.pageSize + 1;
  }

  get to(): number {
    return Math.min(this.total, (this.page + 1) * this.pageSize);
  }

  setSize(size: number): void {
    this.pageSizeChange.emit(Number(size));
    this.pageChange.emit(0);
  }

  go(page: number): void {
    this.pageChange.emit(Math.min(Math.max(page, 0), this.totalPages - 1));
  }
}
