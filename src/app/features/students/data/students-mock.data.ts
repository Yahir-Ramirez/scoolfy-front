import { AttendanceHistoryEntry } from '../models/attendance-history-entry.model';
import { AttendanceEntry } from '../models/attendance-entry.model';
import { StudentDetail } from '../models/student.model';

const FIRST_M = [
  'Juan',
  'Andres',
  'Mateo',
  'Sebastian',
  'Santiago',
  'Daniel',
  'Carlos',
  'Diego',
  'Felipe',
  'Nicolas',
  'Samuel',
  'Tomas',
  'David',
  'Emilio',
  'Jeronimo',
  'Martin',
];
const FIRST_F = [
  'Maria',
  'Laura',
  'Sofia',
  'Valentina',
  'Isabella',
  'Camila',
  'Mariana',
  'Daniela',
  'Antonia',
  'Salome',
  'Luciana',
  'Manuela',
  'Gabriela',
  'Juana',
  'Lucia',
  'Paulina',
];
const MID = [
  'Fernanda',
  'Catalina',
  'Camila',
  'Andres',
  'Felipe',
  'Alejandro',
  'Sebastian',
  'Jose',
  'Antonio',
  'Cristina',
  'Esteban',
  'Eduardo',
  'Beatriz',
  'Mariana',
  'Patricia',
];
const LAST = [
  'Lopez',
  'Castano',
  'Restrepo',
  'Velez',
  'Ortiz',
  'Quintero',
  'Rios',
  'Mejia',
  'Gomez',
  'Cardona',
  'Henao',
  'Posada',
  'Arango',
  'Zapata',
  'Ramirez',
  'Echeverri',
  'Marin',
  'Torres',
  'Salazar',
  'Bedoya',
  'Trejos',
  'Giraldo',
  'Cano',
  'Hoyos',
];

const FINGERS_POOL = ['Indice der.', 'Pulgar der.', 'Indice izq.', 'Pulgar izq.', 'Medio der.', 'Medio izq.'];

export const TODAY = new Date(2026, 4, 13);

interface StoredAttendance extends AttendanceEntry {
  date: Date;
}

let seed = 12345;

function rand(): number {
  seed = (seed * 9301 + 49297) % 233280;
  return seed / 233280;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(rand() * arr.length)];
}

function picks<T>(arr: T[], n: number): T[] {
  const copy = [...arr];
  const out: T[] = [];
  for (let i = 0; i < n && copy.length; i++) {
    const idx = Math.floor(rand() * copy.length);
    out.push(copy.splice(idx, 1)[0]);
  }
  return out;
}

function sameYMD(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function buildStudents(): StudentDetail[] {
  const students: StudentDetail[] = [];
  const usedNuips = new Set<string>();

  for (let i = 0; i < 54; i++) {
    const isF = rand() < 0.5;
    const first = isF ? pick(FIRST_F) : pick(FIRST_M);
    const middle = rand() < 0.65 ? pick(MID) : '';
    const last1 = pick(LAST);
    const last2 = rand() < 0.7 ? pick(LAST) : '';
    let nuip = '';

    do {
      nuip = String(1000000000 + Math.floor(rand() * 900000000));
    } while (usedNuips.has(nuip));
    usedNuips.add(nuip);

    const grade = (6 + Math.floor(rand() * 6)) as StudentDetail['grade'];
    const group = (1 + Math.floor(rand() * 4)) as StudentDetail['group'];
    const fullName = [first, middle, last1, last2].filter(Boolean).join(' ');
    const slug = `${first}.${last1}`.toLowerCase();
    const regDate = new Date(TODAY);
    regDate.setDate(regDate.getDate() - Math.floor(rand() * 1400));

    students.push({
      id: `SCF-${(10000 + i).toString(36).toUpperCase()}`,
      firstName: first,
      middleName: middle,
      lastName: last1,
      lastName2: last2,
      fullName,
      initials: `${first[0]}${last1[0]}`.toUpperCase(),
      nuip,
      grade,
      group,
      email: `${slug}@colegio.edu.co`,
      phone: `+57 3${10 + Math.floor(rand() * 50)} ${Math.floor(100 + rand() * 900)} ${Math.floor(
        1000 + rand() * 9000
      )}`,
      fingers: picks(FINGERS_POOL, 2 + Math.floor(rand() * 2)),
      active: rand() < 0.94,
      regDate,
    });
  }

  return students;
}

const STUDENTS = buildStudents();
const ATTENDANCE: StoredAttendance[] = [];

for (let dOffset = 0; dOffset < 14; dOffset++) {
  const day = new Date(TODAY);
  day.setDate(day.getDate() - dOffset);
  day.setHours(0, 0, 0, 0);

  const dow = day.getDay();
  if (dow === 0 || dow === 6) {
    continue;
  }

  STUDENTS.forEach((student) => {
    if (!student.active || rand() > 0.88) {
      return;
    }
    const minute = 50 + Math.floor(rand() * 45);
    let hour = 5;
    let min = minute;
    if (min >= 60) {
      hour = 6;
      min -= 60;
    }
    const arrived = new Date(day);
    arrived.setHours(hour, min, 0, 0);
    const timing = hour < 6 || (hour === 6 && min < 15) ? 'ontime' : 'late';

    ATTENDANCE.push({
      id: `${student.id}-${day.toISOString().slice(0, 10)}`,
      studentId: student.id,
      studentSnapshot: {
        fullName: student.fullName,
        initials: student.initials,
        grade: student.grade,
        group: student.group,
      },
      date: new Date(day),
      arrived,
      timing,
    });
  });
}

ATTENDANCE.sort((a, b) => b.arrived.getTime() - a.arrived.getTime());

export function getAllStudents(): StudentDetail[] {
  return STUDENTS.map((student) => ({ ...student, regDate: new Date(student.regDate), fingers: [...student.fingers] }));
}

export function getAttendanceForDate(date: Date): AttendanceEntry[] {
  return ATTENDANCE.filter((entry) => sameYMD(entry.date, date)).map(({ date: _date, ...entry }) => ({
    ...entry,
    arrived: new Date(entry.arrived),
    studentSnapshot: { ...entry.studentSnapshot },
  }));
}

export function getAttendanceHistoryFor(studentId: string, days: number): AttendanceHistoryEntry[] {
  const out: AttendanceHistoryEntry[] = [];
  for (let i = 0; i < days; i++) {
    const date = new Date(TODAY);
    date.setDate(date.getDate() - i);
    date.setHours(0, 0, 0, 0);
    const dow = date.getDay();
    if (dow === 0 || dow === 6) {
      continue;
    }
    const entry = ATTENDANCE.find((item) => item.studentId === studentId && sameYMD(item.date, date));
    out.push({
      date,
      entry: entry ? { arrived: new Date(entry.arrived), timing: entry.timing } : null,
    });
  }
  return out;
}

export function getStudentById(id: string): StudentDetail | undefined {
  const student = STUDENTS.find((item) => item.id === id);
  return student ? { ...student, regDate: new Date(student.regDate), fingers: [...student.fingers] } : undefined;
}
