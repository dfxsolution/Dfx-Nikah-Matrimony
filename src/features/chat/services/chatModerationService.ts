export interface ModerationResult {
  isValid: boolean;
  warningReason?: string;
}

export class ChatModerationService {
  // Regex pattern rules for detecting external contact sharing & social identifiers
  private static PHONE_REGEX = /(\+?\d{1,4}[-.\s]?)?(\(?\d{3}\)?[-.\s]?)?\d{3}[-.\s]?\d{4}|\b\d{10,12}\b/;
  private static EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
  private static HANDLE_REGEX = /(@[a-zA-Z0-9_]{3,})|(insta\s*:|snap\s*:|telegram\s*:|wa\.me|t\.me|ig\s*:)/i;
  private static URL_REGEX = /(https?:\/\/[^\s]+)|(www\.[^\s]+)|(\b[a-zA-Z0-9-]+\.(com|org|net|io|me|ai|co)\b)/i;
  private static PAYMENT_REGEX = /(paypal\.me|upi\s*:|@okaxis|@ybl|iban|sort\s*code|bank\s*acc)/i;

  public static validateMessage(text: string): ModerationResult {
    const trimmed = text.trim();

    if (!trimmed) {
      return { isValid: false, warningReason: 'Message cannot be empty.' };
    }

    if (this.PHONE_REGEX.test(trimmed)) {
      return {
        isValid: false,
        warningReason: "Sharing mobile phone numbers directly in chat is restricted for your safety and privacy."
      };
    }

    if (this.EMAIL_REGEX.test(trimmed)) {
      return {
        isValid: false,
        warningReason: "Sharing email addresses directly in chat is restricted to prevent spam and preserve privacy."
      };
    }

    if (this.HANDLE_REGEX.test(trimmed)) {
      return {
        isValid: false,
        warningReason: "Sharing social media handles (WhatsApp, Instagram, Telegram, Snapchat) is restricted in early matrimonial conversations."
      };
    }

    if (this.URL_REGEX.test(trimmed)) {
      return {
        isValid: false,
        warningReason: "Sharing external website links or URLs is disabled for security and fraud protection."
      };
    }

    if (this.PAYMENT_REGEX.test(trimmed)) {
      return {
        isValid: false,
        warningReason: "Sharing payment information or money transfer details is strictly prohibited on DFX Nikah."
      };
    }

    return { isValid: true };
  }
}
