import { NgModule } from '@angular/core';
import { AccessComponent } from './components/access.component';
import { CommonModule } from '@angular/common';
import { AccessRoutingModule } from './access-routing.module';
import { IconComponent } from 'src/app/shared/components/icon/icon.component';

@NgModule({
  declarations: [AccessComponent],
  imports: [CommonModule, AccessRoutingModule, IconComponent],
  providers: [],
})
export class AccessModule {}
