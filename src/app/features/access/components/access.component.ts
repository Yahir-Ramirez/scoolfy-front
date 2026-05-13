import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import {
  DeviceStatus,
  FingerPrintService,
} from 'src/app/services/finger-print.service';
import { environment } from 'src/environments/environment';
import { SAMPLE_STUDENTS } from '../data/sample-students';
import {
  CentralState,
  Course,
  DeviceState,
  EntryResult,
  Timing,
} from '../models/entry-result';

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

  readonly isDemoMode = !environment.sendAccessRequest;

  private destroy$ = new Subject<void>();
  private scanTimer: ReturnType<typeof setTimeout> | null = null;
  private autoReturnTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(private fingerPrintService: FingerPrintService) {}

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
        next: () => this.simulateIdentification(),
        error: () => {
          this.central = 'unrecognized';
        },
      });
  }

  private simulateIdentification(): void {
    const r = Math.random();
    if (r < 0.8) this.finishSuccess();
    else if (r < 0.92) this.central = 'unrecognized';
    else this.finishDuplicate();
  }

  private finishSuccess(): void {
    const student =
      SAMPLE_STUDENTS[Math.floor(Math.random() * SAMPLE_STUDENTS.length)];
    const now = new Date();
    const timing: Timing = now.getMinutes() < 15 ? 'ontime' : 'late';
    const entry: EntryResult = {
      id: Date.now(),
      name: student.name,
      grade: this.course.grade as number,
      group: this.course.group as number,
      time: this.formatTime(now),
      timing,
    };
    this.result = entry;
    this.lastEntry = entry;
    this.central = 'success';

    if (this.activeMode) {
      this.autoReturnTimer = setTimeout(() => {
        this.recomputeCentral();
        this.result = null;
      }, 1800);
    }
  }

  private finishDuplicate(): void {
    const student =
      SAMPLE_STUDENTS[Math.floor(Math.random() * SAMPLE_STUDENTS.length)];
    this.result = {
      id: Date.now(),
      name: student.name,
      grade: this.course.grade as number,
      group: this.course.group as number,
      time: '6:08 a. m.',
      timing: 'ontime',
    };
    this.central = 'duplicate';
  }

  retry(): void {
    this.central = 'idle';
  }

  continueAfterDuplicate(): void {
    this.result = null;
    this.central = 'idle';
  }

  toggleActiveMode(): void {
    this.activeMode = !this.activeMode;
  }

  initialsOf(name: string): string {
    return name
      .split(' ')
      .slice(0, 2)
      .map((s) => s.charAt(0))
      .join('')
      .toUpperCase();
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

  private formatTime(d: Date): string {
    let h = d.getHours();
    const m = d.getMinutes();
    const ampm = h < 12 ? 'a. m.' : 'p. m.';
    h = h % 12;
    if (h === 0) h = 12;
    return `${h}:${m.toString().padStart(2, '0')} ${ampm}`;
  }

  private clearTimers(): void {
    if (this.scanTimer) {
      clearTimeout(this.scanTimer);
      this.scanTimer = null;
    }
    if (this.autoReturnTimer) {
      clearTimeout(this.autoReturnTimer);
      this.autoReturnTimer = null;
    }
  }
}
