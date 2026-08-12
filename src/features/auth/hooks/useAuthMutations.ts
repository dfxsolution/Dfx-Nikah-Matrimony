import { useMutation } from '@tanstack/react-query';
import { authService } from '../api/authService';
import { LoginRequest, RegisterRequest } from '../types';
import { useAuth, Role } from '@/providers/AuthProvider';
import { useOnboardingStore } from '@/features/onboarding/store/useOnboardingStore';

export function useLoginMutation() {
  const { login } = useAuth();
  
  return useMutation({
    mutationFn: (data: LoginRequest) => authService.login(data),
    onSuccess: (data) => {
      // Login does NOT call startOnboarding() — returning users retain their
      // existing onboarding status. The dashboard route guard will redirect them
      // to /onboarding if their onboardingStatus is not 'COMPLETED'.
      login(data.token, data.user.roles as Role[], {
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
        roles: data.user.roles as Role[],
      });
    },
  });
}

export function useRegisterMutation() {
  const { login } = useAuth();
  const startOnboarding = useOnboardingStore((state) => state.startOnboarding);

  return useMutation({
    mutationFn: (data: RegisterRequest) => authService.register(data),
    onSuccess: (data) => {
      // Mark onboarding as IN_PROGRESS BEFORE login() navigates.
      // This ensures the dashboard route guard correctly identifies this user
      // as needing onboarding on the very first navigation.
      // NOTE: This is frontend-only scaffolding. In production, the backend
      // register API response will include the user's onboarding/profile status.
      startOnboarding();

      login(
        data.token,
        data.user.roles as Role[],
        {
          id: data.user.id,
          name: data.user.name,
          email: data.user.email,
          roles: data.user.roles as Role[],
        },
        '/onboarding'
      );
    },
  });
}
