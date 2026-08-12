import { create } from 'zustand';

export interface MatchProfile {
  id: string;
  name: string;
  age: number;
  location: string;
  profession: string;
  education: string;
  sect: string;
  practiceLevel: string;
  photoUrl: string;
  compatibilityScore: number;
  verified: boolean;
  premium: boolean;
  bio?: string;
  whyRecommended?: string[];
}

interface MatchState {
  recommendations: MatchProfile[];
  compatibleMatches: MatchProfile[];
  nearbyMatches: MatchProfile[];
  premiumMatches: MatchProfile[];
  recentVisitors: MatchProfile[];
  likedProfiles: MatchProfile[];

  toggleLike: (profileId: string) => void;
}

const mockMatches: MatchProfile[] = [
  {
    id: '1',
    name: 'Omar Tariq',
    age: 30,
    location: 'London, UK',
    profession: 'Medical Doctor',
    education: 'MBBS',
    sect: 'Sunni',
    practiceLevel: 'Practicing',
    photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500&auto=format&fit=crop&q=80',
    compatibilityScore: 94,
    verified: true,
    premium: true,
    whyRecommended: ['Same religious practice (Sunni)', 'Similar education level (MBBS)', 'Shared family values'],
    bio: 'Assalamu Alaikum. Medical professional living in London. Looking for a righteous practicing Muslimah with family values.',
  },
  {
    id: '2',
    name: 'Zayd Ibrahim',
    age: 28,
    location: 'Dubai, UAE',
    profession: 'Software Engineer',
    education: 'M.Sc Computer Science',
    sect: 'Sunni',
    practiceLevel: 'Practicing',
    photoUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=500&auto=format&fit=crop&q=80',
    compatibilityScore: 92,
    verified: true,
    premium: true,
    whyRecommended: ['Shared career in technology', 'Sunni Practicing', 'Open to relocation'],
    bio: 'Software engineer passionate about building impactful technology and leading a balanced Islamic life.',
  },
  {
    id: '3',
    name: 'Yusuf Ali',
    age: 31,
    location: 'Dubai, UAE',
    profession: 'Tech Entrepreneur',
    education: 'B.Sc Engineering',
    sect: 'Sunni',
    practiceLevel: 'Practicing',
    photoUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=500&auto=format&fit=crop&q=80',
    compatibilityScore: 88,
    verified: true,
    premium: true,
    whyRecommended: ['Sunni Practicing', 'Entrepreneurial mindset', 'High compatibility'],
    bio: 'Founder of a digital health startup. Value family, honesty, and continuous learning.',
  },
];

export const useMatchStore = create<MatchState>((set) => ({
  recommendations: mockMatches,
  compatibleMatches: mockMatches,
  nearbyMatches: [mockMatches[1], mockMatches[2]],
  premiumMatches: [mockMatches[0], mockMatches[1]],
  recentVisitors: [mockMatches[2]],
  likedProfiles: [],

  toggleLike: (profileId) =>
    set((state) => {
      const exists = state.likedProfiles.some((p) => p.id === profileId);
      if (exists) {
        return { likedProfiles: state.likedProfiles.filter((p) => p.id !== profileId) };
      } else {
        const found = state.recommendations.find((p) => p.id === profileId);
        return found ? { likedProfiles: [...state.likedProfiles, found] } : state;
      }
    }),
}));
