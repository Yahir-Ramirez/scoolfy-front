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
import { Subject, takeUntil } from 'rxjs';
import {
  DeviceStatus,
  FingerPrintService,
} from 'src/app/services/finger-print.service';
import { ToastService } from 'src/app/services/toast.service';
import { FormErrorCodes } from 'src/app/shared/constant/FormErrorCodes';
import { FormErrorMessages } from 'src/app/shared/constant/FormErrorMessages';
import { CustomValidators } from 'src/app/shared/utils/custom-validators';
import { RegistryStudentForm } from '../models/forms/RegistryStudentRequest.form';
import { RegisteredStudentResponse } from '../models/response/RegisteredStudentResponse';
import { RegistryApiService } from '../services/registry-api.service';

type Step = 1 | 2 | 3;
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

  readonly formErrorMessage = FormErrorMessages;
  readonly formErrorCode = FormErrorCodes;
  readonly fingers = FINGERS;
  readonly grades = ['6', '7', '8', '9', '10', '11'];
  readonly groups = ['1', '2', '3', '4'];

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

    if (step > this.currentStep && !this.canAdvanceFromCurrentStep()) {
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

  continueFromStep2(): void {
    if (!this.allFingerprintsDone()) {
      return;
    }

    this.errorKind = null;
    this.currentStep = 3;
  }

  allFingerprintsDone(): boolean {
    return this.fingerprints.controls.every(
      (group) => Boolean(group.get('finger')?.value) && group.get('captured')?.value
    );
  }

  onSubmit(): void {
    this.submitted = true;

    if (this.userBasicDataForm.invalid || !this.allFingerprintsDone()) {
      this.userBasicDataForm.markAllAsTouched();
      return;
    }

    const basic = this.userBasicDataForm.getRawValue();
    const fingerprintsPayload = this.fingerprints.controls.map((group) => ({
      finger: String(group.get('finger')!.value),
      samples: (group.get('data')!.value as string[]) ?? [],
    }));
    const payload = { ...basic, fingerprints: fingerprintsPayload };

    this.registryApiService.create(payload).subscribe({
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

        this.triggerError('unexpected');
      },
    });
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

  private canAdvanceFromCurrentStep(): boolean {
    if (this.currentStep === 1) {
      this.submitted = true;

      if (this.userBasicDataForm.invalid) {
        this.userBasicDataForm.markAllAsTouched();
        return false;
      }
    }

    if (this.currentStep === 2 && !this.allFingerprintsDone()) {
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
