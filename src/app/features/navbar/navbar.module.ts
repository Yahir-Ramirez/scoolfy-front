import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavbarComponent } from './components/navbar.component';
import { RouterModule } from '@angular/router';
import { ClockComponent } from 'src/app/shared/components/clock/clock.component';

@NgModule({
  declarations: [NavbarComponent],
  imports: [CommonModule, RouterModule, ClockComponent],
  providers: [],
  exports: [NavbarComponent],
})
export class NavbarModule {}
