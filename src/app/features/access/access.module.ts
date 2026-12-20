import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { IconComponent } from 'src/app/shared/components/icon/icon.component';
import { AccessRoutingModule } from './access-routing.module';
import { AccessComponent } from './components/access.component';
import { ManualEntryComponent } from './components/manual-entry/manual-entry.component';

@NgModule({
  declarations: [AccessComponent, ManualEntryComponent],
  imports: [CommonModule, ReactiveFormsModule, AccessRoutingModule, IconComponent],
  providers: [],
})
export class AccessModule {}
