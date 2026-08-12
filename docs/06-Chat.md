# 06-Chat

## Moderation & Safety rules
To protect user privacy and enforce platform compliance, a real-time regex/AI moderation layer scans messages for:
- Phone numbers.
- Email addresses.
- Social media handles (Snapchat, Instagram, etc.).

## Flagged Violations
Violations trigger flags in `AdminTrustSafetyPage.tsx` with confidence scores. Admin operators can dismiss or suspend the offending account immediately.
