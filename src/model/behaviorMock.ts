/** MVP mock data for behavior views (no backend). */
export interface BehaviorIncident {
  id: string;
  student: string;
  summary: string;
  severity: 'low' | 'medium' | 'high';
  date: string;
  status: 'open' | 'resolved' | 'follow-up';
}

export const MOCK_INCIDENTS: BehaviorIncident[] = [
  {
    id: '1',
    student: 'Student User',
    summary: 'Late arrival pattern — 3 occurrences this week',
    severity: 'low',
    date: '2026-04-02',
    status: 'follow-up',
  },
  {
    id: '2',
    student: 'Student User',
    summary: 'Positive: helped peer during group work',
    severity: 'low',
    date: '2026-04-05',
    status: 'resolved',
  },
  {
    id: '3',
    student: 'Alex M.',
    summary: 'Disruption during assembly',
    severity: 'medium',
    date: '2026-04-06',
    status: 'open',
  },
];
