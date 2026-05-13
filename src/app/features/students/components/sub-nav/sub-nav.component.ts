import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-sub-nav',
  templateUrl: './sub-nav.component.html',
  styleUrls: ['./sub-nav.component.css'],
})
export class SubNavComponent {
  @Input() summary: { totalStudents: number; todayAttendanceCount: number } | null = null;
}
