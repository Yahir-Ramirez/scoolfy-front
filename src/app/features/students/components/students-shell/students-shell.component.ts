import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { StudentsApiService } from '../../services/students-api.service';

@Component({
  selector: 'app-students-shell',
  templateUrl: './students-shell.component.html',
  styleUrls: ['./students-shell.component.css'],
})
export class StudentsShellComponent implements OnInit {
  summary$!: Observable<{ totalStudents: number; todayAttendanceCount: number }>;

  constructor(private studentsApiService: StudentsApiService) {}

  ngOnInit(): void {
    this.summary$ = this.studentsApiService.getSummary();
  }
}
