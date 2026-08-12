export interface TranslationKey {
  key: string;
  en: string;
  ur?: string;
  ar?: string;
  hi?: string;
  category: 'COMMON' | 'AUTH' | 'PROFILES' | 'MESSAGING' | 'VERIFICATION' | 'GUIDANCE';
}

export interface ILocalizationRepository {
  getTranslations(): Promise<TranslationKey[]>;
  updateTranslation(key: string, locale: string, value: string): Promise<void>;
}

export class LocalizationRepository implements ILocalizationRepository {
  private translations: TranslationKey[] = [
    { key: 'common.welcome', en: 'Welcome to DFX Nikah', ur: 'ڈی ایف ایکس نکاح میں خوش آمدید', ar: 'مرحبا بكم في نكاح DFX', category: 'COMMON' },
    { key: 'common.verified_identity', en: 'Identity Verified', ur: 'تصدیق شدہ شناخت', ar: 'الهوية المؤكدة', category: 'VERIFICATION' },
    { key: 'guidance.title', en: 'Islamic Guidance Hub', ur: 'اسلامی رہنمائی مرکز', ar: 'مركز الإرشاد الإسلامي', category: 'GUIDANCE' },
  ];

  public async getTranslations(): Promise<TranslationKey[]> {
    return this.translations;
  }

  public async updateTranslation(key: string, locale: string, value: string): Promise<void> {
    const found = this.translations.find((t) => t.key === key);
    if (found) {
      (found as unknown as Record<string, string>)[locale] = value;
    }
  }


}

export const localizationRepository = new LocalizationRepository();
