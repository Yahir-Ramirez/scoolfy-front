import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AttendanceComponent } from './components/attendance/attendance.component';
import { AttendanceTableComponent } from './components/attendance-table/attendance-table.component';
import { DirectoryComponent } from './components/directory/directory.component';
import { DirectoryTableComponent } from './components/directory-table/directory-table.component';
import { ExportModalComponent } from './components/export-modal/export-modal.component';
import { StatRowComponent } from './components/stat-row/stat-row.component';
import { StudentDrawerComponent } from './components/student-drawer/student-drawer.component';
import { StudentsShellComponent } from './components/students-shell/students-shell.component';
import { SubNavComponent } from './components/sub-nav/sub-nav.component';
import { StudentsRoutingModule } from './students-routing.module';
import { DatePickerComponent } from 'src/app/shared/components/date-picker/date-picker.component';
import { EmptyStateComponent } from 'src/app/shared/components/empty-state/empty-state.component';
import { FilterChipGroupComponent } from 'src/app/shared/components/filter-chip-group/filter-chip-group.component';
import { FilterSummaryComponent } from 'src/app/shared/components/filter-summary/filter-summary.component';
import { IconComponent } from 'src/app/shared/components/icon/icon.component';
import { PaginationComponent } from 'src/app/shared/components/pagination/pagination.component';
import { SearchInputComponent } from 'src/app/shared/components/search-input/search-input.component';
import { SkeletonRowComponent } from 'src/app/shared/components/skeleton-row/skeleton-row.component';
import { StatCardComponent } from 'src/app/shared/components/stat-card/stat-card.component';

@NgModule({
  declarations: [
    AttendanceComponent,
    AttendanceTableComponent,
    DirectoryComponent,
    DirectoryTableComponent,
    ExportModalComponent,
    StatRowComponent,
    StudentDrawerComponent,
    StudentsShellComponent,
    SubNavComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    StudentsRoutingModule,
    DatePickerComponent,
    EmptyStateComponent,
    FilterChipGroupComponent,
    FilterSummaryComponent,
    IconComponent,
    PaginationComponent,
    SearchInputComponent,
    SkeletonRowComponent,
    StatCardComponent,
  ],
  providers: [],
})
export class StudentsModule {}
