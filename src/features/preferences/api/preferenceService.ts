export interface PreferenceSection {
  id: string;
  category: 'Religious' | 'Age & Timeline' | 'Location' | 'Education & Career' | 'Lifestyle' | 'Languages';
  title: string;
  value: string;
  options: string[];
  description: string;
}

export interface UserPreferencesData {
  completionPercentage: number;
  sections: PreferenceSection[];
}

const INITIAL_PREFERENCES: PreferenceSection[] = [
  {
    id: 'sect',
    category: 'Religious',
    title: 'Sect & Practicing',
    value: 'Sunni / Practicing / Daily Prayers',
    options: [
      'Sunni / Practicing / Daily Prayers',
      'Sunni / Moderate / Regular Prayers',
      'Shia / Practicing / Daily Prayers',
      'Shia / Moderate',
      'Just Muslim / Practicing',
      'Any Sect / Open Minded'
    ],
    description: 'Specify your partner religious practice expectations, prayer frequency, and Islamic values.'
  },
  {
    id: 'age',
    category: 'Age & Timeline',
    title: 'Age Range',
    value: '23 - 32 years old',
    options: ['21 - 26 years old', '23 - 32 years old', '25 - 35 years old', '28 - 38 years old', '30 - 40+ years old'],
    description: 'Set preferred age boundaries for prospective matches.'
  },
  {
    id: 'timeline',
    category: 'Age & Timeline',
    title: 'Marriage Timeline',
    value: 'Within 1 - 2 Years',
    options: ['Immediate (Within 6 months)', 'Within 1 Year', 'Within 1 - 2 Years', 'Flexible / 2+ Years'],
    description: 'Indicate your target timeframe for completing Nikkah.'
  },
  {
    id: 'location',
    category: 'Location',
    title: 'Location & Relocation',
    value: 'Dubai, UAE / Willing to Relocate',
    options: [
      'Dubai, UAE / Willing to Relocate',
      'London, UK / Local Only',
      'Toronto, Canada / Willing to Relocate',
      'New York, USA / Open to Discussion',
      'Worldwide / Relocation Welcome'
    ],
    description: 'Specify preferred residence and openness to relocating after marriage.'
  },
  {
    id: 'education',
    category: 'Education & Career',
    title: 'Education Level',
    value: "Master's Degree / Higher Education",
    options: [
      "Bachelor's Degree",
      "Master's Degree / Higher Education",
      'Doctorate / PhD / MD',
      'High School / Vocational'
    ],
    description: 'Preferred minimum education level.'
  },
  {
    id: 'career',
    category: 'Education & Career',
    title: 'Career & Ambition',
    value: 'Professional / Open and Supportive',
    options: [
      'Professional / Open and Supportive',
      'Corporate / Finance / Tech',
      'Healthcare / Medicine',
      'Homemaker / Family Focused',
      'Entrepreneur / Self Employed'
    ],
    description: 'Career orientation and work life balance alignment.'
  },
  {
    id: 'family',
    category: 'Lifestyle',
    title: 'Family Values',
    value: 'Traditional Family Oriented / Highly Respectful',
    options: [
      'Traditional Family Oriented / Highly Respectful',
      'Modern & Balanced Islamic Values',
      'Close Knit Extended Family',
      'Independent Household Preferred'
    ],
    description: 'Family structure, cultural traditions, and family involvement preferences.'
  },
  {
    id: 'languages',
    category: 'Languages',
    title: 'Languages',
    value: 'English & Arabic',
    options: ['English & Arabic', 'English & Urdu', 'English, French & Arabic', 'English Only', 'Multilingual'],
    description: 'Primary languages spoken at home.'
  }
];

export class PreferenceService {
  private static mockData: PreferenceSection[] = [...INITIAL_PREFERENCES];

  public static async getPreferences(): Promise<UserPreferencesData> {
    return {
      completionPercentage: 85,
      sections: [...this.mockData]
    };
  }

  public static async updatePreference(id: string, newValue: string): Promise<UserPreferencesData> {
    this.mockData = this.mockData.map(item => 
      item.id === id ? { ...item, value: newValue } : item
    );
    return this.getPreferences();
  }

  public static async resetPreferences(): Promise<UserPreferencesData> {
    this.mockData = [...INITIAL_PREFERENCES];
    return this.getPreferences();
  }
}
