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
  /** MANUAL = registrado por porteria sin huella. */
  method: 'BIOMETRIC' | 'MANUAL';
  manualReason: string | null;
  recordedBy: string | null;
}
