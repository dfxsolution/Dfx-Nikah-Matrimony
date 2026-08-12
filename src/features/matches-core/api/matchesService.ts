import { MatchFeedRequest, MatchFeedResponse, MatchProfile } from '../types';
import { mockMatches } from '@/lib/mock/matches';
import { demoUser } from '@/lib/mock/users';

// Hand-curated premium adult matrimonial profiles with stable unique IDs
const MOCK_MATCHES: MatchProfile[] = mockMatches.map((m) => ({
  id: m.id,
  name: m.name,
  age: m.age,
  height: 175,
  location: m.location,
  profession: m.profession,
  education: m.education,
  sect: m.sect,
  religiousPractice: m.religiousPractice || "Practicing",
  isPremium: m.isPremium,
  isVerified: m.isVerified,
  isOnline: m.isOnline || false,
  lastActive: m.lastActive || new Date().toISOString(),
  compatibilityScore: m.compatibilityScore || 90,
  photos: m.photos && m.photos.length > 0 ? m.photos : [m.avatar],
  mutualInterests: ["Islamic Ethics", "Family Orientation", "Travel & Culture"],
  gender: m.gender,
  about: m.about,
}));

export const matchesService = {
  async getFeed(req: MatchFeedRequest): Promise<MatchFeedResponse> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const limit = req.limit || 10;
        const startIndex = req.cursor ? parseInt(req.cursor, 10) : 0;
        
        // 1. FILTERING pipeline: Match Gender Preference from Session User (Requirement 5 & 10)
        let filteredMatches = MOCK_MATCHES.filter(
          m => m.gender === demoUser.partnerGender
        );

        // 2. Verified Filter
        if (req.filters?.verifiedOnly) {
          filteredMatches = filteredMatches.filter(m => m.isVerified);
        }

        // 3. Premium Filter
        if (req.filters?.premiumOnly) {
          filteredMatches = filteredMatches.filter(m => m.isPremium);
        }

        // 4. Online Filter
        const onlineFilter = req.filters?.onlineNow || req.filters?.onlineOnly;
        if (onlineFilter) {
          filteredMatches = filteredMatches.filter(m => m.isOnline);
        }

        // 5. Age Range Filter
        if (req.filters?.ageRange) {
          const [minAge, maxAge] = req.filters.ageRange;
          filteredMatches = filteredMatches.filter(m => m.age >= minAge && m.age <= maxAge);
        }

        // 6. Sect Filter
        if (req.filters?.sect && req.filters.sect !== 'any') {
          filteredMatches = filteredMatches.filter(
            m => m.sect.toLowerCase() === req.filters!.sect!.toLowerCase()
          );
        }

        // 7. Religious Practice Filter
        const practiceFilter = req.filters?.practice || req.filters?.religiousPractice;
        if (practiceFilter && practiceFilter !== 'any') {
          filteredMatches = filteredMatches.filter(
            m => m.religiousPractice.toLowerCase() === practiceFilter.toLowerCase()
          );
        }

        // 8. Location Filter
        if (req.filters?.location) {
          const locQuery = req.filters.location.toLowerCase();
          filteredMatches = filteredMatches.filter(
            m => m.location.city.toLowerCase().includes(locQuery) || 
                 m.location.country.toLowerCase().includes(locQuery)
          );
        }

        // 9. SORTING Pipeline
        const sortType = req.filters?.sortBy || 'best';
        if (sortType === 'best' || sortType === 'compatibility') {
          filteredMatches = [...filteredMatches].sort(
            (a, b) => (b.compatibilityScore || 0) - (a.compatibilityScore || 0)
          );
        } else if (sortType === 'active') {
          filteredMatches = [...filteredMatches].sort(
            (a, b) => (b.isOnline ? 1 : 0) - (a.isOnline ? 1 : 0)
          );
        } else if (sortType === 'newest') {
          filteredMatches = [...filteredMatches].sort(
            (a, b) => b.age - a.age
          );
        }

        const paginated = filteredMatches.slice(startIndex, startIndex + limit);
        const nextCursor = startIndex + limit < filteredMatches.length ? (startIndex + limit).toString() : null;

        resolve({
          data: paginated,
          nextCursor,
          total: filteredMatches.length
        });
      }, 500);
    });
  },

  async getRecommendations(): Promise<MatchProfile[]> {
    return new Promise((resolve) => {
      setTimeout(() => {
        // Recommendations also filters based on user's partner preference gender (Requirement 5)
        const filtered = MOCK_MATCHES.filter(
          m => m.gender === demoUser.partnerGender && m.compatibilityScore && m.compatibilityScore > 85
        );
        resolve(filtered.slice(0, 5));
      }, 500);
    });
  },

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async sendInterest(matchId: string): Promise<boolean> {
    return new Promise((resolve) => setTimeout(() => resolve(true), 300));
  },

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async toggleShortlist(matchId: string): Promise<boolean> {
    return new Promise((resolve) => setTimeout(() => resolve(true), 300));
  }
};
