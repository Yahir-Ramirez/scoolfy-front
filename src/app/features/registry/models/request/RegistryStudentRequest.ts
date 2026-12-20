import { BiometricConsentRequest } from './BiometricConsentRequest';

export interface RegistryStudentRequest {
  firstName: string;
  secondName?: string;
  firstLastName: string;
  secondLastName?: string;
  idStudent: string;
  grade: string;
  group: string;
  email: string;
  phone: string;
  /** 3 huellas si autoriza; vacio si no autoriza. */
  fingerprints: { finger: string; samples: string[] }[];
  consent?: BiometricConsentRequest;
}
