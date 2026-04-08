export interface ParentNotification {
  id: string;
  parentName: string;
  channel: 'sms' | 'email';
  message: string;
  acknowledged: boolean;
  sentAt: string;
}

export const PARENT_NOTIFICATIONS: ParentNotification[] = [
  {
    id: 'PN-1',
    parentName: 'Parent Guardian',
    channel: 'email',
    message: 'Behavior update: Student User received positive participation points.',
    acknowledged: true,
    sentAt: '2026-04-06 16:20',
  },
  {
    id: 'PN-2',
    parentName: 'Jordan K. Parent',
    channel: 'sms',
    message: 'Incident reviewed. Please acknowledge and schedule conference.',
    acknowledged: false,
    sentAt: '2026-04-05 11:10',
  },
];
