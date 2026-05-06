import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RegistryComponent } from './components/registry.component';
import { RegistryRoutingModule } from './registry-routing.module';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { IconComponent } from 'src/app/shared/components/icon/icon.component';

@NgModule({
  declarations: [RegistryComponent],
  imports: [
    CommonModule,
    RegistryRoutingModule,
    RouterModule,
    ReactiveFormsModule,
    IconComponent,
  ],
  providers: [],
})
export class RegistryModule {}
