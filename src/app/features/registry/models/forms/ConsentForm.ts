import { FormControl } from '@angular/forms';
import { ConsentChannel, ConsentDecision, GuardianRelationship } from '../request/BiometricConsentRequest';

export interface ConsentForm {
  decision: FormControl<ConsentDecision | ''>;
  guardianName: FormControl<string>;
  guardianIdType: FormControl<string>;
  guardianIdNumber: FormControl<string>;
  guardianRelationship: FormControl<GuardianRelationship | ''>;
  channel: FormControl<ConsentChannel>;
  evidenceRef: FormControl<string>;
  informed: FormControl<boolean>;
}
