import { useInterestStore } from '@/stores/interest.store';
import { InterestLifecycleStatus } from '@/lib/permissions/permissionEngine';

export class InterestRepository {
  public static getStatus(profileId: string): InterestLifecycleStatus {
    return useInterestStore.getState().getInterestStatus(profileId);
  }

  public static async sendInterest(profileId: string): Promise<void> {
    useInterestStore.getState().sendInterest(profileId);
  }

  public static async acceptInterest(profileId: string): Promise<void> {
    useInterestStore.getState().acceptInterest(profileId);
  }

  public static async declineInterest(profileId: string): Promise<void> {
    useInterestStore.getState().declineInterest(profileId);
  }

  public static async cancelInterest(profileId: string): Promise<void> {
    useInterestStore.getState().cancelInterest(profileId);
  }

  public static async blockProfile(profileId: string): Promise<void> {
    useInterestStore.getState().blockProfile(profileId);
  }
}
