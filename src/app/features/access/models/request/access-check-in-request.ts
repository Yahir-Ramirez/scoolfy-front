export interface AccessCheckInRequest {
  fingerprintSample: string;
  campusId: number;
  grade?: string;
  group?: string;
}
