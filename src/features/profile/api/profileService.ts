import { FullProfileFormValues } from '@/features/profile-forms/schemas';
import { MatchProfile } from '@/features/matches-core/types';
import { demoUser } from '@/lib/mock/users';

export interface MyProfileData extends FullProfileFormValues {
  id: string;
  email: string;
  completionScore: number;
  photos: string[];
  isVerified: boolean;
  isPremium: boolean;
  lastActive: string;
}

// Mock initial data populated from demoUser to maintain global user consistency
const MOCK_MY_PROFILE: MyProfileData = {
  id: demoUser.id,
  email: demoUser.email,
  gender: 'female',
  dateOfBirth: '2000-05-15', // Matches age 26 in 2026
  maritalStatus: 'never_married',
  hasChildren: false,
  sect: 'sunni',
  prayerFrequency: 'always',
  religiousPractice: 'practicing',
  revert: false,
  height: 168,
  weight: 55,
  languages: ['English', 'Urdu'],
  educationLevel: demoUser.education,
  profession: demoUser.profession,
  aboutMe: demoUser.about,
  partnerPreferences: 'Looking for a grounded and family-oriented partner who values Deen compatibility and respects personal growth.',
  profileVisibility: 'members',
  photoVisibility: 'members',
  showOnlineStatus: true,
  smoking: false,
  relocation: true,
  completionScore: demoUser.profileCompletion,
  photos: [
    demoUser.avatar,
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=400&auto=format&fit=crop'
  ],
  isVerified: demoUser.isVerified,
  isPremium: demoUser.isPremium,
  lastActive: new Date().toISOString(),
};

import { mockMatches } from '@/lib/mock/matches';

export const profileService = {
  async getMyProfile(): Promise<MyProfileData> {
    return new Promise((resolve) => setTimeout(() => resolve(MOCK_MY_PROFILE), 300));
  },

  async getPublicProfile(id: string): Promise<MatchProfile | null> {
    return new Promise((resolve) => setTimeout(() => {
      if (!id) {
        resolve(null);
        return;
      }

      // 1. Exact ID match (Primary)
      let found = mockMatches.find(m => m.id === id || m.id.toLowerCase() === id.toLowerCase());

      // 2. Deterministic Legacy Route Alias Resolution (Backward Compatibility)
      if (!found) {
        if (id === 'match-0' || id === 'rec-1' || id === '1') {
          found = mockMatches.find(m => m.id === 'm_001');
        } else if (id === 'match-7' || id === 'rec-2' || id === '2') {
          found = mockMatches.find(m => m.id === 'm_002');
        } else if (id === 'match-3' || id === 'match-8' || id === 'top-1' || id === '3') {
          found = mockMatches.find(m => m.id === 'm_003');
        } else if (id === 'match-4' || id === 'rec-3' || id === '4') {
          found = mockMatches.find(m => m.id === 'm_004');
        }
      }

      if (found) {
        resolve({
          id: found.id,
          name: found.name,
          age: found.age,
          height: 175,
          location: found.location,
          profession: found.profession,
          education: found.education,
          sect: found.sect,
          religiousPractice: found.religiousPractice || 'Practicing Deen',
          isPremium: found.isPremium,
          isVerified: found.isVerified,
          isOnline: found.isOnline || false,
          lastActive: found.lastActive || '2 hours ago',
          photos: found.photos && found.photos.length > 0 ? found.photos : [found.avatar],
          about: found.about || 'Practicing Muslim dedicated to Deen, family values, and personal growth.',
          compatibilityScore: found.compatibilityScore || 92,
          mutualInterests: ['Islamic Ethics', 'Family Orientation', 'Higher Education', 'Travel & Culture']
        } as MatchProfile);
      } else {
        resolve(null);
      }
    }, 200));
  },

  async updateSection(
    section: 'basic' | 'islamic' | 'personal' | 'professional' | 'family' | 'lifestyle' | 'about' | 'privacy',
    data: Partial<FullProfileFormValues>
  ): Promise<boolean> {
    return new Promise((resolve) => {
      setTimeout(() => {
        console.log(`PATCH /api/profile/${section}`, data);
        // Merge updates locally
        Object.assign(MOCK_MY_PROFILE, data);
        resolve(true);
      }, 400);
    });
  },

  async uploadPhoto(file: File): Promise<{ url: string }> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const url = URL.createObjectURL(file);
        MOCK_MY_PROFILE.photos.push(url);
        resolve({ url });
      }, 800);
    });
  },
  async deletePhoto(url: string): Promise<boolean> {
    return new Promise((resolve) => {
      setTimeout(() => {
        MOCK_MY_PROFILE.photos = MOCK_MY_PROFILE.photos.filter(p => p !== url);
        resolve(true);
      }, 300);
    });
  },

  async setPrimaryPhoto(url: string): Promise<boolean> {
    return new Promise((resolve) => {
      setTimeout(() => {
        MOCK_MY_PROFILE.photos = [url, ...MOCK_MY_PROFILE.photos.filter(p => p !== url)];
        resolve(true);
      }, 300);
    });
  }
};
