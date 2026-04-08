export interface DisciplineRecord {
  studentId: string;
  studentName: string;
  warnings: number;
  sanction: 'none' | 'detention' | 'suspension';
  escalation: string;
}

export const DISCIPLINE_RECORDS: DisciplineRecord[] = [
  {
    studentId: 'STU-001',
    studentName: 'Student User',
    warnings: 0,
    sanction: 'none',
    escalation: 'No escalation required.',
  },
  {
    studentId: 'STU-002',
    studentName: 'Alex M.',
    warnings: 2,
    sanction: 'detention',
    escalation: 'Next offense auto-escalates to parent conference.',
  },
  {
    studentId: 'STU-003',
    studentName: 'Jordan K.',
    warnings: 4,
    sanction: 'suspension',
    escalation: 'Escalated from repeated bullying incidents.',
  },
];
