export type AccessStatus = 'ON_TIME' | 'LATE' | 'EARLY';

export interface AccessCheckInResponse {
  studentId: number;
  fullName: string;
  grade: string;
  group: string;
  entryTime: string;
  expectedTime: string;
  status: AccessStatus;
}
