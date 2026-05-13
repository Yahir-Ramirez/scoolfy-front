import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

export interface FilterChipOption<T = string | number> {
  value: T;
  label: string;
}

@Component({
  selector: 'app-filter-chip-group',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './filter-chip-group.component.html',
  styleUrls: ['./filter-chip-group.component.css'],
})
export class FilterChipGroupComponent<T = string | number> {
  @Input() label = '';
  @Input() options: FilterChipOption<T>[] = [];
  @Input() selected: T[] = [];
  @Input() textChip = false;
  @Output() selectedChange = new EventEmitter<T[]>();

  isSelected(value: T): boolean {
    return this.selected.includes(value);
  }

  toggle(value: T): void {
    const next = this.isSelected(value)
      ? this.selected.filter((item) => item !== value)
      : [...this.selected, value];
    this.selectedChange.emit(next);
  }
}
