import { create } from 'zustand';

export interface MasterDataItem {
  id: string;
  code: string;
  label: string;
  category: string;
  isActive: boolean;
  order: number;
  metadata?: Record<string, unknown>;
}


export interface MasterDataState {
  countries: MasterDataItem[];
  languages: MasterDataItem[];
  sects: MasterDataItem[];
  practiceLevels: MasterDataItem[];
  prayerFrequencies: MasterDataItem[];
  educationLevels: MasterDataItem[];
  occupations: MasterDataItem[];
  incomeRanges: MasterDataItem[];
  documentTypes: MasterDataItem[];
  
  // Actions
  addItem: (category: keyof MasterDataState, item: Omit<MasterDataItem, 'id'>) => void;
  updateItem: (category: keyof MasterDataState, id: string, updates: Partial<MasterDataItem>) => void;
  toggleItemStatus: (category: keyof MasterDataState, id: string) => void;
}

export const useMasterDataStore = create<MasterDataState>((set) => ({
  countries: [
    { id: 'c-1', code: 'IN', label: 'India', category: 'GEOGRAPHY', isActive: true, order: 1 },
    { id: 'c-2', code: 'AE', label: 'United Arab Emirates', category: 'GEOGRAPHY', isActive: true, order: 2 },
    { id: 'c-3', code: 'SA', label: 'Saudi Arabia', category: 'GEOGRAPHY', isActive: true, order: 3 },
    { id: 'c-4', code: 'US', label: 'United States', category: 'GEOGRAPHY', isActive: true, order: 4 },
    { id: 'c-5', code: 'UK', label: 'United Kingdom', category: 'GEOGRAPHY', isActive: true, order: 5 },
    { id: 'c-6', code: 'CA', label: 'Canada', category: 'GEOGRAPHY', isActive: true, order: 6 },
  ],
  languages: [
    { id: 'l-1', code: 'en', label: 'English', category: 'LANGUAGE', isActive: true, order: 1 },
    { id: 'l-2', code: 'ur', label: 'Urdu', category: 'LANGUAGE', isActive: true, order: 2 },
    { id: 'l-3', code: 'hi', label: 'Hindi', category: 'LANGUAGE', isActive: true, order: 3 },
    { id: 'l-4', code: 'ar', label: 'Arabic', category: 'LANGUAGE', isActive: true, order: 4 },
    { id: 'l-5', code: 'bn', label: 'Bengali', category: 'LANGUAGE', isActive: true, order: 5 },
    { id: 'l-6', code: 'ta', label: 'Tamil', category: 'LANGUAGE', isActive: true, order: 6 },
  ],
  sects: [
    { id: 's-1', code: 'SUNNI_HANAFI', label: 'Sunni (Hanafi)', category: 'ISLAMIC', isActive: true, order: 1 },
    { id: 's-2', code: 'SUNNI_SHAFI', label: 'Sunni (Shafi)', category: 'ISLAMIC', isActive: true, order: 2 },
    { id: 's-3', code: 'SUNNI_MALIKI', label: 'Sunni (Maliki)', category: 'ISLAMIC', isActive: true, order: 3 },
    { id: 's-4', code: 'SUNNI_HANBALI', label: 'Sunni (Hanbali)', category: 'ISLAMIC', isActive: true, order: 4 },
    { id: 's-5', code: 'SHIA', label: 'Shia', category: 'ISLAMIC', isActive: true, order: 5 },
    { id: 's-6', code: 'OTHER_ISLAMIC', label: 'Other Authentic School', category: 'ISLAMIC', isActive: true, order: 6 },
  ],
  practiceLevels: [
    { id: 'p-1', code: 'VERY_PRACTICING', label: 'Very Practicing', category: 'ISLAMIC', isActive: true, order: 1 },
    { id: 'p-2', code: 'PRACTICING', label: 'Practicing', category: 'ISLAMIC', isActive: true, order: 2 },
    { id: 'p-3', code: 'MODERATE', label: 'Moderate', category: 'ISLAMIC', isActive: true, order: 3 },
  ],
  prayerFrequencies: [
    { id: 'pf-1', code: 'ALWAYS', label: 'Always 5 Times Daily', category: 'ISLAMIC', isActive: true, order: 1 },
    { id: 'pf-2', code: 'USUALLY', label: 'Usually Pray Daily', category: 'ISLAMIC', isActive: true, order: 2 },
    { id: 'pf-3', code: 'JUMMAH_ONLY', label: 'Jummah Only', category: 'ISLAMIC', isActive: true, order: 3 },
  ],
  educationLevels: [
    { id: 'e-1', code: 'DOCTORATE', label: 'Doctorate / PhD', category: 'EDUCATION', isActive: true, order: 1 },
    { id: 'e-2', code: 'MASTERS', label: 'Master\'s Degree', category: 'EDUCATION', isActive: true, order: 2 },
    { id: 'e-3', code: 'BACHELORS', label: 'Bachelor\'s Degree', category: 'EDUCATION', isActive: true, order: 3 },
    { id: 'e-4', code: 'DIPLOMA', label: 'Diploma / Associate', category: 'EDUCATION', isActive: true, order: 4 },
    { id: 'e-5', code: 'HIGH_SCHOOL', label: 'High School', category: 'EDUCATION', isActive: true, order: 5 },
  ],
  occupations: [
    { id: 'o-1', code: 'SOFTWARE_ENG', label: 'Software Engineer / Architect', category: 'OCCUPATION', isActive: true, order: 1 },
    { id: 'o-2', code: 'DOCTOR', label: 'Medical Doctor / Surgeon', category: 'OCCUPATION', isActive: true, order: 2 },
    { id: 'o-3', code: 'BUSINESS_OWNER', label: 'Entrepreneur / Business Owner', category: 'OCCUPATION', isActive: true, order: 3 },
    { id: 'o-4', code: 'TEACHER_PROF', label: 'Educator / Professor', category: 'OCCUPATION', isActive: true, order: 4 },
    { id: 'o-5', code: 'CHARTERED_ACC', label: 'Chartered Accountant / Finance', category: 'OCCUPATION', isActive: true, order: 5 },
    { id: 'o-6', code: 'CIVIL_ENGINEER', label: 'Civil / Mechanical Engineer', category: 'OCCUPATION', isActive: true, order: 6 },
  ],
  incomeRanges: [
    { id: 'i-1', code: 'UNDER_5L', label: 'Under ₹5 Lakhs / $10k', category: 'FINANCIAL', isActive: true, order: 1 },
    { id: 'i-2', code: '5L_10L', label: '₹5L - ₹10L / $10k - $25k', category: 'FINANCIAL', isActive: true, order: 2 },
    { id: 'i-3', code: '10L_25L', label: '₹10L - ₹25L / $25k - $60k', category: 'FINANCIAL', isActive: true, order: 3 },
    { id: 'i-4', code: '25L_50L', label: '₹25L - ₹50L / $60k - $120k', category: 'FINANCIAL', isActive: true, order: 4 },
    { id: 'i-5', code: 'ABOVE_50L', label: 'Above ₹50L / $120k+', category: 'FINANCIAL', isActive: true, order: 5 },
  ],
  documentTypes: [
    { id: 'dt-1', code: 'PASSPORT', label: 'Passport (Global)', category: 'VERIFICATION', isActive: true, order: 1, metadata: { level: 3 } },
    { id: 'dt-2', code: 'NATIONAL_ID', label: 'National Identity Card (Civil ID)', category: 'VERIFICATION', isActive: true, order: 2, metadata: { level: 3 } },
    { id: 'dt-3', code: 'DRIVING_LICENCE', label: 'Driving Licence', category: 'VERIFICATION', isActive: true, order: 3, metadata: { level: 3 } },
    { id: 'dt-4', code: 'TAX_ID_PAN', label: 'Tax Identification / PAN (Country Specific)', category: 'VERIFICATION', isActive: true, order: 4, metadata: { level: 3 } },
    { id: 'dt-5', code: 'RESIDENCE_PERMIT', label: 'Residence Permit / Iqama', category: 'VERIFICATION', isActive: true, order: 5, metadata: { level: 3 } },
  ],

  addItem: (category, item) =>
    set((state) => {
      const list = (state[category] as MasterDataItem[]) || [];
      return {
        ...state,
        [category]: [
          ...list,
          { ...item, id: `${category.toLowerCase()}-${Date.now()}` },
        ],
      };
    }),

  updateItem: (category, id, updates) =>
    set((state) => {
      const list = (state[category] as MasterDataItem[]) || [];
      return {
        ...state,
        [category]: list.map((item) =>
          item.id === id ? { ...item, ...updates } : item
        ),
      };
    }),

  toggleItemStatus: (category, id) =>
    set((state) => {
      const list = (state[category] as MasterDataItem[]) || [];
      return {
        ...state,
        [category]: list.map((item) =>
          item.id === id ? { ...item, isActive: !item.isActive } : item
        ),
      };
    }),
}));
