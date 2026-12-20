import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import {
  DeviceStatus,
  FingerPrintService,
} from 'src/app/services/finger-print.service';
import { AuthService } from 'src/app/core/auth/auth.service';
import {
  CentralState,
  Course,
  DeviceState,
  EntryResult,
} from '../models/entry-result';
import { AccessCheckInResponse } from '../models/response/access-check-in-response';
import { AccessApiService } from '../services/access-api.service';
import { initialsOf, toEntryResult } from '../utils/entry-mapper';

@Component({
  selector: 'app-access',
  templateUrl: './access.component.html',
  styleUrls: ['./access.component.css'],
})
export class AccessComponent implements OnInit, OnDestroy {
  readonly grades = [6, 7, 8, 9, 10, 11];
  readonly groups = [1, 2, 3, 4];

  course: Course = { grade: null, group: null };
  device: DeviceState = 'no-agent';
  central: CentralState = 'no-course';
  result: EntryResult | null = null;
  lastEntry: EntryResult | null = null;
  activeMode = true;
  manualOpen = false;

  private destroy$ = new Subject<void>();
  private autoReturnTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(
    private fingerPrintService: FingerPrintService,
    private accessApiService: AccessApiService,
    private auth: AuthService
  ) {}

  /** Sede del usuario, tomada del token de sesion. */
  get campusId(): number {
    return this.auth.campusId ?? 1;
  }

  ngOnInit(): void {
    this.fingerPrintService.deviceStatus$
      .pipe(takeUntil(this.destroy$))
      .subscribe((status) => {
        this.device = this.mapDevice(status);
        this.recomputeCentral();
      });
  }

  ngOnDestroy(): void {
    this.clearTimers();
    this.fingerPrintService.leerHuellaDestroy();
    this.destroy$.next();
    this.destroy$.complete();
  }

  setGrade(g: number): void {
    if (this.course.grade === g) return;
    this.course = { ...this.course, grade: g };
    this.onCourseChanged();
  }

  setGroup(g: number): void {
    if (this.course.group === g) return;
    this.course = { ...this.course, group: g };
    this.onCourseChanged();
  }

  private onCourseChanged(): void {
    this.result = null;
    this.clearTimers();
    this.recomputeCentral();
  }

  private recomputeCentral(): void {
    if (this.device !== 'ready') {
      this.central = 'no-course';
      return;
    }
    if (this.course.grade && this.course.group) {
      this.central = 'idle';
    } else {
      this.central = 'no-course';
    }
  }

  get canScan(): boolean {
    return (
      this.device === 'ready' &&
      this.course.grade !== null &&
      this.course.group !== null &&
      this.central === 'idle'
    );
  }

  get isBlocked(): boolean {
    return this.central === 'no-course' || this.device !== 'ready';
  }

  get blockedReason(): 'device' | 'no-course' {
    return this.device !== 'ready' ? 'device' : 'no-course';
  }

  scan(): void {
    if (!this.canScan) return;
    this.central = 'scanning';
    this.result = null;

    this.fingerPrintService
      .capturarPase()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (sample) => {
          this.checkIn(sample);
        },
        error: () => {
          this.finishFailure('unexpected');
        },
      });
  }

  private checkIn(fingerprintSample: string): void {
    this.accessApiService
      .checkIn({
        fingerprintSample,
        campusId: this.campusId,
        grade: this.course.grade?.toString(),
        group: this.course.group?.toString(),
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => this.finishSuccess(response),
        error: (err) => {
          this.finishFailure(err?.status === 404 ? 'unrecognized' : 'unexpected');
        },
      });
  }

  private finishSuccess(response: AccessCheckInResponse): void {
    const entry = toEntryResult(response);
    this.result = entry;
    this.lastEntry = entry;
    this.central = entry.already ? 'already' : 'success';

    if (this.activeMode) {
      // "Ya registrado" se deja mas tiempo en pantalla para que el portero alcance a leerlo.
      this.autoReturnTimer = setTimeout(() => {
        this.recomputeCentral();
        this.result = null;
      }, entry.already ? 3500 : 1800);
    }
  }

  openManualEntry(): void {
    this.manualOpen = true;
  }

  closeManualEntry(): void {
    this.manualOpen = false;
  }

  onManualRegistered(response: AccessCheckInResponse): void {
    this.lastEntry = toEntryResult(response);
  }

  private finishFailure(kind: 'unrecognized' | 'unexpected'): void {
    this.central = kind;
  }

  retry(): void {
    this.central = 'idle';
  }

  toggleActiveMode(): void {
    this.activeMode = !this.activeMode;
  }

  initialsOf(name: string): string {
    return initialsOf(name);
  }

  private mapDevice(status: DeviceStatus): DeviceState {
    switch (status) {
      case 'connected': return 'ready';
      case 'disconnected': return 'usb';
      case 'unavailable': return 'no-agent';
      case 'error': return 'error';
      case 'initializing':
      default:
        return 'no-agent';
    }
  }

  deviceLabel(): string {
    switch (this.device) {
      case 'ready': return 'Lector listo';
      case 'usb': return 'Conecta el lector USB';
      case 'no-agent': return 'Agente no detectado';
      case 'error': return 'Error del lector';
    }
  }

  private clearTimers(): void {
    if (this.autoReturnTimer) {
      clearTimeout(this.autoReturnTimer);
      this.autoReturnTimer = null;
    }
  }
}
