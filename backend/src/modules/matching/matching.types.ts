export interface MatchProfileResponse {
  id: string;
  name: string;
  age: number | null;
  height: number | null;
  location: { city: string | null; country: string | null };
  profession: string | null;
  education: string | null;
  sect: string | null;
  religiousPractice: string | null;
  isPremium: boolean;
  isVerified: boolean;
  isOnline: boolean;
  lastActive: string | null;
  compatibilityScore: number;
  photos: string[];
  mutualInterests: string[];
  about: string | null;
}

export interface MatchFeedResponse {
  data: MatchProfileResponse[];
  nextCursor: string | null;
  total: number;
}

export interface FeedFilters {
  verifiedOnly?: boolean;
  premiumOnly?: boolean; // documented no-op placeholder — Subscriptions checkpoint not built yet
  onlineOnly?: boolean; // documented no-op placeholder — no presence tracking exists yet
  ageRange?: [number, number];
  sect?: string;
  practice?: string;
  location?: string;
  sortBy?: 'best' | 'active' | 'newest';
}
