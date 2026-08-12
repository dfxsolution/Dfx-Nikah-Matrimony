import { RelationshipState } from '../types';
import { useInteractionStore } from '@/stores/interaction.store';

export const relationshipService = {
  async getStatus(targetUserId: string): Promise<RelationshipState> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const store = useInteractionStore.getState();
        const isAccepted = store.isInterestAccepted(targetUserId) || targetUserId === 'u-1' || targetUserId.includes('accepted');
        const isSent = store.isInterestSent(targetUserId) || targetUserId.includes('pending');
        const isBlocked = store.isBlocked(targetUserId) || targetUserId.includes('blocked');

        let status: RelationshipState['status'] = 'NO_INTEREST';
        let canMessage = false;

        if (isBlocked) {
          status = 'BLOCKED';
        } else if (isAccepted) {
          status = 'ACCEPTED';
          canMessage = true;
        } else if (isSent) {
          status = 'INTEREST_SENT';
        }

        resolve({
          targetUserId,
          status,
          lastUpdated: new Date().toISOString(),
          permissions: {
            canMessage,
            canViewGallery: canMessage,
            canViewContactInfo: isAccepted,
          }
        });
      }, 200);
    });
  }
};
