export interface StudentProfile {
  id: string;
  name: string;
  grade: string;
  section: string;
  riskLevel: 'low' | 'medium' | 'high';
}

export const STUDENT_PROFILES: StudentProfile[] = [
  { id: 'STU-001', name: 'Student User', grade: '9', section: 'Ruby', riskLevel: 'low' },
  { id: 'STU-002', name: 'Alex M.', grade: '10', section: 'Garnet', riskLevel: 'medium' },
  { id: 'STU-003', name: 'Jordan K.', grade: '8', section: 'Crimson', riskLevel: 'high' },
];
