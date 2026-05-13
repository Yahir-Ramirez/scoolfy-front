import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { AttendanceHistoryEntry } from '../models/attendance-history-entry.model';
import { AttendanceFilters, DirectoryFilters, ExportRequest } from '../models/filters.model';
import { Paginated, PaginatedAttendance } from '../models/paginated.model';
import { Student, StudentDetail } from '../models/student.model';

@Injectable({ providedIn: 'root' })
export class StudentsMockService {
  getSummary(): Observable<{ totalStudents: number; todayAttendanceCount: number }> {
    return of({
      totalStudents: 0,
      todayAttendanceCount: 0,
    });
  }

  listDirectory(filters: DirectoryFilters): Observable<Paginated<Student>> {
    return of({
      items: [],
      total: 0,
      page: filters.page ?? 0,
      pageSize: filters.pageSize ?? 25,
    });
  }

  getStudent(id: string): Observable<StudentDetail> {
    return of(null as unknown as StudentDetail);
  }

  getStudentHistory(id: string, days: number): Observable<AttendanceHistoryEntry[]> {
    return of([]);
  }

  listAttendance(filters: AttendanceFilters): Observable<PaginatedAttendance> {
    return of({
      items: [],
      total: 0,
      ontime: 0,
      late: 0,
      page: filters.page ?? 0,
      pageSize: filters.pageSize ?? 50,
    });
  }

  exportAttendance(req: ExportRequest): Observable<{ simulated: true; message: string; filename: string }> {
    return of({
      simulated: true as const,
      message: 'Export simulado, no se generó archivo real.',
      filename: `asistencias-${req.range}.${req.format}`,
    });
  }
}
