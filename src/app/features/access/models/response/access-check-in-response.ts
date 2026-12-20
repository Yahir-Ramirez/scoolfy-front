export type AccessStatus = 'ON_TIME' | 'LATE' | 'EARLY';
export type CheckInResult = 'REGISTERED' | 'ALREADY_REGISTERED';
export type EntryMethod = 'BIOMETRIC' | 'MANUAL';

/**
 * Si result es ALREADY_REGISTERED, entryTime, status y method son los del primer ingreso del dia.
 */
export interface AccessCheckInResponse {
  result: CheckInResult;
  studentId: number;
  fullName: string;
  grade: string;
  group: string;
  entryTime: string;
  expectedTime: string;
  status: AccessStatus;
  method: EntryMethod;
}
