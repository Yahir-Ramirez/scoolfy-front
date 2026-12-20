import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavbarComponent } from './components/navbar.component';
import { RouterModule } from '@angular/router';
import { ClockComponent } from 'src/app/shared/components/clock/clock.component';
import { IconComponent } from 'src/app/shared/components/icon/icon.component';

@NgModule({
  declarations: [NavbarComponent],
  imports: [CommonModule, RouterModule, ClockComponent, IconComponent],
  providers: [],
  exports: [NavbarComponent],
})
export class NavbarModule {}
