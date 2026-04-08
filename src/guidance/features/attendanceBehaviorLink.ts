export interface AttendanceInsight {
  studentId: string;
  studentName: string;
  absences: number;
  tardy: number;
  behaviorFlags: number;
  insight: string;
}

export const ATTENDANCE_INSIGHTS: AttendanceInsight[] = [
  {
    studentId: 'STU-001',
    studentName: 'Student User',
    absences: 0,
    tardy: 1,
    behaviorFlags: 0,
    insight: 'Strong attendance, stable behavior trend.',
  },
  {
    studentId: 'STU-002',
    studentName: 'Alex M.',
    absences: 1,
    tardy: 5,
    behaviorFlags: 2,
    insight: 'Tardiness correlates with disruptive entries.',
  },
  {
    studentId: 'STU-003',
    studentName: 'Jordan K.',
    absences: 3,
    tardy: 2,
    behaviorFlags: 4,
    insight: 'Absence clusters appear before high-risk incidents.',
  },
];
