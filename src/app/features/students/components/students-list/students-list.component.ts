import { Component, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { debounceTime } from 'rxjs';
import { RegistryStudentRequest } from 'src/app/features/registry/models/request/RegistryStudentRequest';
import { RegistryApiService } from 'src/app/features/registry/services/registry-api.service';

@Component({
  selector: 'app-students-list',
  templateUrl: './students-list.component.html',
  styleUrls: ['./students-list.component.css'],
})
export class StudentsListComponent implements OnInit {
  displayedColumns: string[] = [
    'firstName',
    'lastName',
    'idStudent',
    'grade',
    'group',
    'email',
  ];

  students: RegistryStudentRequest[] = [];
  loadError: string | null = null;
  page = 0;
  size = 10;
  totalElements = 0;
  totalPages = 0;
  loading = false;

  search = new FormControl('');

  constructor(private registryApi: RegistryApiService) {}

  ngOnInit(): void {
    this.loadStudents();

    this.search.valueChanges.pipe(debounceTime(300)).subscribe((value) => {
      this.page = 0;
      this.loadStudents(0, value ?? '');
    });
  }

  loadStudents(page = this.page, search = this.search.value ?? ''): void {
    this.loading = true;

    this.registryApi.getAll(page, this.size, search).subscribe({
      next: (response) => {
        this.students = response.content;
        this.page = response.page;
        this.totalElements = response.totalElements;
        this.totalPages = response.totalPages;
        this.loading = false;
        this.loadError = null;
      },
      error: (err) => {
        this.loading = false;
        this.loadError = err?.message ?? 'No se pudieron cargar los estudiantes.';
        console.error('Error loading students', err);
      },
    });
  }

  goToPage(p: number): void {
    if (p < 0 || p >= this.totalPages || p === this.page || this.loading) {
      return;
    }

    this.loadStudents(p);
  }

  nextPage(): void {
    this.goToPage(this.page + 1);
  }

  prevPage(): void {
    this.goToPage(this.page - 1);
  }
}
