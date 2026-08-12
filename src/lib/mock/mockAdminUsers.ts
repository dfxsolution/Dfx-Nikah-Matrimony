export interface MockAdminUser {
  id: string;
  email: string;
  name: string;
  role: 'ADMIN' | 'SUPER_ADMIN';
  avatar?: string;
}

export const mockAdminUsers: MockAdminUser[] = [
  {
    id: 'admin-1',
    email: 'admin@dfxnikah.com',
    name: 'Business Admin Operations',
    role: 'ADMIN',
  },
  {
    id: 'super-1',
    email: 'superadmin@dfxnikah.com',
    name: 'Super Admin Platform Engineer',
    role: 'SUPER_ADMIN',
  },
];
