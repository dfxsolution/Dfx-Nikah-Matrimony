import { Filters } from '../store/useFilterStore';

export interface MatchProfile {
  id: string;
  name: string;
  age: number;
  height: number; // cm
  location: {
    city: string;
    country: string;
  };
  profession: string;
  education: string;
  sect: string;
  religiousPractice: string;
  isPremium: boolean;
  isVerified: boolean;
  isOnline: boolean;
  lastActive: string; // ISO date string
  compatibilityScore?: number; // 0-100
  aiRecommendationReason?: string;
  photos: string[]; // URLs
  mutualInterests?: string[];
  gender?: 'male' | 'female';
  about?: string;
}

export interface MatchFeedRequest {
  cursor?: string;
  limit?: number;
  filters?: Filters; // Configuration-driven filters
}

export interface MatchFeedResponse {
  data: MatchProfile[];
  nextCursor: string | null;
  total?: number;
}

export interface DashboardSummary {
  profileHealthScore: number;
  recentVisitorsCount: number;
  pendingRequestsCount: number;
  todaysMatchesCount: number;
  hasPremium: boolean;
  alerts: Array<{
    id: string;
    type: 'warning' | 'info' | 'success';
    message: string;
    actionLink?: string;
  }>;
}
