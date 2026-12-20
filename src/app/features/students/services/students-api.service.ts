import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { PageResponse } from 'src/app/shared/models/page-response';
import { environment } from 'src/environments/environment';
import { AttendanceEntry } from '../models/attendance-entry.model';
import { AttendanceHistoryEntry } from '../models/attendance-history-entry.model';
import { AttendanceFilters, DirectoryFilters } from '../models/filters.model';
import { Paginated, PaginatedAttendance } from '../models/paginated.model';
import { Student, StudentDetail } from '../models/student.model';

interface StudentSummaryDto {
  studentId: number;
  firstName: string;
  secondName: string | null;
  firstLastName: string;
  secondLastName: string | null;
  idStudent: string;
  email: string;
  phone: string;
  grade: string;
  group: string;
  active: boolean;
}

interface StudentDetailDto extends StudentSummaryDto {
  fingers: string[];
  registryDate: string;
  consent?: {
    status: 'GRANTED' | 'DENIED' | 'REVOKED' | 'NONE';
    guardianName: string | null;
    decidedAt: string | null;
    revokedAt: string | null;
  } | null;
}

interface AttendanceEntryDto {
  id: string;
  studentId: string;
  studentSnapshot: {
    fullName: string;
    initials: string;
    grade: number;
    group: number;
  };
  arrived: string;
  timing: 'ontime' | 'late';
  method?: 'BIOMETRIC' | 'MANUAL';
  manualReason?: string | null;
  recordedBy?: string | null;
}

interface AttendanceHistoryEntryDto {
  date: string;
  entry: {
    arrived: string;
    timing: 'ontime' | 'late';
  };
}

interface AttendancePageDto {
  content: AttendanceEntryDto[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  ontime: number;
  late: number;
}

@Injectable({ providedIn: 'root' })
export class StudentsApiService {
  private readonly baseUrl = `${environment.apiUrl}/registry`;

  constructor(private http: HttpClient) {}

  listDirectory(filters: DirectoryFilters): Observable<Paginated<Student>> {
    const params = this.buildDirectoryParams(filters);

    return this.http
      .get<PageResponse<StudentSummaryDto>>(this.baseUrl, { params })
      .pipe(map((response) => this.toPaginated(response)));
  }

  getStudent(id: string): Observable<StudentDetail> {
    return this.http
      .get<StudentDetailDto>(`${this.baseUrl}/${id}`)
      .pipe(map((dto) => this.toStudentDetail(dto)));
  }

  listAttendance(filters: AttendanceFilters): Observable<PaginatedAttendance> {
    let params = new HttpParams()
      .set('page', filters.page)
      .set('size', filters.pageSize)
      .set('sortBy', filters.sortKey)
      .set('sortDir', filters.sortDir)
      .set('date', this.toIsoDate(filters.date));

    filters.grades.forEach((grade) => {
      params = params.append('grades', String(grade));
    });

    filters.groups.forEach((group) => {
      params = params.append('groups', String(group));
    });

    filters.timing.forEach((timing) => {
      params = params.append('timing', timing);
    });

    return this.http
      .get<AttendancePageDto>(`${environment.apiUrl}/access/logs`, { params })
      .pipe(map((response) => this.toPaginatedAttendance(response)));
  }

  getStudentHistory(studentId: string, days: number = 7, limit: number = 10): Observable<AttendanceHistoryEntry[]> {
    const params = new HttpParams().set('days', days).set('limit', limit);

    return this.http
      .get<AttendanceHistoryEntryDto[]>(`${environment.apiUrl}/access/logs/student/${studentId}`, { params })
      .pipe(map((response) => response.map((dto) => this.toAttendanceHistoryEntry(dto))));
  }

  getSummary(): Observable<{ totalStudents: number; todayAttendanceCount: number }> {
    return this.http.get<{ totalStudents: number; todayAttendanceCount: number }>(`${this.baseUrl}/summary`);
  }

  private buildDirectoryParams(filters: DirectoryFilters): HttpParams {
    let params = new HttpParams()
      .set('page', filters.page)
      .set('size', filters.pageSize)
      .set('sortBy', filters.sortKey)
      .set('sortDir', filters.sortDir);

    const search = filters.search.trim();
    if (search.length > 0) {
      params = params.set('search', search);
    }

    filters.grades.forEach((grade) => {
      params = params.append('grades', String(grade));
    });

    filters.groups.forEach((group) => {
      params = params.append('groups', String(group));
    });

    filters.status.forEach((status) => {
      params = params.append('status', status);
    });

    return params;
  }

  private toPaginated(response: PageResponse<StudentSummaryDto>): Paginated<Student> {
    return {
      items: response.content.map((dto) => this.toStudent(dto)),
      total: response.totalElements,
      page: response.page,
      pageSize: response.size,
    };
  }

  private toStudent(dto: StudentSummaryDto): Student {
    const middleName = dto.secondName ?? '';
    const lastName2 = dto.secondLastName ?? '';
    const fullName = [dto.firstName, middleName, dto.firstLastName, lastName2]
      .filter((part) => part.trim().length > 0)
      .join(' ');
    const initials = `${dto.firstName.trim().charAt(0)}${dto.firstLastName.trim().charAt(0)}`.toUpperCase() || '?';

    return {
      id: String(dto.studentId),
      firstName: dto.firstName,
      middleName,
      lastName: dto.firstLastName,
      lastName2,
      fullName,
      initials,
      nuip: dto.idStudent,
      grade: parseInt(dto.grade, 10) as Student['grade'],
      group: parseInt(dto.group, 10) as Student['group'],
      email: dto.email,
      phone: dto.phone,
      active: dto.active,
    };
  }

  private toStudentDetail(dto: StudentDetailDto): StudentDetail {
    return {
      ...this.toStudent(dto),
      fingers: dto.fingers,
      regDate: new Date(dto.registryDate),
      consent: {
        status: dto.consent?.status ?? 'NONE',
        guardianName: dto.consent?.guardianName ?? null,
        decidedAt: dto.consent?.decidedAt ? new Date(dto.consent.decidedAt) : null,
        revokedAt: dto.consent?.revokedAt ? new Date(dto.consent.revokedAt) : null,
      },
    };
  }

  private toIsoDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  private toPaginatedAttendance(response: AttendancePageDto): PaginatedAttendance {
    return {
      items: response.content.map((dto) => this.toAttendanceEntry(dto)),
      total: response.totalElements,
      page: response.page,
      pageSize: response.size,
      ontime: response.ontime,
      late: response.late,
    };
  }

  private toAttendanceEntry(dto: AttendanceEntryDto): AttendanceEntry {
    return {
      id: dto.id,
      studentId: dto.studentId,
      studentSnapshot: {
        fullName: dto.studentSnapshot.fullName,
        initials: dto.studentSnapshot.initials,
        grade: dto.studentSnapshot.grade,
        group: dto.studentSnapshot.group,
      },
      arrived: new Date(dto.arrived),
      timing: dto.timing,
      method: dto.method ?? 'BIOMETRIC',
      manualReason: dto.manualReason ?? null,
      recordedBy: dto.recordedBy ?? null,
    };
  }

  private toAttendanceHistoryEntry(dto: AttendanceHistoryEntryDto): AttendanceHistoryEntry {
    const [year, month, day] = dto.date.split('-').map(Number);

    return {
      date: new Date(year, month - 1, day),
      entry: {
        arrived: new Date(dto.entry.arrived),
        timing: dto.entry.timing,
      },
    };
  }
}
