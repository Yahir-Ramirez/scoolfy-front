import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { StudentDetail } from '../models/student.model';

export type StudentDrawerTab = 'data' | 'attendance';

export interface StudentDrawerState {
  open: boolean;
  student: StudentDetail | null;
  tab: StudentDrawerTab;
}

@Injectable({ providedIn: 'root' })
export class StudentDrawerService {
  private state$ = new BehaviorSubject<StudentDrawerState>({ open: false, student: null, tab: 'data' });
  readonly state = this.state$.asObservable();

  open(student: StudentDetail, tab: StudentDrawerTab = 'data'): void {
    this.state$.next({ open: true, student, tab });
  }

  setTab(tab: StudentDrawerTab): void {
    this.state$.next({ ...this.state$.value, tab });
  }

  close(): void {
    this.state$.next({ ...this.state$.value, open: false });
  }
}
