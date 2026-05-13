import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IconComponent } from '../icon/icon.component';

const DATE_FMT = new Intl.DateTimeFormat('es-CO', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

@Component({
  selector: 'app-date-picker',
  standalone: true,
  imports: [CommonModule, FormsModule, IconComponent],
  templateUrl: './date-picker.component.html',
  styleUrls: ['./date-picker.component.css'],
})
export class DatePickerComponent {
  @Input() value = new Date();
  @Input() max?: Date;
  @Output() valueChange = new EventEmitter<Date>();

  get formatted(): string {
    return DATE_FMT.format(this.value);
  }

  get isoValue(): string {
    return this.toIso(this.value);
  }

  get isoMax(): string | null {
    return this.max ? this.toIso(this.max) : null;
  }

  get isMax(): boolean {
    if (!this.max) {
      return false;
    }
    return this.toIso(this.value) >= this.toIso(this.max);
  }

  move(days: number): void {
    const next = new Date(this.value);
    next.setDate(next.getDate() + days);
    if (this.max && next > this.endOfDay(this.max)) {
      return;
    }
    this.valueChange.emit(next);
  }

  setNative(value: string): void {
    const [year, month, day] = value.split('-').map(Number);
    this.valueChange.emit(new Date(year, month - 1, day));
  }

  private toIso(date: Date): string {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
      date.getDate()
    ).padStart(2, '0')}`;
  }

  private endOfDay(date: Date): Date {
    const copy = new Date(date);
    copy.setHours(23, 59, 59, 999);
    return copy;
  }
}
