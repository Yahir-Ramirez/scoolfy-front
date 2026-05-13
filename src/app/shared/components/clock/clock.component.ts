import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';

@Component({
  selector: 'app-clock',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span class="clock" title="Hora actual">
      <span class="pulse" aria-hidden="true"></span>
      <span class="hm">{{ hm }}</span>
      <span class="meridian">{{ ampm }}</span>
    </span>
  `,
  styles: [`
    :host { display: inline-flex; }
    .clock {
      font-family: var(--font-mono);
      font-size: 15px;
      font-weight: 500;
      color: var(--text);
      letter-spacing: -0.01em;
      padding: 6px 12px;
      border-radius: 8px;
      background: var(--surface-2);
      border: 1px solid var(--border);
      display: inline-flex;
      align-items: center;
      gap: 8px;
      white-space: nowrap;
    }
    .meridian {
      color: var(--text-3);
      font-size: 13px;
      font-family: var(--font-sans);
      font-weight: 500;
    }
    .pulse {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--accent);
      box-shadow: 0 0 0 0 var(--accent-ring);
      animation: clockPulse 2.4s ease-out infinite;
    }
    @keyframes clockPulse {
      0%, 100% { box-shadow: 0 0 0 0 var(--accent-ring); }
      50% { box-shadow: 0 0 0 6px transparent; }
    }
  `],
})
export class ClockComponent implements OnInit, OnDestroy {
  hm = '';
  ampm = '';
  private timer: ReturnType<typeof setInterval> | null = null;
  private alignTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    this.update();
    const now = new Date();
    const msToNextMinute = (60 - now.getSeconds()) * 1000;
    this.alignTimer = setTimeout(() => {
      this.update();
      this.timer = setInterval(() => this.update(), 60_000);
    }, msToNextMinute);
  }

  ngOnDestroy(): void {
    if (this.alignTimer) clearTimeout(this.alignTimer);
    if (this.timer) clearInterval(this.timer);
  }

  private update(): void {
    const d = new Date();
    let h = d.getHours();
    const m = d.getMinutes();
    this.ampm = h < 12 ? 'a. m.' : 'p. m.';
    h = h % 12;
    if (h === 0) h = 12;
    this.hm = `${h}:${m.toString().padStart(2, '0')}`;
  }
}
