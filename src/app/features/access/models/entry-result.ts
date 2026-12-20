export type Timing = 'ontime' | 'late' | 'early';
export type DeviceState = 'ready' | 'usb' | 'no-agent' | 'error';
export type CentralState = 'no-course' | 'idle' | 'scanning' | 'success' | 'already' | 'unrecognized' | 'unexpected';

export interface Course {
  grade: number | null;
  group: number | null;
}

export interface EntryResult {
  id: number;
  name: string;
  grade: number;
  group: number;
  time: string;
  timing: Timing;
  /** true si el estudiante ya habia ingresado hoy; time es la hora del primer ingreso. */
  already: boolean;
  manual: boolean;
}
