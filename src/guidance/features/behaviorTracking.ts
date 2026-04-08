export interface BehaviorEntry {
  id: string;
  studentId: string;
  studentName: string;
  type: 'positive' | 'negative';
  category: string;
  notes: string;
  pointsDelta: number;
  date: string;
}

export const BEHAVIOR_LOGS: BehaviorEntry[] = [
  {
    id: 'B-100',
    studentId: 'STU-001',
    studentName: 'Student User',
    type: 'positive',
    category: 'Participation',
    notes: 'Led discussion and helped teammates.',
    pointsDelta: 8,
    date: '2026-04-06',
  },
  {
    id: 'B-101',
    studentId: 'STU-003',
    studentName: 'Jordan K.',
    type: 'negative',
    category: 'Bullying',
    notes: 'Reported verbal bullying in hallway.',
    pointsDelta: -20,
    date: '2026-04-05',
  },
  {
    id: 'B-102',
    studentId: 'STU-002',
    studentName: 'Alex M.',
    type: 'negative',
    category: 'Tardiness',
    notes: 'Late arrival for three consecutive days.',
    pointsDelta: -6,
    date: '2026-04-04',
  },
];
