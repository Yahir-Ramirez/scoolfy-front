export type Timing = 'ontime' | 'late' | 'early';
export type DeviceState = 'ready' | 'usb' | 'no-agent' | 'error';
export type CentralState = 'no-course' | 'idle' | 'scanning' | 'success' | 'unrecognized' | 'unexpected';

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
}
