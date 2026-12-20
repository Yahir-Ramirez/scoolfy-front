export type ConsentDecision = 'GRANTED' | 'DENIED';
export type ConsentChannel = 'PAPER' | 'DIGITAL';
export type GuardianRelationship = 'MADRE' | 'PADRE' | 'ACUDIENTE' | 'TITULAR';

export const GUARDIAN_RELATIONSHIPS: ReadonlyArray<{ value: GuardianRelationship; label: string }> = [
  { value: 'MADRE', label: 'Madre' },
  { value: 'PADRE', label: 'Padre' },
  { value: 'ACUDIENTE', label: 'Acudiente o representante legal' },
  { value: 'TITULAR', label: 'El estudiante (mayor de edad)' },
];

export const GUARDIAN_ID_TYPES: ReadonlyArray<string> = ['CC', 'CE', 'PPT', 'PA', 'TI'];

/** Decision del representante legal sobre el tratamiento de la huella (Ley 1581 de 2012). */
export interface BiometricConsentRequest {
  decision: ConsentDecision;
  guardianName: string;
  guardianIdType: string;
  guardianIdNumber: string;
  guardianRelationship: GuardianRelationship;
  policyVersion: string;
  channel: ConsentChannel;
  evidenceRef?: string;
}
