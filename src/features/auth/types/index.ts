import { z } from 'zod';
import { loginSchema, registerSchema } from '@/lib/validations/auth';

export type LoginRequest = z.infer<typeof loginSchema>;
export type RegisterRequest = z.infer<typeof registerSchema>;

export interface AuthResponse {
  token: string;
  user: {
    id: string;
    email: string;
    name: string;
    roles: string[];
    isVerified: boolean;
  };
}
