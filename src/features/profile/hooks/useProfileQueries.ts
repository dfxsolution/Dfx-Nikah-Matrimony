import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { profileService, MyProfileData } from '../api/profileService';
import { FullProfileFormValues } from '@/features/profile-forms/schemas';

export function useMyProfile() {
  return useQuery({
    queryKey: ['myProfile'],
    queryFn: () => profileService.getMyProfile(),
  });
}

export function usePublicProfile(id: string) {
  return useQuery({
    queryKey: ['publicProfile', id],
    queryFn: () => profileService.getPublicProfile(id),
    enabled: !!id,
  });
}

export function useUpdateProfileSection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ 
      section, 
      data 
    }: { 
      section: 'basic' | 'islamic' | 'personal' | 'professional' | 'family' | 'lifestyle' | 'about' | 'privacy', 
      data: Partial<FullProfileFormValues> 
    }) => profileService.updateSection(section, data),
    
    // Optimistic Updates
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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myProfile'] });
    },
  });
}
