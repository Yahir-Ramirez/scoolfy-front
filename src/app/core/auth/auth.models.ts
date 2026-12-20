export type UserRole = 'ADMIN' | 'GATE';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  tokenType: string;
  role: UserRole;
  campusId: number;
  username: string;
  fullName: string;
  expiresAt: string;
}

export interface Session {
  token: string;
  role: UserRole;
  campusId: number;
  username: string;
  fullName: string;
  expiresAt: number;
}

export const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: 'Administrador',
  GATE: 'Portería',
};

/** Ruta de inicio de cada rol. */
export const ROLE_HOME: Record<UserRole, string> = {
  ADMIN: '/',
  GATE: '/access',
};
