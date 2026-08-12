export interface SubscriptionPlanDTO {
  id: string;
  name: 'FREE' | 'GOLD' | 'PLATINUM';
  priceMonthly: number;
  priceYearly: number;
  features: string[];
  maxInterestsPerDay: number;
  directMessaging: boolean;
  profileBoost: boolean;
}

export interface SubscriberDTO {
  id: string;
  userId: string;
  userName: string;
  planId: string;
  startDate: string;
  expiryDate: string;
  autoRenew: boolean;
  status: 'ACTIVE' | 'CANCELLED' | 'EXPIRED';
}
