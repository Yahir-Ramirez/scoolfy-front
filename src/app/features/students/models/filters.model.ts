export interface DirectoryFilters {
  search: string;
  grades: number[];
  groups: number[];
  status: ('active' | 'inactive')[];
  sortKey: 'name' | 'nuip';
  sortDir: 'asc' | 'desc';
  page: number;
  pageSize: number;
}

export interface AttendanceFilters {
  date: Date;
  grades: number[];
  groups: number[];
  timing: ('ontime' | 'late')[];
  sortKey: 'time' | 'name';
  sortDir: 'asc' | 'desc';
  page: number;
  pageSize: number;
}

export interface ExportRequest {
  format: 'xlsx' | 'pdf';
  range: 'day' | 'week' | 'month' | 'custom';
  from?: Date;
  to?: Date;
  filters: Partial<AttendanceFilters>;
}
