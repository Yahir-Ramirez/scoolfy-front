import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-icon',
  standalone: true,
  imports: [CommonModule],
  styles: [
    `
      :host {
        display: inline-flex;
        width: 20px;
        height: 20px;
        color: currentColor;
        line-height: 0;
      }

      svg {
        width: 100%;
        height: 100%;
        stroke: currentColor;
      }
    `,
  ],
  template: `
    <svg
      *ngIf="name !== 'fingerprint'; else fingerprintIcon"
      viewBox="0 0 24 24"
      fill="none"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <ng-container [ngSwitch]="name">
        <ng-container *ngSwitchCase="'user-plus'">
          <path d="M15 19a6 6 0 0 0-12 0" />
          <path d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" />
          <path d="M19 8v6" />
          <path d="M22 11h-6" />
        </ng-container>
        <ng-container *ngSwitchCase="'scan'">
          <path d="M4 7V5a1 1 0 0 1 1-1h2" />
          <path d="M17 4h2a1 1 0 0 1 1 1v2" />
          <path d="M20 17v2a1 1 0 0 1-1 1h-2" />
          <path d="M7 20H5a1 1 0 0 1-1-1v-2" />
          <path d="M7 12h10" />
        </ng-container>
        <ng-container *ngSwitchCase="'users'">
          <path d="M16 19a4 4 0 0 0-8 0" />
          <path d="M12 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />
          <path d="M22 19a4 4 0 0 0-4-3.8" />
          <path d="M16.5 5.3a3 3 0 0 1 0 5.4" />
          <path d="M2 19a4 4 0 0 1 4-3.8" />
          <path d="M7.5 5.3a3 3 0 0 0 0 5.4" />
        </ng-container>
        <ng-container *ngSwitchCase="'arrow-right'">
          <path d="M5 12h14" />
          <path d="m13 6 6 6-6 6" />
        </ng-container>
        <ng-container *ngSwitchCase="'arrow-left'">
          <path d="M19 12H5" />
          <path d="m11 18-6-6 6-6" />
        </ng-container>
        <ng-container *ngSwitchCase="'check'">
          <path d="m20 6-11 11-5-5" />
        </ng-container>
        <ng-container *ngSwitchCase="'x'">
          <path d="M18 6 6 18" />
          <path d="m6 6 12 12" />
        </ng-container>
        <ng-container *ngSwitchCase="'alert'">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v6" />
          <path d="M12 17h.01" />
        </ng-container>
        <ng-container *ngSwitchCase="'alert-tri'">
          <path d="m10.3 3.9-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3.1l-8-14a2 2 0 0 0-3.4 0Z" />
          <path d="M12 9v4" />
          <path d="M12 17h.01" />
        </ng-container>
        <ng-container *ngSwitchCase="'info'">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 11v5" />
          <path d="M12 8h.01" />
        </ng-container>
        <ng-container *ngSwitchCase="'refresh'">
          <path d="M20 11a8.1 8.1 0 0 0-15.5-2M4 5v4h4" />
          <path d="M4 13a8.1 8.1 0 0 0 15.5 2M20 19v-4h-4" />
        </ng-container>
        <ng-container *ngSwitchCase="'sparkle'">
          <path d="M12 3 14 9l6 3-6 3-2 6-2-6-6-3 6-3 2-6Z" />
          <path d="M5 3v4" />
          <path d="M3 5h4" />
          <path d="M19 17v4" />
          <path d="M17 19h4" />
        </ng-container>
        <ng-container *ngSwitchCase="'clock'">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </ng-container>
        <ng-container *ngSwitchCase="'shield'">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
          <path d="m9 12 2 2 4-5" />
        </ng-container>
        <ng-container *ngSwitchCase="'logout'">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <path d="M16 17l5-5-5-5" />
          <path d="M21 12H9" />
        </ng-container>
        <ng-container *ngSwitchCase="'edit'">
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
        </ng-container>
        <ng-container *ngSwitchCase="'search'">
          <circle cx="11" cy="11" r="7" />
          <path d="M21 21l-4.3-4.3" />
        </ng-container>
        <ng-container *ngSwitchCase="'filter'">
          <path d="M3 5h18" />
          <path d="M6 12h12" />
          <path d="M10 19h4" />
        </ng-container>
        <ng-container *ngSwitchCase="'calendar'">
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <path d="M16 2v4" />
          <path d="M8 2v4" />
          <path d="M3 10h18" />
        </ng-container>
        <ng-container *ngSwitchCase="'chevron-left'">
          <path d="M15 18l-6-6 6-6" />
        </ng-container>
        <ng-container *ngSwitchCase="'chevron-right'">
          <path d="M9 18l6-6-6-6" />
        </ng-container>
        <ng-container *ngSwitchCase="'chevron-down'">
          <path d="M6 9l6 6 6-6" />
        </ng-container>
        <ng-container *ngSwitchCase="'download'">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <path d="M7 10l5 5 5-5" />
          <path d="M12 15V3" />
        </ng-container>
        <ng-container *ngSwitchCase="'sort-desc'">
          <path d="M3 6h13" />
          <path d="M3 12h9" />
          <path d="M3 18h5" />
          <path d="M17 8l4 4-4 4" />
          <path d="M21 12h-4" />
        </ng-container>
        <ng-container *ngSwitchCase="'more'">
          <circle cx="5" cy="12" r="1.2" />
          <circle cx="12" cy="12" r="1.2" />
          <circle cx="19" cy="12" r="1.2" />
        </ng-container>
        <ng-container *ngSwitchCase="'inbox'">
          <path d="M22 12h-6l-2 3h-4l-2-3H2" />
          <path d="M5.5 5h13l3 7v6a2 2 0 0 1-2 2H4.5a2 2 0 0 1-2-2v-6l3-7z" />
        </ng-container>
        <ng-container *ngSwitchCase="'mail'">
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M3 7l9 7 9-7" />
        </ng-container>
        <ng-container *ngSwitchCase="'phone'">
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
        </ng-container>
      </ng-container>
    </svg>

    <ng-template #fingerprintIcon>
      <svg
        viewBox="0 0 64 64"
        fill="none"
        stroke-width="1.6"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M32 8c-9 0-17 7-17 17" />
        <path d="M16 30c-1 4-1 7 0 11" />
        <path d="M19 50c2 3 4 5 6 6" />
        <path d="M32 14c-7 0-13 6-13 13 0 5 1 10 3 14" />
        <path d="M27 51c1 2 2 4 4 5" />
        <path d="M32 20c-4 0-8 4-8 8 0 6 1 12 4 17" />
        <path d="M32 26c-2 0-4 2-4 4 0 7 2 14 5 20" />
        <path d="M36 28c1 2 1 4 1 6 0 6-2 12-4 17" />
        <path d="M40 23c2 3 3 6 3 10 0 8-2 15-5 22" />
        <path d="M44 18c3 4 4 8 4 13 0 8-2 16-5 23" />
        <path d="M50 18c2 3 3 7 3 12" />
      </svg>
    </ng-template>
  `,
})
export class IconComponent {
  @Input({ required: true }) name = '';
}
