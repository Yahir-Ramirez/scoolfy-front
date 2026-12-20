import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, catchError, throwError } from 'rxjs';
import { environment } from 'src/environments/environment';
import { AuthService } from './auth.service';

/**
 * Agrega el token a las peticiones al API y cierra la sesion cuando el backend responde 401.
 * Va registrado antes de HttpErrorInterceptor para recibir el HttpErrorResponse original.
 */
@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  private readonly loginUrl = `${environment.apiUrl}/auth/login`;

  constructor(private auth: AuthService, private router: Router) {}

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    const isApi = req.url.startsWith(environment.apiUrl);
    const isLogin = req.url === this.loginUrl;
    const token = this.auth.token;

    const request =
      isApi && !isLogin && token
        ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
        : req;

    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        if (isApi && !isLogin && error.status === 401) {
          this.auth.logout(this.router.url);
        }
        return throwError(() => error);
      })
    );
  }
}
