import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, of, switchMap } from 'rxjs';
import { AttendanceHistoryEntry } from '../../models/attendance-history-entry.model';
import { StudentDrawerService, StudentDrawerState } from '../../services/student-drawer.service';
import { StudentsMockService } from '../../services/students-mock.service';

@Component({
  selector: 'app-student-drawer',
  templateUrl: './student-drawer.component.html',
  styleUrls: ['./student-drawer.component.css'],
})
export class StudentDrawerComponent {
  state$: Observable<StudentDrawerState>;
  history$: Observable<AttendanceHistoryEntry[]>;

  constructor(
    private drawer: StudentDrawerService,
    private studentsService: StudentsMockService,
    private router: Router
  ) {
    this.state$ = this.drawer.state;
    this.history$ = this.drawer.state.pipe(
      switchMap((state) => (state.student ? this.studentsService.getStudentHistory(state.student.id, 7) : of([])))
    );
  }

  setTab(tab: 'data' | 'attendance'): void {
    this.drawer.setTab(tab);
  }

  close(): void {
    this.drawer.close();
  }

  seeFullHistory(state: StudentDrawerState): void {
    if (!state.student) {
      return;
    }
    this.router.navigate(['/students/attendance'], { queryParams: { studentId: state.student.id } });
    this.close();
  }
}
