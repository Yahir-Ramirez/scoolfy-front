# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Approach

Read existing files before writing. Don't re-read unless changed.
Thorough in reasoning, concise in output.
Skip files over 100KB unless required.
No sycophantic openers or closing fluff.
No emojis or em-dashes.
Do not guess APIs, versions, flags, commit SHAs, or package names. Verify by reading code or docs before asserting.

## Commands

```bash
npm start          # Dev server at http://localhost:4200
npm run build      # Production build
npm run watch      # Watch mode build
npm test           # Unit tests (Jasmine/Karma, opens Chrome)
```

No linting script is configured; TypeScript strict mode enforces type safety.

## Architecture

**Stack:** Angular 16, TypeScript 4.9 (strict), RxJS 7.8, Angular Material 16, SweetAlert2, `@digitalpersona/devices` (fingerprint SDK).

**Feature modules** are lazy-loaded via `app-routing.module.ts`. Routes: `/home`, `/access`, `/registry`, `/students`.

```
src/app/
├── core/modules/websdk/       # TypeScript type declarations for fingerprint SDK
├── features/                  # Lazy-loaded feature modules
│   ├── registry/              # Student registration (main feature)
│   │   ├── components/
│   │   ├── services/
│   │   │   ├── registry.service.ts      # State (BehaviorSubject)
│   │   │   └── registry-api.service.ts  # HTTP calls
│   │   └── models/
│   └── students/              # Student listing/search
├── services/
│   ├── finger-print.service.ts  # Wraps @digitalpersona/devices SDK
│   └── toast.service.ts         # Material Snackbar wrapper
└── shared/
    ├── constant/              # FormErrorCodes, FormErrorMessages
    └── utils/custom-validators.ts
```

**API base URL** is defined in `src/environments/environment.ts` (`http://localhost:8081/scoolfy`). The registry feature uses `/registry` endpoints (GET, POST, PUT /:id, DELETE /:id).

**State management** is local to each feature via `BehaviorSubject` in service classes — no global store (no NgRx). Services are `providedIn: 'root'`.

**Forms** use typed `FormGroup<T>` with `FormArray` for fingerprint collections. Always use `getRawValue()` (not `value`) to include disabled controls. Validation error codes and messages live in `shared/constant/`.

**Angular Material** modules are imported explicitly per feature module — there is no shared Material barrel module.

**Biometric flow:** `FingerPrintService` emits fingerprint captures as Base64 strings via RxJS Subjects. Captures are stored in a `FormArray` (up to 3 per student). SweetAlert2 provides UX feedback during capture.

**Notifications:** `ToastService` wraps `MatSnackBar` with panel classes `toast-success`, `toast-error`, `toast-info`.
