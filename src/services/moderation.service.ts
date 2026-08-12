export interface ModerationResult {
  allowed: boolean;
  reason?: string;
  matchedPatternType?: 'PHONE' | 'EMAIL' | 'URL' | 'SOCIAL' | 'PAYMENT' | 'SENSITIVE';
  matchedSnippet?: string;
}

export class ModerationService {
  private static phoneRegex = /(\+?\d{1,4}[-.\s]?)?\(?\d{2,5}\)?[-.\s]?\d{3,5}[-.\s]?\d{3,5}/i;
  private static emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/i;
  private static urlRegex = /(https?:\/\/|www\.)[^\s]+/i;
  private static socialRegex = /(insta|instagram|snap|snapchat|telegram|wa|whatsapp|fb|facebook|twitter|x\.com)\s*[:@-]?\s*[\w.-]+/i;
  private static paymentRegex = /(gpay|paytm|phonepe|paypal|upi|venmo|zelle|cashapp)\s*[:@-]?\s*[\w.-]+/i;

  public static containsPhone(text: string): boolean {
    // Basic phone number detection (7+ consecutive digits or spaced digits)
    const digitsOnly = text.replace(/\D/g, '');
    return digitsOnly.length >= 7 || this.phoneRegex.test(text);
  }

  public static containsEmail(text: string): boolean {
    return this.emailRegex.test(text);
  }

  public static containsURL(text: string): boolean {
    return this.urlRegex.test(text);
  }

  public static containsSocial(text: string): boolean {
    return this.socialRegex.test(text) || /@[a-zA-Z0-9_]{3,}/i.test(text);
  }

  public static containsPayment(text: string): boolean {
    return this.paymentRegex.test(text);
  }

  public static containsSensitiveInfo(text: string): boolean {
    return (
      this.containsPhone(text) ||
      this.containsEmail(text) ||
      this.containsURL(text) ||
      this.containsSocial(text) ||
      this.containsPayment(text)
    );
  }

  public static moderateMessage(text: string): ModerationResult {
    if (this.containsPhone(text)) {
      return {
        allowed: false,
        reason: 'Sharing personal phone numbers is prohibited to protect user privacy and safety.',
        matchedPatternType: 'PHONE',
      };
    }

    if (this.containsEmail(text)) {
      return {
        allowed: false,
        reason: 'Sharing email addresses is prohibited in matrimonial chat.',
        matchedPatternType: 'EMAIL',
      };
    }

    if (this.containsURL(text)) {
      return {
        allowed: false,
        reason: 'External web links are disabled for matrimonial security.',
        matchedPatternType: 'URL',
      };
    }

    if (this.containsSocial(text)) {
      return {
        allowed: false,
        reason: 'Social media handles (Instagram, Snapchat, Telegram, WhatsApp) cannot be shared.',
        matchedPatternType: 'SOCIAL',
      };
    }

    if (this.containsPayment(text)) {
      return {
        allowed: false,
        reason: 'Payment details or handles are strictly prohibited.',
        matchedPatternType: 'PAYMENT',
      };
    }

    return { allowed: true };
  }
}
