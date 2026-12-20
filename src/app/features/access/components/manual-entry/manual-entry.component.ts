import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import {
  Subject,
  catchError,
  debounceTime,
  distinctUntilChanged,
  finalize,
  map,
  of,
  switchMap,
  takeUntil,
  tap,
} from 'rxjs';
import { EntryResult } from '../../models/entry-result';
import {
  MANUAL_REASONS,
  ManualEntryReason,
} from '../../models/request/manual-check-in-request';
import { AccessCheckInResponse } from '../../models/response/access-check-in-response';
import { StudentLookup } from '../../models/response/student-lookup';
import { AccessApiService } from '../../services/access-api.service';
import { initialsOf, toEntryResult } from '../../utils/entry-mapper';

const MIN_QUERY = 3;

/**
 * Registro manual de ingreso para estudiantes sin huella autorizada o cuando el lector falla.
 */
@Component({
  selector: 'app-manual-entry',
  templateUrl: './manual-entry.component.html',
  styleUrls: ['./manual-entry.component.css'],
})
export class ManualEntryComponent implements OnInit, OnDestroy {
  @Input({ required: true }) campusId!: number;
  @Output() registered = new EventEmitter<AccessCheckInResponse>();
  @Output() closed = new EventEmitter<void>();

  readonly reasons = MANUAL_REASONS;
  readonly minQuery = MIN_QUERY;

  readonly form = this.fb.nonNullable.group({
    reason: this.fb.nonNullable.control<ManualEntryReason | ''>('', Validators.required),
    note: this.fb.nonNullable.control('', Validators.maxLength(255)),
  });

  query = '';
  results: StudentLookup[] = [];
  searching = false;
  searchError = false;
  selected: StudentLookup | null = null;
  saving = false;
  submitted = false;
  errorMessage: string | null = null;
  outcome: EntryResult | null = null;

  private readonly query$ = new Subject<string>();
  private readonly destroy$ = new Subject<void>();

  constructor(private fb: FormBuilder, private api: AccessApiService) {}

  ngOnInit(): void {
    this.query$
      .pipe(
        map((q) => q.trim()),
        debounceTime(300),
        distinctUntilChanged(),
        tap(() => (this.searchError = false)),
        switchMap((q) => {
          if (q.length < MIN_QUERY) {
            this.searching = false;
            return of([] as StudentLookup[]);
          }
          this.searching = true;
          return this.api.searchStudents(q).pipe(
            catchError(() => {
              this.searchError = true;
              return of([] as StudentLookup[]);
            }),
            finalize(() => (this.searching = false))
          );
        }),
        takeUntil(this.destroy$)
      )
      .subscribe((results) => (this.results = results));
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onQuery(value: string): void {
    this.query = value;
    this.query$.next(value);
  }

  select(student: StudentLookup): void {
    this.selected = student;
    this.errorMessage = null;
    if (!this.form.controls.reason.value) {
      this.form.controls.reason.setValue(
        student.hasBiometric ? 'HUELLA_NO_RECONOCIDA' : 'SIN_AUTORIZACION_BIOMETRICA'
      );
    }
  }

  clearSelection(): void {
    this.selected = null;
    this.errorMessage = null;
  }

  get noteRequired(): boolean {
    return this.form.controls.reason.value === 'OTRO';
  }

  get noteInvalid(): boolean {
    const note = this.form.controls.note.value.trim();
    return this.submitted && this.noteRequired && note.length === 0;
  }

  confirm(): void {
    this.submitted = true;
    this.errorMessage = null;
    const { reason, note } = this.form.getRawValue();
    if (!this.selected || !reason || this.noteInvalid || this.form.invalid || this.saving) {
      return;
    }

    this.saving = true;
    this.api
      .manualCheckIn({
        studentId: this.selected.studentId,
        campusId: this.campusId,
        reason,
        note: note.trim() || undefined,
      })
      .pipe(finalize(() => (this.saving = false)))
      .subscribe({
        next: (response) => {
          this.outcome = toEntryResult(response);
          this.registered.emit(response);
        },
        error: (err) => {
          this.errorMessage = err?.message || 'No se pudo registrar el ingreso. Intenta de nuevo.';
        },
      });
  }

  registerAnother(): void {
    this.outcome = null;
    this.selected = null;
    this.submitted = false;
    this.query = '';
    this.results = [];
    this.query$.next('');
    this.form.reset({ reason: '', note: '' });
  }

  close(): void {
    this.closed.emit();
  }

  initials(name: string): string {
    return initialsOf(name);
  }
}
