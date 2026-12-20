export type ManualEntryReason =
  | 'SIN_AUTORIZACION_BIOMETRICA'
  | 'HUELLA_NO_RECONOCIDA'
  | 'LECTOR_FUERA_DE_SERVICIO'
  | 'OTRO';

export const MANUAL_REASONS: ReadonlyArray<{ value: ManualEntryReason; label: string }> = [
  { value: 'SIN_AUTORIZACION_BIOMETRICA', label: 'Sin autorización biométrica' },
  { value: 'HUELLA_NO_RECONOCIDA', label: 'Huella no reconocida' },
  { value: 'LECTOR_FUERA_DE_SERVICIO', label: 'Lector fuera de servicio' },
  { value: 'OTRO', label: 'Otro motivo' },
];

export interface ManualCheckInRequest {
  studentId: number;
  campusId: number;
  reason: ManualEntryReason;
  note?: string;
}
