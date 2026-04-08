export interface StudentPoints {
  studentId: string;
  studentName: string;
  points: number;
  badges: string[];
}

export const STUDENT_POINTS: StudentPoints[] = [
  { studentId: 'STU-001', studentName: 'Student User', points: 96, badges: ['Kindness Star'] },
  { studentId: 'STU-002', studentName: 'Alex M.', points: 72, badges: ['Participation Boost'] },
  { studentId: 'STU-003', studentName: 'Jordan K.', points: 44, badges: ['Recovery Goal'] },
];

export const REWARDS: string[] = [
  'Recognition Certificate',
  'Priority Club Slot',
  'Positive Conduct Badge',
];
