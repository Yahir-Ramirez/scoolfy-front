import { EntryResult, Timing } from '../models/entry-result';
import { AccessCheckInResponse, AccessStatus } from '../models/response/access-check-in-response';

export function toEntryResult(response: AccessCheckInResponse): EntryResult {
  return {
    id: response.studentId,
    name: response.fullName,
    grade: Number(response.grade),
    group: Number(response.group),
    time: formatTime(new Date(response.entryTime)),
    timing: mapTiming(response.status),
    already: response.result === 'ALREADY_REGISTERED',
    manual: response.method === 'MANUAL',
  };
}

export function formatTime(d: Date): string {
  if (Number.isNaN(d.getTime())) {
    return '';
  }
  let h = d.getHours();
  const m = d.getMinutes();
  const ampm = h < 12 ? 'a. m.' : 'p. m.';
  h = h % 12;
  if (h === 0) h = 12;
  return `${h}:${m.toString().padStart(2, '0')} ${ampm}`;
}

export function mapTiming(status: AccessStatus): Timing {
  switch (status) {
    case 'LATE':
      return 'late';
    case 'EARLY':
      return 'early';
    case 'ON_TIME':
    default:
      return 'ontime';
  }
}

export function initialsOf(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s.charAt(0))
    .join('')
    .toUpperCase();
}
