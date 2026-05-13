import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { PageResponse } from 'src/app/shared/models/page-response';
import { environment } from 'src/environments/environment';
import { RegistryStudentRequest } from '../models/request/RegistryStudentRequest';
import { RegisteredStudentResponse } from '../models/response/RegisteredStudentResponse';

@Injectable({ providedIn: 'root' })
export class RegistryApiService {
  private baseUrl = environment.apiUrl + '/registry';

  constructor(private http: HttpClient) {}

  getAll(
    page: number = 0,
    size: number = 20,
    search?: string
  ): Observable<PageResponse<RegistryStudentRequest>> {
    let params = new HttpParams().set('page', page).set('size', size);

    if (search && search.trim().length > 0) {
      params = params.set('search', search.trim());
    }

    return this.http.get<PageResponse<RegistryStudentRequest>>(this.baseUrl, {
      params,
    });
  }

  getById(id: number): Observable<RegistryStudentRequest> {
    return this.http.get<RegistryStudentRequest>(`${this.baseUrl}/${id}`);
  }

  create(request: RegistryStudentRequest): Observable<RegisteredStudentResponse> {
    return this.http.post<RegisteredStudentResponse>(this.baseUrl, request);
  }

  update(
    id: number,
    request: RegistryStudentRequest
  ): Observable<RegisteredStudentResponse> {
    return this.http.put<RegisteredStudentResponse>(
      `${this.baseUrl}/${id}`,
      request
    );
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
