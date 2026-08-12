export interface BusinessSettingsDTO {
  businessName: string;
  supportEmail: string;
  supportPhone: string;
  officeAddress: string;
  primaryColor: string;
  secondaryColor: string;
  goldAccentColor: string;
  logoUrl?: string;
  seoTitle: string;
  seoDescription: string;
  socialLinks: {
    facebook?: string;
    instagram?: string;
    twitter?: string;
    youtube?: string;
  };
}
