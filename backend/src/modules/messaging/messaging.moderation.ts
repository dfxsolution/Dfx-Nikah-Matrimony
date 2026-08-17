/**
 * Server-side content moderation for chat messages.
 *
 * WHY THIS EXISTS: the product already enforces these exact rules, but ONLY
 * in the browser (src/features/chat/services/chatModerationService.ts,
 * called from MessageComposer). Client-side-only validation is trivially
 * bypassed — anyone can POST directly to the API and skip it entirely — so
 * the rule was effectively unenforced. This is the same "backend must become
 * the source of truth" principle applied to Matching's filtering in
 * Checkpoint 4C.
 *
 * The patterns below are deliberately kept equivalent to the frontend's, so
 * the two agree and a message accepted by the UI is not then rejected by
 * the API. If these rules change, both must change together — a duplication
 * that would be resolved by a shared package during frontend integration.
 */

export interface ModerationResult {
  isValid: boolean;
  reason?: string;
}

const PHONE_REGEX = /(\+?\d{1,4}[-.\s]?)?(\(?\d{3}\)?[-.\s]?)?\d{3}[-.\s]?\d{4}|\b\d{10,12}\b/;
const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
const HANDLE_REGEX = /(@[a-zA-Z0-9_]{3,})|(insta\s*:|snap\s*:|telegram\s*:|wa\.me|t\.me|ig\s*:)/i;
const URL_REGEX = /(https?:\/\/[^\s]+)|(www\.[^\s]+)|(\b[a-zA-Z0-9-]+\.(com|org|net|io|me|ai|co)\b)/i;
const PAYMENT_REGEX = /(paypal\.me|upi\s*:|@okaxis|@ybl|iban|sort\s*code|bank\s*acc)/i;

export function validateMessageContent(text: string): ModerationResult {
  const trimmed = text.trim();

  if (!trimmed) {
    return { isValid: false, reason: 'Message cannot be empty.' };
  }
  if (PHONE_REGEX.test(trimmed)) {
    return { isValid: false, reason: 'Sharing phone numbers in chat is restricted for your safety and privacy.' };
  }
  if (EMAIL_REGEX.test(trimmed)) {
    return { isValid: false, reason: 'Sharing email addresses in chat is restricted to prevent spam and preserve privacy.' };
  }
  if (HANDLE_REGEX.test(trimmed)) {
    return { isValid: false, reason: 'Sharing social media handles is restricted in early matrimonial conversations.' };
  }
  if (URL_REGEX.test(trimmed)) {
    return { isValid: false, reason: 'Sharing external links is disabled for security and fraud protection.' };
  }
  if (PAYMENT_REGEX.test(trimmed)) {
    return { isValid: false, reason: 'Sharing payment or money transfer details is prohibited.' };
  }

  return { isValid: true };
}
