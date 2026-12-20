import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError, throwError } from 'rxjs';
import { ApiErrorResponse } from 'src/app/shared/models/error-response';

export interface NormalizedHttpError {
  status: number;
  message: string;
  code?: string;
  raw: HttpErrorResponse;
}

@Injectable()
export class HttpErrorInterceptor implements HttpInterceptor {
  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    return next.handle(req).pipe(
      catchError((error: HttpErrorResponse) => {
        const backendError = this.getBackendError(error);
        const normalized: NormalizedHttpError = backendError
          ? {
              status: backendError.status,
              message: backendError.message,
              code: backendError.code ?? backendError.error,
              raw: error,
            }
          : {
              status: 0,
              message: 'No se pudo conectar con el servidor',
              raw: error,
            };

        return throwError(() => normalized);
      })
    );
  }

  private getBackendError(error: HttpErrorResponse): ApiErrorResponse | null {
    if (!error.error || typeof error.error !== 'object') {
      return null;
    }

    const payload = error.error as Partial<ApiErrorResponse>;
    if (
      typeof payload.status === 'number' &&
      typeof payload.message === 'string' &&
      typeof payload.error === 'string' &&
      typeof payload.path === 'string'
    ) {
      return payload as ApiErrorResponse;
    }

    return null;
  }
}
