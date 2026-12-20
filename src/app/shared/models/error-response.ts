export interface ApiErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  /** Codigo de negocio, por ejemplo CONSENT_REQUIRED. */
  code?: string;
  path: string;
}
