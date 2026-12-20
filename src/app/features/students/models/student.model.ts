export interface Student {
  id: string;
  firstName: string;
  middleName: string;
  lastName: string;
  lastName2: string;
  fullName: string;
  initials: string;
  nuip: string;
  grade: 6 | 7 | 8 | 9 | 10 | 11;
  group: 1 | 2 | 3 | 4;
  email: string;
  phone: string;
  active: boolean;
}

export interface StudentDetail extends Student {
  fingers: string[];
  regDate: Date;
  consent: BiometricConsentSummary;
}

export type ConsentStatus = 'GRANTED' | 'DENIED' | 'REVOKED' | 'NONE';

export interface BiometricConsentSummary {
  status: ConsentStatus;
  guardianName: string | null;
  decidedAt: Date | null;
  revokedAt: Date | null;
}
