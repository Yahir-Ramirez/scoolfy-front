export interface AttendanceEntry {
  id: string;
  studentId: string;
  studentSnapshot: {
    fullName: string;
    initials: string;
    grade: number;
    group: number;
  };
  arrived: Date;
  timing: 'ontime' | 'late';
}
