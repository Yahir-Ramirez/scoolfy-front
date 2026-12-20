import { Component, OnDestroy, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { Subject, finalize, takeUntil } from 'rxjs';
import { environment } from 'src/environments/environment';
import {
  DeviceStatus,
  FingerPrintService,
} from 'src/app/services/finger-print.service';
import { ToastService } from 'src/app/services/toast.service';
import { FormErrorCodes } from 'src/app/shared/constant/FormErrorCodes';
import { FormErrorMessages } from 'src/app/shared/constant/FormErrorMessages';
import { CustomValidators } from 'src/app/shared/utils/custom-validators';
import { ConsentForm } from '../models/forms/ConsentForm';
import { RegistryStudentForm } from '../models/forms/RegistryStudentRequest.form';
import {
  BiometricConsentRequest,
  ConsentChannel,
  ConsentDecision,
  GUARDIAN_ID_TYPES,
  GUARDIAN_RELATIONSHIPS,
  GuardianRelationship,
} from '../models/request/BiometricConsentRequest';
import { RegistryStudentRequest } from '../models/request/RegistryStudentRequest';
import { RegisteredStudentResponse } from '../models/response/RegisteredStudentResponse';
import { RegistryApiService } from '../services/registry-api.service';

type Step = 1 | 2 | 3 | 4;
type ErrorKind = 'logic' | 'unexpected' | null;
type WizardState = 'form' | 'success';
type FingerprintKey = 'finger' | 'passes' | 'captured' | 'loading' | 'data';

export const FINGERS: ReadonlyArray<{
  id: string;
  label: string;
  hand: 'D' | 'I';
}> = [
  { id: 'right-thumb', label: 'Pulgar derecho', hand: 'D' },
  { id: 'right-index', label: 'Índice derecho', hand: 'D' },
  { id: 'right-middle', label: 'Medio derecho', hand: 'D' },
  { id: 'right-ring', label: 'Anular derecho', hand: 'D' },
  { id: 'right-little', label: 'Meñique derecho', hand: 'D' },
  { id: 'left-thumb', label: 'Pulgar izquierdo', hand: 'I' },
  { id: 'left-index', label: 'Índice izquierdo', hand: 'I' },
  { id: 'left-middle', label: 'Medio izquierdo', hand: 'I' },
  { id: 'left-ring', label: 'Anular izquierdo', hand: 'I' },
  { id: 'left-little', label: 'Meñique izquierdo', hand: 'I' },
];

@Component({
  selector: 'app-registry',
  templateUrl: './registry.component.html',
  styleUrls: ['./registry.component.css'],
})
export class RegistryComponent implements OnInit, OnDestroy {
  userBasicDataForm!: FormGroup<RegistryStudentForm>;
  userFingerprintsForm!: FormGroup;
  consentForm!: FormGroup<ConsentForm>;

  readonly formErrorMessage = FormErrorMessages;
  readonly formErrorCode = FormErrorCodes;
  readonly fingers = FINGERS;
  readonly grades = ['6', '7', '8', '9', '10', '11'];
  readonly groups = ['1', '2', '3', '4'];
  readonly relationships = GUARDIAN_RELATIONSHIPS;
  readonly idTypes = GUARDIAN_ID_TYPES;
  readonly policyVersion = environment.privacyPolicyVersion;
  readonly privacyPolicyUrl = environment.privacyPolicyUrl;
  consentSubmitted = false;
  saving = false;

  currentStep: Step = 1;
  errorKind: ErrorKind = null;
  showCancelModal = false;
  wizardState: WizardState = 'form';
  internalId: string = '';
  username: string = '';
  userId: number | null = null;
  submitted = false;
  deviceStatus: DeviceStatus = 'initializing';
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private toast: ToastService,
    private registryApiService: RegistryApiService,
    private fingerPrintService: FingerPrintService
  ) {}

  ngOnInit(): void {
    this.userBasicDataForm = this.buildBasicDataForm();
    this.userFingerprintsForm = this.buildFingerprintsForm();
    this.consentForm = this.buildConsentForm();
    this.fingerPrintService.deviceStatus$
      .pipe(takeUntil(this.destroy$))
      .subscribe((status) => (this.deviceStatus = status));
  }

  ngOnDestroy(): void {
    this.fingerPrintService.leerHuellaDestroy();
    this.destroy$.next();
    this.destroy$.complete();
  }

  get basicControls(): RegistryStudentForm {
    return this.userBasicDataForm.controls;
  }

  get consentControls(): ConsentForm {
    return this.consentForm.controls;
  }

  /** El acudiente no autoriza: no se capturan huellas y se salta el paso 3. */
  get biometricsDenied(): boolean {
    return this.consentForm?.controls.decision.value === 'DENIED';
  }

  get fingerprints(): FormArray<FormGroup> {
    return this.userFingerprintsForm.get('fingerprints') as FormArray<FormGroup>;
  }

  get rightHandFingers() {
    return this.fingers.filter((finger) => finger.hand === 'D');
  }

  get leftHandFingers() {
    return this.fingers.filter((finger) => finger.hand === 'I');
  }

  private buildBasicDataForm(): FormGroup<RegistryStudentForm> {
    return this.fb.nonNullable.group({
      firstName: this.createNameControl(true),
      secondName: this.createNameControl(false),
      firstLastName: this.createNameControl(true),
      secondLastName: this.createNameControl(false),
      idStudent: this.fb.nonNullable.control('', {
        validators: [
          Validators.required,
          Validators.minLength(9),
          Validators.maxLength(11),
          CustomValidators.patternValidator(
            /^[0-9]+$/,
            this.formErrorCode.NUMBERS_ONLY
          ),
        ],
      }),
      grade: this.fb.nonNullable.control('', {
        validators: [Validators.required, Validators.pattern(/^(6|7|8|9|10|11)$/)],
      }),
      group: this.fb.nonNullable.control('', {
        validators: [Validators.required, Validators.pattern(/^[1-4]$/)],
      }),
      email: this.fb.nonNullable.control('', {
        validators: [
          Validators.required,
          Validators.email,
          CustomValidators.patternValidator(
            /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
            this.formErrorCode.INVALID_EMAIL_FORMAT
          ),
          Validators.maxLength(255),
        ],
      }),
      phone: this.fb.nonNullable.control('', {
        validators: [
          Validators.required,
          Validators.pattern(/^[+()\-\s\d]+$/),
          this.minCleanDigitsValidator(7),
        ],
      }),
    });
  }

  private buildConsentForm(): FormGroup<ConsentForm> {
    const form = this.fb.nonNullable.group({
      decision: this.fb.nonNullable.control<ConsentDecision | ''>('', Validators.required),
      guardianName: this.fb.nonNullable.control('', [
        Validators.required,
        Validators.maxLength(200),
      ]),
      guardianIdType: this.fb.nonNullable.control('CC', Validators.required),
      guardianIdNumber: this.fb.nonNullable.control('', [
        Validators.required,
        Validators.pattern(/^[A-Za-z0-9-]{4,30}$/),
      ]),
      guardianRelationship: this.fb.nonNullable.control<GuardianRelationship | ''>('', Validators.required),
      channel: this.fb.nonNullable.control<ConsentChannel>('PAPER', Validators.required),
      evidenceRef: this.fb.nonNullable.control('', [Validators.maxLength(100), Validators.required]),
      informed: this.fb.nonNullable.control(false, Validators.requiredTrue),
    });

    // El numero del formato solo es obligatorio cuando la autorizacion es en papel.
    form.controls.channel.valueChanges.pipe(takeUntil(this.destroy$)).subscribe((channel) => {
      const evidence = form.controls.evidenceRef;
      evidence.setValidators(
        channel === 'PAPER' ? [Validators.maxLength(100), Validators.required] : [Validators.maxLength(100)]
      );
      evidence.updateValueAndValidity({ emitEvent: false });
    });

    // Si cambia a "no autoriza", se descartan las capturas hechas.
    form.controls.decision.valueChanges.pipe(takeUntil(this.destroy$)).subscribe((decision) => {
      if (decision === 'DENIED') {
        this.fingerPrintService.leerHuellaDestroy();
        this.userFingerprintsForm = this.buildFingerprintsForm();
      }
    });

    return form;
  }

  consentInvalid(name: keyof ConsentForm): boolean {
    const control = this.consentForm.controls[name];
    return control.invalid && (control.touched || this.consentSubmitted);
  }

  relationshipLabel(): string {
    const value = this.consentForm.controls.guardianRelationship.value;
    return this.relationships.find((r) => r.value === value)?.label ?? '—';
  }

  private buildFingerprintsForm(): FormGroup {
    return this.fb.group({
      fingerprints: this.fb.array([
        this.createFingerprintGroup(),
        this.createFingerprintGroup(),
        this.createFingerprintGroup(),
      ]),
    });
  }

  private createFingerprintGroup(): FormGroup {
    return this.fb.group({
      finger: this.fb.nonNullable.control('', Validators.required),
      passes: this.fb.nonNullable.control(0),
      captured: this.fb.nonNullable.control(false),
      loading: this.fb.nonNullable.control(false),
      data: this.fb.nonNullable.control<string[]>([]),
    });
  }

  private createNameControl(isRequired: boolean): FormControl<string> {
    const validators = [
      Validators.maxLength(100),
      CustomValidators.patternValidator(
        /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]+$/m,
        this.formErrorCode.LETTERS_ONLY
      ),
    ];

    if (isRequired) {
      validators.unshift(Validators.required);
    }

    return this.fb.nonNullable.control('', { validators });
  }

  private minCleanDigitsValidator(min: number): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const digits = String(control.value ?? '').replace(/\D/g, '');
      return digits.length >= min ? null : { minDigits: { requiredLength: min } };
    };
  }

  setFinger(index: number, finger: string): void {
    const group = this.fingerprints.at(index);
    group.patchValue({
      finger,
      passes: 0,
      captured: false,
      loading: false,
      data: [],
    });
    this.errorKind = null;
  }

  getActiveFingerprintIndex(): number {
    const activeIndex = this.fingerprints.controls.findIndex(
      (group) => !group.get('captured')?.value
    );
    return activeIndex === -1 ? this.fingerprints.length - 1 : activeIndex;
  }

  getUsedFingers(): string[] {
    return this.fingerprints.controls
      .map((group) => String(group.get('finger')?.value ?? ''))
      .filter(Boolean);
  }

  captureFingerprint(index: number): void {
    const group = this.fingerprints.at(index);

    if (
      group.get('loading')?.value ||
      group.get('captured')?.value ||
      !group.get('finger')?.value ||
      this.deviceStatus !== 'connected'
    ) {
      return;
    }

    this.errorKind = null;
    group.patchValue({ loading: true });

    this.fingerPrintService.capturarPase().subscribe({
      next: (sample) => {
        const data = [...((group.get('data')?.value as string[]) ?? []), sample];
        const passes = data.length;
        const captured = passes === 2;
        group.patchValue({ passes, captured, loading: false, data });
      },
      error: () => {
        group.patchValue({ loading: false });
        this.triggerError('unexpected');
      },
    });
  }

  triggerError(kind: 'logic' | 'unexpected'): void {
    this.errorKind = kind;
  }

  canCapture(): boolean {
    return this.deviceStatus === 'connected';
  }

  deviceStatusLabel(status: DeviceStatus): string {
    const labels: Record<DeviceStatus, string> = {
      initializing: 'Detectando lector...',
      connected: 'Lector listo',
      disconnected: 'Conecta el lector USB para continuar',
      unavailable: 'Agente del lector no detectado',
      error: 'Error en el lector. Reintenta.',
    };

    return labels[status];
  }

  retryFromError(): void {
    this.errorKind = null;
  }

  cancelRegistration(): void {
    this.showCancelModal = true;
  }

  confirmCancelRegistration(): void {
    this.fingerPrintService.leerHuellaDestroy();
    this.showCancelModal = false;
    this.router.navigate(['/']);
  }

  startAnother(): void {
    this.fingerPrintService.leerHuellaDestroy();
    this.userBasicDataForm = this.buildBasicDataForm();
    this.userFingerprintsForm = this.buildFingerprintsForm();
    this.consentForm = this.buildConsentForm();
    this.consentSubmitted = false;
    this.currentStep = 1;
    this.errorKind = null;
    this.showCancelModal = false;
    this.wizardState = 'form';
    this.submitted = false;
    this.internalId = '';
    this.username = '';
    this.userId = null;
  }

  goToStep(step: Step): void {
    if (step === this.currentStep) {
      return;
    }

    if (step > this.currentStep && !this.canAdvanceTo(step)) {
      return;
    }

    if (step === 3 && this.biometricsDenied) {
      return;
    }

    this.errorKind = null;
    this.currentStep = step;
  }

  continueFromStep1(): void {
    this.submitted = true;

    if (this.userBasicDataForm.invalid) {
      this.userBasicDataForm.markAllAsTouched();
      return;
    }

    this.errorKind = null;
    this.currentStep = 2;
  }

  continueFromConsent(): void {
    this.consentSubmitted = true;

    if (this.consentForm.invalid) {
      this.consentForm.markAllAsTouched();
      return;
    }

    this.errorKind = null;
    this.currentStep = this.biometricsDenied ? 4 : 3;
  }

  continueFromFingerprints(): void {
    if (!this.allFingerprintsDone()) {
      return;
    }

    this.errorKind = null;
    this.currentStep = 4;
  }

  goBackFromConfirmation(): void {
    this.errorKind = null;
    this.currentStep = this.biometricsDenied ? 2 : 3;
  }

  allFingerprintsDone(): boolean {
    return this.fingerprints.controls.every(
      (group) => Boolean(group.get('finger')?.value) && group.get('captured')?.value
    );
  }

  onSubmit(): void {
    this.submitted = true;

    if (this.userBasicDataForm.invalid) {
      this.userBasicDataForm.markAllAsTouched();
      this.currentStep = 1;
      return;
    }
    if (this.consentForm.invalid) {
      this.consentSubmitted = true;
      this.consentForm.markAllAsTouched();
      this.currentStep = 2;
      return;
    }
    if (!this.biometricsDenied && !this.allFingerprintsDone()) {
      this.currentStep = 3;
      return;
    }
    if (this.saving) {
      return;
    }

    const basic = this.userBasicDataForm.getRawValue();
    const fingerprintsPayload = this.biometricsDenied
      ? []
      : this.fingerprints.controls.map((group) => ({
          finger: String(group.get('finger')!.value),
          samples: (group.get('data')!.value as string[]) ?? [],
        }));
    const payload: RegistryStudentRequest = {
      ...basic,
      fingerprints: fingerprintsPayload,
      consent: this.buildConsentPayload(),
    };

    this.saving = true;
    this.registryApiService.create(payload).pipe(finalize(() => (this.saving = false))).subscribe({
      next: (response: RegisteredStudentResponse) => {
        this.internalId = 'SCF-' + String(response.studentId).padStart(6, '0');
        this.username = response.username;
        this.userId = response.userId;
        this.wizardState = 'success';
        this.errorKind = null;
        this.toast.success('Estudiante registrado correctamente.');
      },
      error: (err) => {
        if (err?.status === 409) {
          this.triggerError('logic');
          return;
        }

        if (err?.status === 400) {
          this.toast.error(err.message);
          return;
        }

        if (err?.status === 422) {
          this.toast.error(err.message);
          this.currentStep = 2;
          return;
        }

        this.triggerError('unexpected');
      },
    });
  }

  private buildConsentPayload(): BiometricConsentRequest {
    const value = this.consentForm.getRawValue();
    return {
      decision: value.decision as ConsentDecision,
      guardianName: value.guardianName.trim(),
      guardianIdType: value.guardianIdType,
      guardianIdNumber: value.guardianIdNumber.trim(),
      guardianRelationship: value.guardianRelationship as GuardianRelationship,
      policyVersion: this.policyVersion,
      channel: value.channel,
      evidenceRef: value.evidenceRef.trim() || undefined,
    };
  }

  goHome(): void {
    this.router.navigate(['/']);
  }

  fingerLabel(id: string): string {
    return this.fingers.find((finger) => finger.id === id)?.label ?? 'Sin seleccionar';
  }

  fieldInvalid(controlName: keyof RegistryStudentForm): boolean {
    const control = this.userBasicDataForm.controls[controlName];
    return control.invalid && (control.touched || this.submitted);
  }

  getAllErrorMessages(controlName: keyof RegistryStudentForm): string {
    const control = this.userBasicDataForm.controls[controlName];

    if (!control?.errors) {
      return '';
    }

    const messages = Object.entries(control.errors)
      .map(([errorKey, errorValue]) => {
        const fn = this.errorMessagesMap[errorKey];
        return fn ? fn(errorValue) : '';
      })
      .filter(Boolean);

    return messages.join('\n');
  }

  fullName(): string {
    const data = this.userBasicDataForm.getRawValue();
    return [
      data.firstName,
      data.secondName,
      data.firstLastName,
      data.secondLastName,
    ]
      .filter(Boolean)
      .join(' ');
  }

  gradeGroup(): string {
    const data = this.userBasicDataForm.getRawValue();
    return `${data.grade || '—'} · Grupo ${data.group || '—'}`;
  }

  getFingerprintValue(index: number, key: FingerprintKey): string | number | boolean | null {
    return this.fingerprints.at(index).get(key)?.value ?? null;
  }

  isFingerDisabled(index: number, fingerId: string): boolean {
    const currentFinger = this.getFingerprintValue(index, 'finger');
    return currentFinger !== fingerId && this.getUsedFingers().includes(fingerId);
  }

  fingerprintState(index: number): 'done' | 'active' | 'pending' {
    const group = this.fingerprints.at(index);

    if (group.get('captured')?.value) {
      return 'done';
    }

    return index === this.getActiveFingerprintIndex() ? 'active' : 'pending';
  }

  bioCanvasState(): 'idle' | 'scanning' | 'success' | 'error' {
    if (this.errorKind) {
      return 'error';
    }

    if (this.fingerprints.controls.some((group) => group.get('loading')?.value)) {
      return 'scanning';
    }

    if (this.allFingerprintsDone()) {
      return 'success';
    }

    return 'idle';
  }

  bioStatusText(): string {
    const activeIndex = this.getActiveFingerprintIndex();
    const active = this.fingerprints.at(activeIndex);

    if (this.errorKind === 'logic') {
      return 'Huella duplicada detectada';
    }

    if (this.errorKind === 'unexpected') {
      return 'Lector biométrico sin respuesta';
    }

    if (active.get('loading')?.value) {
      return 'Escaneando huella digital';
    }

    if (this.allFingerprintsDone()) {
      return 'Capturas biométricas completas';
    }

    const finger = String(active.get('finger')?.value ?? '');
    return finger
      ? `Listo para capturar ${this.fingerLabel(finger).toLowerCase()}`
      : 'Selecciona el dedo para iniciar';
  }

  captureButtonText(index: number): string {
    const finger = String(this.getFingerprintValue(index, 'finger') ?? '');
    const passes = Number(this.getFingerprintValue(index, 'passes') ?? 0);

    if (!finger) {
      return 'Selecciona un dedo';
    }

    if (passes === 1) {
      return 'Capturar pase 2/2';
    }

    return `Capturar ${this.fingerLabel(finger).toLowerCase()}`;
  }

  passDotActive(index: number, pass: number): boolean {
    return Number(this.getFingerprintValue(index, 'passes') ?? 0) >= pass;
  }

  /** Para saltar a un paso posterior, todos los anteriores deben estar completos. */
  private canAdvanceTo(step: Step): boolean {
    if (step > 1) {
      this.submitted = true;
      if (this.userBasicDataForm.invalid) {
        this.userBasicDataForm.markAllAsTouched();
        return false;
      }
    }

    if (step > 2) {
      this.consentSubmitted = true;
      if (this.consentForm.invalid) {
        this.consentForm.markAllAsTouched();
        return false;
      }
    }

    if (step > 3 && !this.biometricsDenied && !this.allFingerprintsDone()) {
      return false;
    }

    return true;
  }

  private errorMessagesMap: Record<string, (error?: any) => string> = {
    required: () => this.formErrorMessage.MANDATORY_MESSAGE,
    minlength: (err) =>
      this.formErrorMessage.MIN_LENGTH_MESSAGE(err.requiredLength),
    maxlength: (err) =>
      this.formErrorMessage.MAX_LENGTH_MESSAGE(err.requiredLength),
    minDigits: (err) =>
      this.formErrorMessage.MIN_LENGTH_MESSAGE(err.requiredLength),
    pattern: () => '• Usa solo números, espacios, +, ( ), o -',
    numbersOnly: () => this.formErrorMessage.NUMBERS_ONLY_MESSAGE,
    lettersOnly: () => this.formErrorMessage.LETTERS_ONLY_MESSAGE,
    emailFormat: () => this.formErrorMessage.INVALID_EMAIL_FORMAT_MESSAGE,
    email: () => this.formErrorMessage.INVALID_EMAIL_FORMAT_MESSAGE,
  };
}
