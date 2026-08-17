import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/providers/AuthProvider';
import { profileService, MyProfileData } from '../api/profileService';
import { FullProfileFormValues } from '@/features/profile-forms/schemas';
import { ProfileSection } from '../api/profileApi';

export function useMyProfile() {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: ['myProfile'],
    queryFn: () => profileService.getMyProfile(),
    enabled: isAuthenticated,
  });
}

export function useUpdateProfileSection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      section,
      data
    }: {
      section: ProfileSection,
      data: Partial<FullProfileFormValues>
    }) => profileService.updateSection(section, data),

    // Optimistic Updates — the edited fields show immediately; completionScore
    // is only ever taken from the backend's response (see onSuccess), never
    // guessed client-side.
    onMutate: async ({ data }) => {
      await queryClient.cancelQueries({ queryKey: ['myProfile'] });

      const previousProfile = queryClient.getQueryData<MyProfileData>(['myProfile']);

      if (previousProfile) {
        queryClient.setQueryData<MyProfileData>(['myProfile'], {
          ...previousProfile,
          ...data,
        });
      }

      return { previousProfile };
    },
    onError: (err, _variables, context) => {
      if (context?.previousProfile) {
        queryClient.setQueryData(['myProfile'], context.previousProfile);
      }
    },
    onSuccess: (result) => {
      // Merge the backend-authoritative completionScore into the cache
      // immediately (in addition to the invalidation below), so any screen
      // reading it doesn't wait for a full refetch to show the real value.
      const current = queryClient.getQueryData<MyProfileData>(['myProfile']);
      if (current) {
        queryClient.setQueryData<MyProfileData>(['myProfile'], {
          ...current,
          completionScore: result.completionScore,
        });
      }
      queryClient.invalidateQueries({ queryKey: ['myProfile'] });
    },
  });
}

export function useUploadProfilePhoto() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: File) => profileService.uploadPhoto(file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myProfile'] });
    },
  });
}
