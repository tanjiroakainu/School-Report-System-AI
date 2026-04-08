import type { Account } from './types';

/** MVP seed users — single login; registration adds students only. */
export const SEED_ACCOUNTS: readonly Account[] = [
  {
    email: 'guidance@gmail.com',
    password: 'guidance123',
    role: 'guidance',
    name: 'Guidance Officer',
  },
  {
    email: 'admin@gmail.com',
    password: 'admin123',
    role: 'admin',
    name: 'System Admin',
  },
  {
    email: 'student@gmail.com',
    password: 'student',
    role: 'student',
    name: 'Student User',
  },
];
