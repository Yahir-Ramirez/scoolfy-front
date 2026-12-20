import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { AccessCheckInRequest } from '../models/request/access-check-in-request';
import { ManualCheckInRequest } from '../models/request/manual-check-in-request';
import { AccessCheckInResponse } from '../models/response/access-check-in-response';
import { StudentLookup } from '../models/response/student-lookup';

@Injectable({ providedIn: 'root' })
export class AccessApiService {
  private readonly baseUrl = `${environment.apiUrl}/access`;

  constructor(private http: HttpClient) {}

  checkIn(request: AccessCheckInRequest): Observable<AccessCheckInResponse> {
    return this.http.post<AccessCheckInResponse>(`${this.baseUrl}/check-in`, request);
  }

  manualCheckIn(request: ManualCheckInRequest): Observable<AccessCheckInResponse> {
    return this.http.post<AccessCheckInResponse>(`${this.baseUrl}/manual-check-in`, request);
  }

  searchStudents(query: string): Observable<StudentLookup[]> {
    const params = new HttpParams().set('q', query);
    return this.http.get<StudentLookup[]>(`${this.baseUrl}/students/search`, { params });
  }
}
