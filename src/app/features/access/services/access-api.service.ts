import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { AccessCheckInRequest } from '../models/request/access-check-in-request';
import { AccessCheckInResponse } from '../models/response/access-check-in-response';

@Injectable({ providedIn: 'root' })
export class AccessApiService {
  private readonly baseUrl = `${environment.apiUrl}/access`;

  constructor(private http: HttpClient) {}

  checkIn(request: AccessCheckInRequest): Observable<AccessCheckInResponse> {
    return this.http.post<AccessCheckInResponse>(`${this.baseUrl}/check-in`, request);
  }
}
