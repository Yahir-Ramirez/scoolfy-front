import { AttendanceEntry } from './attendance-entry.model';

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface PaginatedAttendance extends Paginated<AttendanceEntry> {
  ontime: number;
  late: number;
}
