import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';
import { FilterChipOption } from 'src/app/shared/components/filter-chip-group/filter-chip-group.component';
import { ToastService } from 'src/app/services/toast.service';
import { AttendanceFilters, ExportRequest } from '../../models/filters.model';
import { PaginatedAttendance } from '../../models/paginated.model';
import { StudentDrawerService } from '../../services/student-drawer.service';
import { StudentsMockService } from '../../services/students-mock.service';

const TODAY = new Date(2026, 4, 13);

@Component({
  selector: 'app-attendance',
  templateUrl: './attendance.component.html',
  styleUrls: ['./attendance.component.css'],
})
export class AttendanceComponent implements OnInit {
  readonly today = TODAY;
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
    date: new Date(TODAY),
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
  highlightedStudentId: string | null = null;

  constructor(
    private studentsService: StudentsMockService,
    private drawer: StudentDrawerService,
    private route: ActivatedRoute,
    private router: Router,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.highlightedStudentId = this.route.snapshot.queryParamMap.get('studentId');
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
    return this.sameDay(this.filters.date, TODAY) ? 'del dia (hoy)' : `del ${this.filters.date.toLocaleDateString('es-CO')}`;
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
    this.setDate(new Date(TODAY));
  }

  openStudent(studentId: string): void {
    this.studentsService.getStudent(studentId).subscribe((student) => this.drawer.open(student, 'data'));
  }

  removeStudentParam(): void {
    this.highlightedStudentId = null;
    this.router.navigate([], { relativeTo: this.route, queryParams: { studentId: null }, queryParamsHandling: 'merge' });
  }

  exportAttendance(req: ExportRequest): void {
    this.studentsService.exportAttendance({ ...req, filters: this.filters }).subscribe((response) => {
      this.toast.info(response.message);
      this.exportOpen = false;
    });
  }

  private load(): void {
    this.loading = true;
    this.studentsService
      .listAttendance(this.filters)
      .pipe(finalize(() => (this.loading = false)))
      .subscribe((result) => (this.result = result));
  }

  private sameDay(a: Date, b: Date): boolean {
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  }
}
