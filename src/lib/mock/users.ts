export interface User {
  id: string;
  name: string;
  firstName: string;
  email: string;
  avatar: string;
  coverImage: string;
  isPremium: boolean;
  isVerified: boolean;
  profileCompletion: number;
  age: number;
  location: string;
  profession: string;
  sect: string;
  education: string;
  about: string;
  blurPhotos: boolean;
  gender: 'male' | 'female';
  partnerGender: 'male' | 'female';
}

export const demoUser: User = {
  id: "usr_1001",
  name: "Ayesha Rahman",
  firstName: "Ayesha",
  email: "ayesha.rahman@example.com",
  avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=400&auto=format&fit=crop",
  coverImage: "https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=1600&auto=format&fit=crop",
  isPremium: true,
  isVerified: true,
  profileCompletion: 95,
  age: 26,
  location: "London, UK",
  profession: "Architect",
  sect: "Sunni",
  education: "Master's Degree",
  about: "Alhamdulillah, I am a family-oriented individual who balances modern professional life with traditional Islamic values. I love traveling, exploring historical architecture, and spending quality time with my family. Looking for a partner who is grounded, values Deen, and is ready to build a beautiful life together.",
  blurPhotos: false,
  gender: "female",
  partnerGender: "male",
};
