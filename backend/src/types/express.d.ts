import { AuthScope } from '../modules/auth/auth.types';

declare global {
  namespace Express {
    interface Request {
      /** Populated by requireAuth after verifying the bearer JWT against Supabase Auth. */
      authUser?: {
        id: string;
        email: string;
        accessToken: string;
        scopes: AuthScope[];
      };
    }
  }
}

export {};
