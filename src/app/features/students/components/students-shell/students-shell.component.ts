import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { StudentsMockService } from '../../services/students-mock.service';

@Component({
  selector: 'app-students-shell',
  templateUrl: './students-shell.component.html',
  styleUrls: ['./students-shell.component.css'],
})
export class StudentsShellComponent implements OnInit {
  summary$!: Observable<{ totalStudents: number; todayAttendanceCount: number }>;

  constructor(private studentsService: StudentsMockService) {}

  ngOnInit(): void {
    this.summary$ = this.studentsService.getSummary();
  }
}
