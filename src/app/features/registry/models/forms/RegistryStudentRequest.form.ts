import { FormControl } from '@angular/forms';

export interface RegistryStudentForm {
  firstName: FormControl<string>;
  secondName: FormControl<string>;
  firstLastName: FormControl<string>;
  secondLastName: FormControl<string>;
  idStudent: FormControl<string>;
  grade: FormControl<string>;
  group: FormControl<string>;
  email: FormControl<string>;
  phone: FormControl<string>;
}
