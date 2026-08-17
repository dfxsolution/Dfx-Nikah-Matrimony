import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/providers/AuthProvider';
import { getAuthToken } from '@/lib/api/getAuthToken';
import {
  superAdminApi,
  CreateAdminInput,
  UpdateAdminInput,
  UpdateFeatureFlagInput,
  UpdateBusinessSettingsInput,
} from '../api/superAdminApi';

function requireToken(): string {
  const token = getAuthToken();
  if (!token) throw new Error('Not authenticated');
  return token;
}

export function useSuperAdminStats() {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: ['superAdminStats'],
    queryFn: () => superAdminApi.getStats(requireToken()),
    enabled: isAuthenticated,
  });
}

export function useSuperAdminAdmins(query: { page?: number; pageSize?: number } = {}) {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: ['superAdminAdmins', query],
    queryFn: () => superAdminApi.listAdmins(requireToken(), query),
    enabled: isAuthenticated,
  });
}

export function useCreateAdmin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateAdminInput) => superAdminApi.createAdmin(requireToken(), input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['superAdminAdmins'] }),
  });
}

export function useUpdateAdmin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateAdminInput }) => superAdminApi.updateAdmin(requireToken(), id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['superAdminAdmins'] }),
  });
}

export function useDeactivateAdmin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => superAdminApi.deactivateAdmin(requireToken(), id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['superAdminAdmins'] }),
  });
}

export function useSuperAdminPermissions() {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: ['superAdminPermissions'],
    queryFn: () => superAdminApi.getPermissions(requireToken()),
    enabled: isAuthenticated,
  });
}

export function useSuperAdminFeatureFlags() {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: ['superAdminFeatureFlags'],
    queryFn: () => superAdminApi.listFeatureFlags(requireToken()),
    enabled: isAuthenticated,
  });
}

export function useUpdateFeatureFlag() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateFeatureFlagInput) => superAdminApi.updateFeatureFlag(requireToken(), input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['superAdminFeatureFlags'] }),
  });
}

export function useSuperAdminBusinessSettings() {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: ['superAdminBusinessSettings'],
    queryFn: () => superAdminApi.getBusinessSettings(requireToken()),
    enabled: isAuthenticated,
  });
}

export function useUpdateBusinessSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateBusinessSettingsInput) => superAdminApi.updateBusinessSettings(requireToken(), input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['superAdminBusinessSettings'] }),
  });
}
