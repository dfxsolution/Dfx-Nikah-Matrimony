export type RelationshipStatus = 
  | 'NO_INTEREST' 
  | 'INTEREST_SENT' 
  | 'INTEREST_RECEIVED' 
  | 'ACCEPTED' 
  | 'DECLINED' 
  | 'BLOCKED';

export interface RelationshipState {
  targetUserId: string;
  status: RelationshipStatus;
  lastUpdated: string; // ISO
  blockedBy?: string; // ID of the user who blocked
  permissions: {
    canMessage: boolean;
    canViewGallery: boolean;
    canViewContactInfo: boolean;
  };
}
