export interface IncidentReport {
  id: string;
  reporter: string;
  studentName: string;
  location: string;
  dateTime: string;
  evidence: string[];
  status: 'pending' | 'reviewed' | 'resolved';
}

export const INCIDENT_REPORTS: IncidentReport[] = [
  {
    id: 'IR-300',
    reporter: 'Guidance Officer',
    studentName: 'Jordan K.',
    location: 'Hallway',
    dateTime: '2026-04-05 10:30',
    evidence: ['hallway-camera.jpg', 'statement.pdf'],
    status: 'reviewed',
  },
  {
    id: 'IR-301',
    reporter: 'Guidance Officer',
    studentName: 'Alex M.',
    location: 'Classroom 9-Ruby',
    dateTime: '2026-04-06 08:10',
    evidence: ['attendance-log.csv'],
    status: 'pending',
  },
];
