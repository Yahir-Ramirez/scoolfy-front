import { Component, OnInit } from '@angular/core';
import { finalize } from 'rxjs';
import { FilterChipOption } from 'src/app/shared/components/filter-chip-group/filter-chip-group.component';
import { ToastService } from 'src/app/services/toast.service';
import { AttendanceFilters, ExportRequest } from '../../models/filters.model';
import { PaginatedAttendance } from '../../models/paginated.model';
import { StudentDrawerService } from '../../services/student-drawer.service';
import { StudentsApiService } from '../../services/students-api.service';
import { StudentsMockService } from '../../services/students-mock.service';

/** Inicio del dia actual en la hora local del equipo. */
function startOfToday(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

@Component({
  selector: 'app-attendance',
  templateUrl: './attendance.component.html',
  styleUrls: ['./attendance.component.css'],
})
export class AttendanceComponent implements OnInit {
  readonly today = startOfToday();
  readonly gradeOptions: FilterChipOption<number>[] = [6, 7, 8, 9, 10, 11].map((value) => ({
    value,
    label: `${value}°`,
  }));
  readonly groupOptions: FilterChipOption<number>[] = [1, 2, 3, 4].map((value) => ({ value, label: String(value) }));
  readonly timingOptions: FilterChipOption<'ontime' | 'late'>[] = [
    { value: 'ontime', label: 'A tiempo' },
    { value: 'late', label: 'Tarde' },
  ];

  filters: AttendanceFilters = {
    date: startOfToday(),
    grades: [],
    groups: [],
    timing: [],
    sortKey: 'time',
    sortDir: 'desc',
    page: 0,
    pageSize: 50,
  };

  result: PaginatedAttendance = { items: [], total: 0, page: 0, pageSize: 50, ontime: 0, late: 0 };
  loading = false;
  exportOpen = false;

  constructor(
    private studentsApiService: StudentsApiService,
    private studentsMockService: StudentsMockService,
    private drawer: StudentDrawerService,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.load();
  }

  get activeFilterCount(): number {
    return this.filters.grades.length + this.filters.groups.length + this.filters.timing.length;
  }

  get noData(): boolean {
    return !this.loading && this.result.total === 0 && this.activeFilterCount === 0;
  }

  get noResults(): boolean {
    return !this.loading && this.result.total === 0 && this.activeFilterCount > 0;
  }

  get dateLabel(): string {
    return this.sameDay(this.filters.date, startOfToday()) ? 'del dia (hoy)' : `del ${this.filters.date.toLocaleDateString('es-CO')}`;
  }

  setDate(date: Date): void {
    this.filters = { ...this.filters, date, page: 0 };
    this.load();
  }

  setGrades(grades: number[]): void {
    this.filters = { ...this.filters, grades, page: 0 };
    this.load();
  }

  setGroups(groups: number[]): void {
    this.filters = { ...this.filters, groups, page: 0 };
    this.load();
  }

  setTiming(timing: ('ontime' | 'late')[]): void {
    this.filters = { ...this.filters, timing, page: 0 };
    this.load();
  }

  setSort(sort: { sortKey: 'time' | 'name'; sortDir: 'asc' | 'desc' }): void {
    this.filters = { ...this.filters, ...sort, page: 0 };
    this.load();
  }

  setPage(page: number): void {
    this.filters = { ...this.filters, page };
    this.load();
  }

  setPageSize(pageSize: number): void {
    this.filters = { ...this.filters, pageSize, page: 0 };
    this.load();
  }

  clearFilters(): void {
    this.filters = { ...this.filters, grades: [], groups: [], timing: [], page: 0 };
    this.load();
  }

  goToday(): void {
    this.setDate(startOfToday());
  }

  openStudent(studentId: string): void {
    this.studentsApiService.getStudent(studentId).subscribe((student) => this.drawer.open(student, 'data'));
  }

  exportAttendance(req: ExportRequest): void {
    // TODO(backend): endpoint de export pendiente.
    this.studentsMockService.exportAttendance({ ...req, filters: this.filters }).subscribe((response) => {
      this.toast.info(response.message);
      this.exportOpen = false;
    });
  }

  private load(): void {
    this.loading = true;
    this.studentsApiService
      .listAttendance(this.filters)
      .pipe(finalize(() => (this.loading = false)))
      .subscribe((result) => (this.result = result));
  }

  private sameDay(a: Date, b: Date): boolean {
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  }
}
