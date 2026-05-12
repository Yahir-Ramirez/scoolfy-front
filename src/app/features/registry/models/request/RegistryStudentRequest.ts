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
  fingerprints: { finger: string; samples: string[] }[];
}
