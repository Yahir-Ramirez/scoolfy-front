import { Component, OnInit } from '@angular/core';
import { finalize } from 'rxjs';
import { FilterChipOption } from 'src/app/shared/components/filter-chip-group/filter-chip-group.component';
import { Paginated } from '../../models/paginated.model';
import { Student } from '../../models/student.model';
import { StudentDrawerService } from '../../services/student-drawer.service';
import { StudentsMockService } from '../../services/students-mock.service';
import { DirectoryFilters } from '../../models/filters.model';

@Component({
  selector: 'app-directory',
  templateUrl: './directory.component.html',
  styleUrls: ['./directory.component.css'],
})
export class DirectoryComponent implements OnInit {
  readonly gradeOptions: FilterChipOption<number>[] = [6, 7, 8, 9, 10, 11].map((value) => ({
    value,
    label: `${value}°`,
  }));
  readonly groupOptions: FilterChipOption<number>[] = [1, 2, 3, 4].map((value) => ({ value, label: String(value) }));
  readonly statusOptions: FilterChipOption<'active' | 'inactive'>[] = [
    { value: 'active', label: 'Activo' },
    { value: 'inactive', label: 'Inactivo' },
  ];

  filters: DirectoryFilters = {
    search: '',
    grades: [],
    groups: [],
    status: [],
    sortKey: 'name',
    sortDir: 'asc',
    page: 0,
    pageSize: 25,
  };

  result: Paginated<Student> = { items: [], total: 0, page: 0, pageSize: 25 };
  loading = false;

  constructor(private studentsService: StudentsMockService, private drawer: StudentDrawerService) {}

  ngOnInit(): void {
    this.load();
  }

  get activeFilterCount(): number {
    return this.filters.grades.length + this.filters.groups.length + this.filters.status.length;
  }

  get hasQuery(): boolean {
    return this.filters.search.trim().length > 0;
  }

  get emptyInitial(): boolean {
    return !this.loading && this.result.total === 0 && !this.hasQuery && this.activeFilterCount === 0;
  }

  get emptyFiltered(): boolean {
    return !this.loading && this.result.total === 0 && (this.hasQuery || this.activeFilterCount > 0);
  }

  setSearch(search: string): void {
    this.filters = { ...this.filters, search, page: 0 };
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

  setStatus(status: ('active' | 'inactive')[]): void {
    this.filters = { ...this.filters, status, page: 0 };
    this.load();
  }

  setSort(sort: { sortKey: 'name' | 'nuip'; sortDir: 'asc' | 'desc' }): void {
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
    this.filters = { ...this.filters, grades: [], groups: [], status: [], page: 0 };
    this.load();
  }

  clearAll(): void {
    this.filters = { ...this.filters, search: '', grades: [], groups: [], status: [], page: 0 };
    this.load();
  }

  openStudent(student: Student): void {
    this.studentsService.getStudent(student.id).subscribe((detail) => this.drawer.open(detail, 'data'));
  }

  private load(): void {
    this.loading = true;
    this.studentsService
      .listDirectory(this.filters)
      .pipe(finalize(() => (this.loading = false)))
      .subscribe((result) => (this.result = result));
  }
}
