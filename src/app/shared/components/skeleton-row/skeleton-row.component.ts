import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-skeleton-row',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './skeleton-row.component.html',
  styleUrls: ['./skeleton-row.component.css'],
})
export class SkeletonRowComponent {
  @Input() cells = 5;
  @Input() avatar = false;
  readonly indexes = Array.from({ length: 8 }, (_, index) => index);

  get visible(): number[] {
    return this.indexes.slice(0, this.cells);
  }
}
