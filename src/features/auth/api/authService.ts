import { LoginRequest, RegisterRequest, AuthResponse } from '../types';
import { simulateLatency, simulateError } from '@/services/mockApi';
import { demoUser } from '@/lib/mock/users';
import { mockAdminUsers } from '@/lib/mock/mockAdminUsers';

export const authService = {
  async login(data: LoginRequest): Promise<AuthResponse> {
    if (data.email === 'error@example.com') {
      return simulateError(800, 'Invalid credentials');
    }
    
    // Check if matching mock admin account
    const matchedAdmin = mockAdminUsers.find(
      (u) => u.email.toLowerCase() === data.email.toLowerCase()
    );
    
    if (matchedAdmin) {
      return simulateLatency({
        token: `mock-jwt-token-${matchedAdmin.role.toLowerCase()}`,
        user: {
          id: matchedAdmin.id,
          email: matchedAdmin.email,
          name: matchedAdmin.name,
          roles: [matchedAdmin.role],
          isVerified: true,
        },
      }, 600);
    }
    
    return simulateLatency({
      token: 'mock-jwt-token-12345',
      user: {
        id: demoUser.id,
        email: data.email,
        name: demoUser.name,
        roles: ['USER'],
        isVerified: demoUser.isVerified,
      },
    }, 600);
  },

  async register(data: RegisterRequest): Promise<AuthResponse> {
    if (data.email === 'error@example.com') {
      return simulateError(800, 'Email already exists');
    }

    const newUserId = `usr-${Date.now().toString().slice(-5)}`;
    const newUserName = `${data.firstName} ${data.lastName}`;

    return simulateLatency({
      token: `mock-jwt-token-${newUserId}`,
      user: {
        id: newUserId,
        email: data.email,
        name: newUserName,
        roles: ['USER'],
        isVerified: false,
      },
    }, 600);
  }
};
