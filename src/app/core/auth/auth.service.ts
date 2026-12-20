import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, map, tap } from 'rxjs';
import { environment } from 'src/environments/environment';
import { LoginRequest, LoginResponse, ROLE_HOME, Session, UserRole } from './auth.models';

const STORAGE_KEY = 'scoolfy.session';

/**
 * Sesion del usuario. El token se guarda en sessionStorage: se pierde al cerrar la pestaña.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly sessionSubject = new BehaviorSubject<Session | null>(this.restore());
  readonly session$ = this.sessionSubject.asObservable();

  constructor(private http: HttpClient, private router: Router) {}

  get session(): Session | null {
    const session = this.sessionSubject.value;
    if (session && session.expiresAt <= Date.now()) {
      this.clear();
      return null;
    }
    return session;
  }

  get token(): string | null {
    return this.session?.token ?? null;
  }

  get campusId(): number | null {
    return this.session?.campusId ?? null;
  }

  isAuthenticated(): boolean {
    return this.session !== null;
  }

  hasRole(roles: UserRole[]): boolean {
    const role = this.session?.role;
    return !!role && roles.includes(role);
  }

  homeUrl(): string {
    const role = this.session?.role;
    return role ? ROLE_HOME[role] : '/login';
  }

  login(request: LoginRequest): Observable<Session> {
    return this.http.post<LoginResponse>(`${environment.apiUrl}/auth/login`, request).pipe(
      map((response) => ({
        token: response.token,
        role: response.role,
        campusId: response.campusId,
        username: response.username,
        fullName: response.fullName,
        expiresAt: new Date(response.expiresAt).getTime(),
      })),
      tap((session) => {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
        this.sessionSubject.next(session);
      })
    );
  }

  /** Cierra la sesion y vuelve al login. Con returnUrl, el login regresa ahi al entrar de nuevo. */
  logout(returnUrl?: string): void {
    this.clear();
    const queryParams = returnUrl && returnUrl !== '/login' ? { returnUrl } : undefined;
    this.router.navigate(['/login'], { queryParams });
  }

  private clear(): void {
    sessionStorage.removeItem(STORAGE_KEY);
    if (this.sessionSubject.value !== null) {
      this.sessionSubject.next(null);
    }
  }

  private restore(): Session | null {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const session = JSON.parse(raw) as Session;
      if (!session?.token || !session.expiresAt || session.expiresAt <= Date.now()) {
        sessionStorage.removeItem(STORAGE_KEY);
        return null;
      }
      return session;
    } catch {
      sessionStorage.removeItem(STORAGE_KEY);
      return null;
    }
  }
}
