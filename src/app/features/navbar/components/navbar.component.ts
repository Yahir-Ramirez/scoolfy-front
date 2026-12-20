import { Component, inject } from '@angular/core';
import { map } from 'rxjs';
import { ROLE_LABELS } from 'src/app/core/auth/auth.models';
import { AuthService } from 'src/app/core/auth/auth.service';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css'],
})
export class NavbarComponent {
  private readonly auth = inject(AuthService);

  readonly view$ = this.auth.session$.pipe(
    map((session) =>
      session
        ? {
            isAdmin: session.role === 'ADMIN',
            name: session.fullName || session.username,
            initials: this.initials(session.fullName || session.username),
            roleLabel: ROLE_LABELS[session.role],
            home: session.role === 'ADMIN' ? '/' : '/access',
          }
        : null
    )
  );

  logout(): void {
    this.auth.logout();
  }

  private initials(name: string): string {
    return name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join('')
      .toUpperCase();
  }
}
