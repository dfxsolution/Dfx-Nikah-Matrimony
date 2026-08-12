export type EventType = 
  | 'INTEREST_RECEIVED'
  | 'INTEREST_ACCEPTED'
  | 'INTEREST_DECLINED'
  | 'NEW_MATCH'
  | 'PROFILE_VIEWED'
  | 'MESSAGE_RECEIVED'
  | 'SYSTEM_ANNOUNCEMENT'
  | 'PAYMENT_SUCCESS';

export interface BaseEvent {
  id: string;
  type: EventType;
  timestamp: string;
  payload: Record<string, unknown>;
}

export interface DomainEvent extends BaseEvent {
  payload: {
    actorId?: string;
    targetUserId: string;
    resourceId?: string;
    metadata?: Record<string, Record<string, unknown>>;
  };
}
