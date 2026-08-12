import { useQuery } from '@tanstack/react-query';
import { relationshipService } from '../api/relationshipService';

export function useRelationshipStatus(targetUserId: string | null) {
  return useQuery({
    queryKey: ['relationship', targetUserId],
    queryFn: () => targetUserId ? relationshipService.getStatus(targetUserId) : null,
    enabled: !!targetUserId,
    staleTime: 1000 * 60, // Cache for 1 minute
  });
}
