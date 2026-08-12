# 04-Authentication

## Authentication Flows
- Users authenticate via standard username/password credentials.
- Multi-Factor Authentication (MFA) is configurable via `/admin/security` for admin roles.
- Session timeout duration is controlled dynamically by `admin.store.ts`.

## Failed Login Policies
- Admin Panel tracks failed login attempts.
- Accounts are locked out automatically for `lockoutDurationMinutes` after reaching maximum attempts.
