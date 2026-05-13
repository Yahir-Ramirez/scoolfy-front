import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AttendanceComponent } from './components/attendance/attendance.component';
import { DirectoryComponent } from './components/directory/directory.component';
import { StudentsShellComponent } from './components/students-shell/students-shell.component';

const routes: Routes = [
  {
    path: '',
    component: StudentsShellComponent,
    children: [
      { path: '', redirectTo: 'directory', pathMatch: 'full' },
      { path: 'directory', component: DirectoryComponent },
      { path: 'attendance', component: AttendanceComponent },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class StudentsRoutingModule {}
