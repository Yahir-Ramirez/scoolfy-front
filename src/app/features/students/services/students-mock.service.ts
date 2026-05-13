import { Injectable } from '@angular/core';
import { Observable, delay, of } from 'rxjs';
import { getAllStudents, getAttendanceForDate, getAttendanceHistoryFor, getStudentById, TODAY } from '../data/students-mock.data';
import { AttendanceHistoryEntry } from '../models/attendance-history-entry.model';
import { AttendanceEntry } from '../models/attendance-entry.model';
import { AttendanceFilters, DirectoryFilters, ExportRequest } from '../models/filters.model';
import { Paginated, PaginatedAttendance } from '../models/paginated.model';
import { Student, StudentDetail } from '../models/student.model';

@Injectable({ providedIn: 'root' })
export class StudentsMockService {
  getSummary(): Observable<{ totalStudents: number; todayAttendanceCount: number }> {
    return of({
      totalStudents: getAllStudents().length,
      todayAttendanceCount: getAttendanceForDate(TODAY).length,
    }).pipe(delay(180));
  }

  listDirectory(filters: DirectoryFilters): Observable<Paginated<Student>> {
    const search = filters.search.trim().toLowerCase();
    let items: Student[] = getAllStudents();

    if (search) {
      const numeric = search.replace(/\D/g, '');
      items = items.filter(
        (student) =>
          student.fullName.toLowerCase().includes(search) ||
          student.email.toLowerCase().includes(search) ||
          (numeric.length > 0 && student.nuip.includes(numeric))
      );
    }
    if (filters.grades.length) {
      items = items.filter((student) => filters.grades.includes(student.grade));
    }
    if (filters.groups.length) {
      items = items.filter((student) => filters.groups.includes(student.group));
    }
    if (filters.status.length) {
      items = items.filter((student) => filters.status.includes(student.active ? 'active' : 'inactive'));
    }

    items = [...items].sort((a, b) => {
      const left = filters.sortKey === 'name' ? a.fullName : a.nuip;
      const right = filters.sortKey === 'name' ? b.fullName : b.nuip;
      const cmp = left.localeCompare(right, 'es-CO');
      return filters.sortDir === 'asc' ? cmp : -cmp;
    });

    return of(this.paginate(items, filters.page, filters.pageSize)).pipe(delay(180));
  }

  getStudent(id: string): Observable<StudentDetail> {
    const student = getStudentById(id);
    if (!student) {
      throw new Error(`Estudiante no encontrado: ${id}`);
    }
    return of(student).pipe(delay(160));
  }

  getStudentHistory(id: string, days: number): Observable<AttendanceHistoryEntry[]> {
    return of(getAttendanceHistoryFor(id, days)).pipe(delay(220));
  }

  listAttendance(filters: AttendanceFilters): Observable<PaginatedAttendance> {
    let items: AttendanceEntry[] = getAttendanceForDate(filters.date);

    if (filters.grades.length) {
      items = items.filter((entry) => filters.grades.includes(entry.studentSnapshot.grade));
    }
    if (filters.groups.length) {
      items = items.filter((entry) => filters.groups.includes(entry.studentSnapshot.group));
    }
    if (filters.timing.length) {
      items = items.filter((entry) => filters.timing.includes(entry.timing));
    }

    items = [...items].sort((a, b) => {
      const cmp =
        filters.sortKey === 'time'
          ? a.arrived.getTime() - b.arrived.getTime()
          : a.studentSnapshot.fullName.localeCompare(b.studentSnapshot.fullName, 'es-CO');
      return filters.sortDir === 'asc' ? cmp : -cmp;
    });

    const page = this.paginate(items, filters.page, filters.pageSize);
    return of({
      ...page,
      ontime: items.filter((item) => item.timing === 'ontime').length,
      late: items.filter((item) => item.timing === 'late').length,
    }).pipe(delay(220));
  }

  exportAttendance(req: ExportRequest): Observable<{ simulated: true; message: string; filename: string }> {
    const date = req.from ?? req.filters.date ?? TODAY;
    const ext = req.format;
    const filename = `asistencias-${this.iso(date)}.${ext}`;
    return of({
      simulated: true as const,
      message: 'Export simulado · no se genero archivo',
      filename,
    }).pipe(delay(500));
  }

  private paginate<T>(items: T[], page: number, pageSize: number): Paginated<T> {
    const start = page * pageSize;
    return {
      items: items.slice(start, start + pageSize),
      total: items.length,
      page,
      pageSize,
    };
  }

  private iso(date: Date): string {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(
      2,
      '0'
    )}`;
  }
}
