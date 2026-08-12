export interface MatchProfile {
  id: string;
  name: string;
  age: number;
  location: { city: string; country: string };
  profession: string;
  avatar: string;
  coverImage?: string;
  photos: string[];
  compatibilityScore: number;
  isPremium: boolean;
  isVerified: boolean;
  sect: string;
  education: string;
  about: string;
  religiousPractice?: string;
  isOnline?: boolean;
  lastActive?: string;
  gender: 'male' | 'female';
}

export const mockMatches: MatchProfile[] = [
  {
    id: "m_001",
    name: "Zayd Ibrahim",
    age: 28,
    location: { city: "Dubai", country: "UAE" },
    profession: "Software Engineer",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=400&auto=format&fit=crop",
    coverImage: "https://images.unsplash.com/photo-1533154683836-84ea7a0bc310?q=80&w=1600&auto=format&fit=crop",
    photos: [
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=400&auto=format&fit=crop"
    ],
    compatibilityScore: 92,
    isPremium: true,
    isVerified: true,
    sect: "Sunni",
    religiousPractice: "Practicing",
    education: "BSc Computer Science",
    about: "I'm a software engineer who values family, faith, and continuous growth. I strive to balance my modern professional lifestyle with my daily prayers and devotion to Deen. Looking for a partner who shares these values.",
    isOnline: true,
    gender: "male",
  },
  {
    id: "m_002",
    name: "Aisha Al-Hashimi",
    age: 26,
    location: { city: "Abu Dhabi", country: "UAE" },
    profession: "UX Designer",
    avatar: "https://images.unsplash.com/photo-1609357605129-26f69add5d6e?q=80&w=400&auto=format&fit=crop",
    coverImage: "https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=1600&auto=format&fit=crop",
    photos: [
      "https://images.unsplash.com/photo-1609357605129-26f69add5d6e?q=80&w=400&auto=format&fit=crop"
    ],
    compatibilityScore: 95,
    isPremium: true,
    isVerified: true,
    sect: "Sunni",
    religiousPractice: "Practicing",
    education: "Master of Design",
    about: "Salam, I am a creative soul working as a senior designer. I wearing proper hijab and strive to keep Islamic priorities first in my career and personal life. Looking for an intentional partner who values character.",
    isOnline: true,
    gender: "female",
  },
  {
    id: "m_003",
    name: "Omar Tariq",
    age: 30,
    location: { city: "London", country: "UK" },
    profession: "Medical Doctor",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=400&auto=format&fit=crop",
    coverImage: "https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=1600&auto=format&fit=crop",
    photos: [
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=400&auto=format&fit=crop"
    ],
    compatibilityScore: 85,
    isPremium: false,
    isVerified: true,
    sect: "Sunni",
    religiousPractice: "Practicing",
    education: "MBBS",
    about: "Working as a medical professional in London. My work keeps me busy, but family and prayers are always my priority. I enjoy reading, exploring history, and charity work.",
    lastActive: "2 hours ago",
    gender: "male",
  },
  {
    id: "m_004",
    name: "Yasmin Khan",
    age: 24,
    location: { city: "Manchester", country: "UK" },
    profession: "Clinical Pharmacist",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=400&auto=format&fit=crop",
    coverImage: "https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=1600&auto=format&fit=crop",
    photos: [
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=400&auto=format&fit=crop"
    ],
    compatibilityScore: 89,
    isPremium: true,
    isVerified: true,
    sect: "Sunni",
    religiousPractice: "Practicing",
    education: "PharmD",
    about: "Family-oriented, calm, and practicing. I enjoy baking, volunteering at my local Islamic center, and studying Islamic jurisprudence. Seeking a supportive husband who is honest and warm.",
    isOnline: true,
    gender: "female",
  },
  {
    id: "m_005",
    name: "Tariq Hasan",
    age: 27,
    location: { city: "Birmingham", country: "UK" },
    profession: "Financial Analyst",
    avatar: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?q=80&w=400&auto=format&fit=crop",
    coverImage: "https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=1600&auto=format&fit=crop",
    photos: [
      "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?q=80&w=400&auto=format&fit=crop"
    ],
    compatibilityScore: 78,
    isPremium: true,
    isVerified: false,
    sect: "Sunni",
    religiousPractice: "Practicing",
    education: "MSc Finance",
    about: "Ambitious but grounded. I love traveling, reading biographies, and spending quality time with my parents and siblings. Looking to start an intentional matrimonial connection.",
    isOnline: true,
    gender: "male",
  },
  {
    id: "m_006",
    name: "Miriam Farooq",
    age: 25,
    location: { city: "Toronto", country: "Canada" },
    profession: "Corporate Attorney",
    avatar: "https://images.unsplash.com/photo-1607746882042-944635dfe10e?q=80&w=400&auto=format&fit=crop",
    coverImage: "https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=1600&auto=format&fit=crop",
    photos: [
      "https://images.unsplash.com/photo-1607746882042-944635dfe10e?q=80&w=400&auto=format&fit=crop"
    ],
    compatibilityScore: 91,
    isPremium: false,
    isVerified: true,
    sect: "Sunni",
    religiousPractice: "Practicing",
    education: "Juris Doctor",
    about: "Alhamdulillah, I strive to practice my faith in every walk of life. I enjoy classical literature, Islamic art, and coffee. Looking for a partner who is intellectual, kind, and values family ties.",
    lastActive: "1 hour ago",
    gender: "female",
  },
  {
    id: "m_007",
    name: "Yusuf Ali",
    age: 31,
    location: { city: "Dubai", country: "UAE" },
    profession: "Tech Entrepreneur",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=400&auto=format&fit=crop",
    coverImage: "https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=1600&auto=format&fit=crop",
    photos: [
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=400&auto=format&fit=crop"
    ],
    compatibilityScore: 88,
    isPremium: true,
    isVerified: true,
    sect: "Sunni",
    religiousPractice: "Practicing",
    education: "MBA",
    about: "Born in London, currently managing my startup in Dubai. Grounded, family-oriented, and deeply committed to studying Islamic history. Seeking an elegant and practicing partner.",
    lastActive: "1 day ago",
    gender: "male",
  },
  {
    id: "m_008",
    name: "Fatima Noor",
    age: 28,
    location: { city: "Riyadh", country: "Saudi Arabia" },
    profession: "Pediatrician",
    avatar: "https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?q=80&w=400&auto=format&fit=crop",
    coverImage: "https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=1600&auto=format&fit=crop",
    photos: [
      "https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?q=80&w=400&auto=format&fit=crop"
    ],
    compatibilityScore: 94,
    isPremium: true,
    isVerified: true,
    sect: "Sunni",
    religiousPractice: "Practicing",
    education: "Doctor of Medicine",
    about: "Salam, I spend my days caring for little ones. I enjoy studying Arabic, calligraphy, and nature walks. Seeking a partner who is gentle-natured, practicing, and holds strong family values.",
    isOnline: true,
    gender: "female",
  }
];
