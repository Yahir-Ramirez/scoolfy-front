import { Component } from '@angular/core';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
})
export class HomeComponent {
  attendance = { present: 948, total: 1284, absent: 336 };
  accessesToday = 412;
}
