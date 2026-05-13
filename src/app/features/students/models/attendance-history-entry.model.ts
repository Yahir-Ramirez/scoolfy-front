export interface AttendanceHistoryEntry {
  date: Date;
  entry: { arrived: Date; timing: 'ontime' | 'late' } | null;
}
