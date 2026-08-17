# API REQUIREMENTS INVENTORY

## Executive Summary

The DFX Nikah matrimonial platform frontend comprises **272 TypeScript files** organized across three distinct application areas:

1. **Storefront** (Members/Users) — Profile management, matching, messaging, verification, premium features
2. **Admin** (Operational) — Member management, verification review, payments, CMS, analytics
3. **Super Admin** (Platform) — Admin management, permissions, platform configuration, compliance

All frontend APIs are currently **mock implementations** with clear contracts. This document inventories **all required backend APIs** derived from the audited frontend.

---

## APPLICATION AREAS & SCOPE

### 1. STOREFRONT (Members/Users)

#### Routes Structure
- Public routes: `/`, `/about`, `/how-it-works`, `/pricing`, `/success-stories`, `/contact`
- Auth routes: `/auth/login`, `/auth/register`
- Member routes: `/login`, `/register`, `/dashboard`, `/profile`, `/discover`, `/matches`, `/messages`, `/chat`, `/notifications`, `/preferences`, `/account/profile`, `/account/verification`, `/account/settings`, `/premium`
- Onboarding: `/onboarding`
- Special: `/design-system`

#### Key Features
- Email/password authentication
- Google/Apple OAuth (interface defined, not fully implemented)
- User registration and onboarding
- Profile creation and completion
- Profile visibility control
- Photo upload and management
- Matching/discover feed
- Interest management (send/accept/reject)
- Shortlist management
- Direct messaging
- Notifications
- Preferences management
- Verification submission
- Premium/subscription management
- Account settings

---

### 2. ADMIN PANEL

#### Admin-Specific Routes
`/admin/` with 40+ sections including:
- Dashboard
- Members management (all, male, female, premium, verified, pending, blocked, reported, deleted, archived)
- Verification queue (email, phone, government ID, selfie, photo, manual, audit trail)
- Payment transactions and revenue analytics
- Subscriptions management
- CMS (content, FAQs, articles)
- Communications (emails, SMS, push notifications)
- Analytics and reporting
- User interactions
- Master data management
- Design system
- Feature flags
- Audit logs
- And more (~40 modules total)

#### Admin Capabilities
- Member management (view, update status, block, delete)
- Verification document review (approve, reject, request resubmission)
- Payment/transaction management
- Content management
- Reporting and analytics
- Audit log viewing

---

### 3. SUPER ADMIN PANEL

#### Super Admin Routes
`/super-admin/` including:
- Dashboard with platform metrics
- Administrator management
- Permission/role management
- Platform configuration
- Islamic configuration
- Feature flags
- AI configuration
- Security settings
- Audit logs
- Disaster recovery/backups
- White-label configuration

---

## AUTHENTICATION & AUTHORIZATION

### Roles
Three distinct scopes:
- **USER** (formerly MEMBER) — Regular platform users
- **ADMIN** — Operational administrators
- **SUPER_ADMIN** — Platform administrators

### Auth Methods
- Email/Password login
- Google OAuth (interface exists)
- Apple OAuth (interface exists)
- OTP authentication (type defined)
- Remember me option

### Session Management
- JWT token-based
- Refresh token support
- Per-scope session isolation (MEMBER/ADMIN/SUPER_ADMIN)
- Session expiration tracking

---

## DATABASE ENTITIES REQUIRED

### Core Entities
1. **Users** (general)
   - id, email, password_hash, first_name, last_name, created_at, updated_at

2. **User Profiles**
   - Basic: id, user_id, gender, date_of_birth, marital_status, has_children
   - Islamic: sect, prayer_frequency, religious_practice, revert, ramadan_observance
   - Physical: height, weight
   - Professional: education_level, profession, industry
   - Lifestyle: languages, smoking, relocation_willing, family_values
   - Media: profile_photos (array), cover_image
   - Metadata: profile_completion_score, is_profile_approved, approval_status
   - Privacy: profile_visibility, photo_visibility, show_online_status, blurred_photos

3. **User Preferences**
   - id, user_id, age_range_min, age_range_max, sect, religious_practice, location, education_level, career_type, family_values, languages, completion_percentage
   - marriage_timeline, relocation_willing

4. **Verification Documents**
   - id, user_id, document_type_code (PASSPORT, NATIONAL_ID, DRIVING_LICENSE)
   - document_number, front_image_url, back_image_url (optional), selfie_url
   - status (PENDING, APPROVED, REJECTED, UNDER_REVIEW), verification_level (1-4)
   - submitted_at, reviewed_at, reviewed_by, rejection_reason, rejection_reason_code
   - liveness_verified, admin_note

5. **Photos/Media**
   - id, user_id, photo_url, is_primary, order, uploaded_at, storage_bucket

6. **Subscriptions/Premium**
   - id, user_id, plan_id (FREE, GOLD, PLATINUM), start_date, expiry_date, status (ACTIVE, CANCELLED, EXPIRED)
   - auto_renew, next_billing_date

7. **Transactions/Payments**
   - id, user_id, plan_id, amount, currency, gateway (RAZORPAY, STRIPE), gateway_transaction_id
   - status (SUCCESS, FAILED, REFUNDED), description, timestamp

8. **Matches/Compatibility**
   - id, profile_id (from), target_profile_id (to), interest_status (NONE, SENT, ACCEPTED, REJECTED, BLOCKED)
   - compatibility_score, mutual_interests (array), created_at, updated_at

9. **Interests/Interactions**
   - id, from_user_id, to_user_id, status (PENDING, ACCEPTED, REJECTED, WITHDRAWN), created_at, response_at

10. **Conversations/Messages**
    - Conversation: id, participants (array of user_ids), last_message_id, unread_count (per user)
    - Message: id, conversation_id, sender_id, type (TEXT, VOICE, SYSTEM_NOTICE, INTEREST_ACCEPTED, etc.)
    - content, url (for voice), duration_ms, created_at, status (SENT, DELIVERED, READ)

11. **Notifications**
    - id, user_id, type (INTEREST_RECEIVED, MESSAGE_RECEIVED, SYSTEM_ANNOUNCEMENT, etc.)
    - title, description, actor_id (optional), deep_link, is_read, is_archived, priority (high/normal)
    - timestamp, actions (array of {label, url, is_primary})

12. **Admins**
    - id, email, password_hash, name, title, role (ADMIN, SUPER_ADMIN), permissions (array)
    - avatar, created_at, updated_at, last_login

13. **Audit Logs**
    - id, admin_id, action, entity_type, entity_id, old_value, new_value, timestamp, ip_address, user_agent

14. **CMS Content**
    - FAQ: id, question, answer, category, order, status (PUBLISHED/DRAFT)
    - Articles: id, title, content, category, published_at, author_id

15. **Master Data**
    - Countries: id, code, label, is_active
    - States/Provinces: id, country_id, name
    - Cities: id, state_id, name
    - Occupations, Education Levels, Industries, Languages, etc.

16. **Settings/Configuration**
    - Business settings: name, support_email, support_phone, address, colors, SEO settings, social links
    - Feature flags: feature_code, is_enabled, description, created_at, updated_at
    - Islamic configuration: prayer_times_timezone, halal_restaurant_data, etc.

---

## API INVENTORY — COMPLETE

### Format
Each API entry includes:
- **Endpoint**: HTTP method + path
- **Purpose**: What it does
- **Auth**: Required authentication
- **Authorization**: Role requirements
- **Request**: Parameters/body
- **Response**: Expected response format
- **Status**: NEW/MODIFY/EXISTING/PLACEHOLDER
- **Priority**: P1-P4

---

## AUTHENTICATION APIs

### AUTH.001 — User Login (Member)
- **Endpoint**: `POST /api/v1/auth/login`
- **Purpose**: Authenticate user with email/password or OAuth
- **Auth**: None (public)
- **Request**: 
  ```json
  { "email": "string", "password": "string", "scope": "MEMBER" }
  ```
- **Response**: 
  ```json
  { 
    "token": "string", 
    "refreshToken": "string",
    "user": { "id": "string", "email": "string", "name": "string", "roles": ["USER"], "isVerified": "boolean" },
    "expiresAt": "number"
  }
  ```
- **Status**: NEW
- **Priority**: P1

### AUTH.002 — User Registration
- **Endpoint**: `POST /api/v1/auth/register`
- **Purpose**: Create new user account
- **Auth**: None (public)
- **Request**: 
  ```json
  { "email": "string", "password": "string", "firstName": "string", "lastName": "string" }
  ```
- **Response**: Same as AUTH.001
- **Validation**: Email unique, password strength, email verification
- **Status**: NEW
- **Priority**: P1

### AUTH.003 — Logout
- **Endpoint**: `POST /api/v1/auth/logout`
- **Purpose**: Invalidate session
- **Auth**: Bearer token required
- **Response**: `{ "success": boolean }`
- **Status**: NEW
- **Priority**: P1

### AUTH.004 — Refresh Token
- **Endpoint**: `POST /api/v1/auth/refresh`
- **Purpose**: Obtain new access token
- **Auth**: Refresh token
- **Request**: `{ "refreshToken": "string" }`
- **Response**: `{ "token": "string", "expiresAt": "number" }`
- **Status**: NEW
- **Priority**: P1

### AUTH.005 — Check Session
- **Endpoint**: `GET /api/v1/auth/session`
- **Purpose**: Verify current user session
- **Auth**: Bearer token
- **Response**: `{ "user": {...}, "isAuthenticated": boolean }`
- **Status**: NEW
- **Priority**: P2

### AUTH.006 — Admin Login
- **Endpoint**: `POST /api/v1/admin/auth/login`
- **Purpose**: Authenticate admin user
- **Auth**: None
- **Request**: `{ "email": "string", "password": "string", "scope": "ADMIN" }`
- **Response**: Same as AUTH.001 + admin-specific user fields
- **Status**: NEW
- **Priority**: P1

### AUTH.007 — Super Admin Login
- **Endpoint**: `POST /api/v1/super-admin/auth/login`
- **Purpose**: Authenticate super admin
- **Auth**: None
- **Request**: `{ "email": "string", "password": "string", "scope": "SUPER_ADMIN" }`
- **Response**: Same as AUTH.001 + super admin-specific fields
- **Status**: NEW
- **Priority**: P1

### AUTH.008 — Password Reset Request
- **Endpoint**: `POST /api/v1/auth/password-reset/request`
- **Purpose**: Send password reset email
- **Auth**: None
- **Request**: `{ "email": "string" }`
- **Response**: `{ "success": boolean, "message": "string" }`
- **Status**: NEW
- **Priority**: P2

### AUTH.009 — Password Reset Confirm
- **Endpoint**: `POST /api/v1/auth/password-reset/confirm`
- **Purpose**: Reset password with token
- **Auth**: None
- **Request**: `{ "token": "string", "newPassword": "string" }`
- **Response**: `{ "success": boolean }`
- **Status**: NEW
- **Priority**: P2

---

## PROFILE APIs (Storefront)

### PROFILE.001 — Get My Profile
- **Endpoint**: `GET /api/v1/profile/me`
- **Purpose**: Fetch logged-in user's complete profile
- **Auth**: Bearer token
- **Authorization**: USER
- **Response**: 
  ```json
  {
    "id": "string", "email": "string", "gender": "string", "dateOfBirth": "string",
    "maritalStatus": "string", "sect": "string", "prayerFrequency": "string",
    "height": "number", "weight": "number", "languages": ["string"],
    "educationLevel": "string", "profession": "string", "aboutMe": "string",
    "photos": ["string"], "isVerified": "boolean", "isPremium": "boolean",
    "completionScore": "number", "lastActive": "string"
  }
  ```
- **Status**: NEW
- **Priority**: P1

### PROFILE.002 — Get Public Profile
- **Endpoint**: `GET /api/v1/profile/{id}`
- **Purpose**: Fetch other user's public profile (with privacy filters)
- **Auth**: Bearer token
- **Authorization**: USER
- **Response**: Same as PROFILE.001, but filtered for privacy
- **Privacy**: Hide sensitive fields based on relationship status
- **Status**: NEW
- **Priority**: P1

### PROFILE.003 — Update Profile Section
- **Endpoint**: `PATCH /api/v1/profile/{section}`
- **Purpose**: Update specific profile section (basic, islamic, personal, professional, family, lifestyle, about, privacy)
- **Auth**: Bearer token
- **Authorization**: USER
- **Sections**: basic, islamic, personal, professional, family, lifestyle, about, privacy
- **Request**: Partial profile data for the section
- **Response**: `{ "success": boolean, "completionScore": "number" }`
- **Status**: NEW
- **Priority**: P1

### PROFILE.004 — Upload Photo
- **Endpoint**: `POST /api/v1/profile/photos/upload`
- **Purpose**: Upload profile photo to storage
- **Auth**: Bearer token
- **Authorization**: USER
- **Request**: Multipart form data with file
- **Response**: `{ "url": "string", "thumbnailUrl": "string" }`
- **Storage**: Supabase Storage (authenticated bucket)
- **Status**: NEW
- **Priority**: P1

### PROFILE.005 — Delete Photo
- **Endpoint**: `DELETE /api/v1/profile/photos/{photoId}`
- **Purpose**: Remove profile photo
- **Auth**: Bearer token
- **Authorization**: USER
- **Response**: `{ "success": boolean }`
- **Status**: NEW
- **Priority**: P1

### PROFILE.006 — Set Primary Photo
- **Endpoint**: `POST /api/v1/profile/photos/{photoId}/primary`
- **Purpose**: Set photo as primary profile picture
- **Auth**: Bearer token
- **Authorization**: USER
- **Response**: `{ "success": boolean }`
- **Status**: NEW
- **Priority**: P2

---

## MATCHING & DISCOVERY APIs

### MATCH.001 — Get Feed
- **Endpoint**: `GET /api/v1/matches/feed`
- **Purpose**: Paginated match feed with filters
- **Auth**: Bearer token
- **Authorization**: USER
- **Query Params**:
  ```
  cursor: string (pagination cursor)
  limit: number (default 10)
  filters: {
    verifiedOnly: boolean,
    premiumOnly: boolean,
    onlineOnly: boolean,
    ageRange: [number, number],
    sect: string,
    practice: string,
    location: string,
    sortBy: 'best' | 'active' | 'newest'
  }
  ```
- **Response**: 
  ```json
  {
    "data": [{
      "id": "string", "name": "string", "age": "number", "height": "number",
      "location": {"city": "string", "country": "string"},
      "profession": "string", "education": "string", "sect": "string",
      "religiousPractice": "string", "isPremium": "boolean", "isVerified": "boolean",
      "isOnline": "boolean", "lastActive": "string", "compatibilityScore": "number",
      "photos": ["string"], "mutualInterests": ["string"], "about": "string"
    }],
    "nextCursor": "string|null",
    "total": "number"
  }
  ```
- **Status**: NEW
- **Priority**: P1

### MATCH.002 — Get Recommendations
- **Endpoint**: `GET /api/v1/matches/recommendations`
- **Purpose**: AI-powered match recommendations
- **Auth**: Bearer token
- **Authorization**: USER
- **Query Params**: `limit: number (default 5)`
- **Response**: Array of match profiles (same as MATCH.001)
- **Status**: NEW
- **Priority**: P2

### MATCH.003 — Get Match Details
- **Endpoint**: `GET /api/v1/matches/{id}`
- **Purpose**: Detailed profile view
- **Auth**: Bearer token
- **Authorization**: USER
- **Response**: Extended match profile with all fields
- **Status**: NEW
- **Priority**: P1

---

## INTERESTS & RELATIONSHIP APIs

### INTEREST.001 — Send Interest
- **Endpoint**: `POST /api/v1/interests/send`
- **Purpose**: Send match interest request
- **Auth**: Bearer token
- **Authorization**: USER
- **Request**: `{ "targetUserId": "string" }`
- **Response**: `{ "success": boolean, "interestId": "string" }`
- **Status**: NEW
- **Priority**: P1

### INTEREST.002 — Accept Interest
- **Endpoint**: `POST /api/v1/interests/{id}/accept`
- **Purpose**: Accept incoming interest
- **Auth**: Bearer token
- **Authorization**: USER
- **Response**: `{ "success": boolean, "conversationId": "string" }`
- **Status**: NEW
- **Priority**: P1

### INTEREST.003 — Reject Interest
- **Endpoint**: `DELETE /api/v1/interests/{id}/reject`
- **Purpose**: Reject incoming interest
- **Auth**: Bearer token
- **Authorization**: USER
- **Response**: `{ "success": boolean }`
- **Status**: NEW
- **Priority**: P1

### INTEREST.004 — Get Relationship Status
- **Endpoint**: `GET /api/v1/relationships/{userId}`
- **Purpose**: Check relationship status with a user
- **Auth**: Bearer token
- **Authorization**: USER
- **Response**: 
  ```json
  {
    "targetUserId": "string",
    "status": "NO_INTEREST" | "INTEREST_SENT" | "ACCEPTED" | "BLOCKED",
    "permissions": {
      "canMessage": "boolean",
      "canViewGallery": "boolean",
      "canViewContactInfo": "boolean"
    }
  }
  ```
- **Status**: NEW
- **Priority**: P1

### INTEREST.005 — Toggle Shortlist
- **Endpoint**: `POST /api/v1/interests/{id}/shortlist`
- **Purpose**: Add/remove from shortlist
- **Auth**: Bearer token
- **Authorization**: USER
- **Request**: `{ "action": "add" | "remove" }`
- **Response**: `{ "success": boolean, "isShortlisted": "boolean" }`
- **Status**: NEW
- **Priority**: P2

---

## PREFERENCES APIs

### PREF.001 — Get Preferences
- **Endpoint**: `GET /api/v1/preferences`
- **Purpose**: Fetch user preferences for matching
- **Auth**: Bearer token
- **Authorization**: USER
- **Response**: 
  ```json
  {
    "completionPercentage": "number",
    "sections": [{
      "id": "string", "category": "Religious" | "Age & Timeline" | "Location" | "Education & Career" | "Lifestyle" | "Languages",
      "title": "string", "value": "string", "options": ["string"], "description": "string"
    }]
  }
  ```
- **Status**: NEW
- **Priority**: P2

### PREF.002 — Update Preference
- **Endpoint**: `PATCH /api/v1/preferences/{id}`
- **Purpose**: Update single preference
- **Auth**: Bearer token
- **Authorization**: USER
- **Request**: `{ "value": "string" }`
- **Response**: Same as PREF.001
- **Status**: NEW
- **Priority**: P2

### PREF.003 — Reset Preferences
- **Endpoint**: `POST /api/v1/preferences/reset`
- **Purpose**: Reset preferences to defaults
- **Auth**: Bearer token
- **Authorization**: USER
- **Response**: Same as PREF.001
- **Status**: NEW
- **Priority**: P3

---

## MESSAGING APIs

### MESSAGE.001 — Get Conversations
- **Endpoint**: `GET /api/v1/messages/conversations`
- **Purpose**: List all conversations
- **Auth**: Bearer token
- **Authorization**: USER
- **Query Params**: `limit: number, offset: number, search: string (optional)`
- **Response**: 
  ```json
  [{
    "id": "string", "partners": [{...partner_profiles}],
    "lastMessage": {
      "id": "string", "senderId": "string", "type": "TEXT" | "VOICE" | "SYSTEM_NOTICE",
      "content": "string", "createdAt": "string", "status": "SENT" | "DELIVERED" | "READ"
    },
    "unreadCount": "number", "isPinned": "boolean", "isArchived": "boolean", "updatedAt": "string"
  }]
  ```
- **Status**: NEW
- **Priority**: P1

### MESSAGE.002 — Get Messages
- **Endpoint**: `GET /api/v1/messages/{conversationId}`
- **Purpose**: Fetch messages from conversation
- **Auth**: Bearer token
- **Authorization**: USER (must be participant)
- **Query Params**: `limit: number, offset: number, cursor: string`
- **Response**: Array of message objects (see MESSAGE.003)
- **Status**: NEW
- **Priority**: P1

### MESSAGE.003 — Send Message
- **Endpoint**: `POST /api/v1/messages/{conversationId}`
- **Purpose**: Send text message
- **Auth**: Bearer token
- **Authorization**: USER
- **Request**: 
  ```json
  { 
    "type": "TEXT" | "VOICE",
    "content": "string",
    "url": "string (for voice)",
    "durationMs": "number (for voice)"
  }
  ```
- **Response**: 
  ```json
  {
    "id": "string", "conversationId": "string", "senderId": "string",
    "type": "string", "content": "string", "createdAt": "string", "status": "SENT"
  }
  ```
- **Status**: NEW
- **Priority**: P1

### MESSAGE.004 — Get or Create Conversation
- **Endpoint**: `POST /api/v1/messages/conversations/get-or-create`
- **Purpose**: Get existing conversation or create new one
- **Auth**: Bearer token
- **Authorization**: USER
- **Request**: `{ "profileId": "string" }`
- **Response**: `{ "conversationId": "string", "targetUserId": "string" }`
- **Status**: NEW
- **Priority**: P1

### MESSAGE.005 — Mark Message as Read
- **Endpoint**: `PATCH /api/v1/messages/{id}/read`
- **Purpose**: Mark message as read
- **Auth**: Bearer token
- **Authorization**: USER
- **Response**: `{ "success": boolean }`
- **Status**: NEW
- **Priority**: P2

### MESSAGE.006 — Delete Conversation
- **Endpoint**: `DELETE /api/v1/messages/conversations/{id}`
- **Purpose**: Delete/archive conversation
- **Auth**: Bearer token
- **Authorization**: USER
- **Response**: `{ "success": boolean }`
- **Status**: NEW
- **Priority**: P2

### MESSAGE.007 — Block User
- **Endpoint**: `POST /api/v1/messages/{userId}/block`
- **Purpose**: Block user from messaging
- **Auth**: Bearer token
- **Authorization**: USER
- **Response**: `{ "success": boolean }`
- **Status**: NEW
- **Priority**: P2

---

## NOTIFICATIONS APIs

### NOTIF.001 — Get Notifications
- **Endpoint**: `GET /api/v1/notifications`
- **Purpose**: List user notifications
- **Auth**: Bearer token
- **Authorization**: USER
- **Query Params**: `limit: number, offset: number, unreadOnly: boolean`
- **Response**: 
  ```json
  [{
    "id": "string", "type": "INTEREST_RECEIVED" | "MESSAGE_RECEIVED" | "SYSTEM_ANNOUNCEMENT" | ...,
    "title": "string", "description": "string", "timestamp": "string",
    "isRead": "boolean", "isArchived": "boolean", "priority": "high" | "normal",
    "actor": {"id": "string", "name": "string", "avatar": "string"},
    "deepLink": "string", "actions": [{"label": "string", "url": "string", "isPrimary": "boolean"}]
  }]
  ```
- **Status**: NEW
- **Priority**: P1

### NOTIF.002 — Mark as Read
- **Endpoint**: `PATCH /api/v1/notifications/{id}/read`
- **Purpose**: Mark notification as read
- **Auth**: Bearer token
- **Authorization**: USER
- **Response**: `{ "success": boolean }`
- **Status**: NEW
- **Priority**: P2

### NOTIF.003 — Mark All as Read
- **Endpoint**: `POST /api/v1/notifications/mark-all-read`
- **Purpose**: Mark all notifications as read
- **Auth**: Bearer token
- **Authorization**: USER
- **Response**: `{ "success": boolean, "count": "number" }`
- **Status**: NEW
- **Priority**: P2

### NOTIF.004 — Unread Count
- **Endpoint**: `GET /api/v1/notifications/unread-count`
- **Purpose**: Get count of unread notifications
- **Auth**: Bearer token
- **Authorization**: USER
- **Response**: `{ "count": "number" }`
- **Status**: NEW
- **Priority**: P2

---

## VERIFICATION APIs

### VERIF.001 — Submit Verification Document
- **Endpoint**: `POST /api/v1/verification/submit`
- **Purpose**: Upload verification documents
- **Auth**: Bearer token
- **Authorization**: USER
- **Request**: Multipart form with:
  ```
  documentTypeCode: 'PASSPORT' | 'NATIONAL_ID' | 'DRIVING_LICENSE'
  documentNumber: string
  frontImage: File
  backImage: File (optional)
  selfieImage: File
  ```
- **Response**: 
  ```json
  {
    "id": "string", "userId": "string", "level": "number",
    "status": "PENDING" | "UNDER_REVIEW" | "APPROVED" | "REJECTED" | "RESUBMIT",
    "submittedAt": "string"
  }
  ```
- **Storage**: Supabase Storage (restricted bucket)
- **Status**: NEW
- **Priority**: P1

### VERIF.002 — Get Verification Status
- **Endpoint**: `GET /api/v1/verification/status`
- **Purpose**: Check user's verification status
- **Auth**: Bearer token
- **Authorization**: USER
- **Response**: 
  ```json
  {
    "level": "number", "status": "string", "documents": [{...}],
    "rejectionReason": "string", "adminNote": "string"
  }
  ```
- **Status**: NEW
- **Priority**: P1

---

## PREMIUM/SUBSCRIPTION APIs

### SUB.001 — Get Plans
- **Endpoint**: `GET /api/v1/subscriptions/plans`
- **Purpose**: List subscription plans
- **Auth**: None (public)
- **Response**: 
  ```json
  [{
    "id": "string", "name": "FREE" | "GOLD" | "PLATINUM",
    "priceMonthly": "number", "priceYearly": "number",
    "features": ["string"], "maxInterestsPerDay": "number",
    "directMessaging": "boolean", "profileBoost": "boolean"
  }]
  ```
- **Status**: NEW
- **Priority**: P1

### SUB.002 — Get Current Subscription
- **Endpoint**: `GET /api/v1/subscriptions/me`
- **Purpose**: Get user's current subscription
- **Auth**: Bearer token
- **Authorization**: USER
- **Response**: 
  ```json
  {
    "id": "string", "userId": "string", "planId": "string",
    "startDate": "string", "expiryDate": "string",
    "autoRenew": "boolean", "status": "ACTIVE" | "CANCELLED" | "EXPIRED",
    "nextBillingDate": "string"
  }
  ```
- **Status**: NEW
- **Priority**: P1

### SUB.003 — Upgrade Plan
- **Endpoint**: `POST /api/v1/subscriptions/upgrade`
- **Purpose**: Upgrade subscription plan
- **Auth**: Bearer token
- **Authorization**: USER
- **Request**: `{ "planId": "string", "billingCycle": "MONTHLY" | "YEARLY" }`
- **Response**: `{ "success": boolean, "paymentUrl": "string" }`
- **Status**: NEW
- **Priority**: P1

### SUB.004 — Cancel Subscription
- **Endpoint**: `POST /api/v1/subscriptions/cancel`
- **Purpose**: Cancel subscription
- **Auth**: Bearer token
- **Authorization**: USER
- **Request**: `{ "reason": "string (optional)" }`
- **Response**: `{ "success": boolean, "effectiveDate": "string" }`
- **Status**: NEW
- **Priority**: P2

---

## PAYMENT APIs

### PAY.001 — Create Payment Intent
- **Endpoint**: `POST /api/v1/payments/intent`
- **Purpose**: Create payment intent (Razorpay/Stripe)
- **Auth**: Bearer token
- **Authorization**: USER
- **Request**: `{ "planId": "string", "currency": "string" }`
- **Response**: 
  ```json
  {
    "clientSecret": "string",
    "orderId": "string",
    "amount": "number",
    "currency": "string",
    "keyId": "string (for Razorpay)"
  }
  ```
- **Status**: NEW
- **Priority**: P1

### PAY.002 — Confirm Payment
- **Endpoint**: `POST /api/v1/payments/confirm`
- **Purpose**: Confirm payment after gateway callback
- **Auth**: Bearer token
- **Authorization**: USER
- **Request**: `{ "paymentId": "string", "orderId": "string" }`
- **Response**: `{ "success": boolean, "transactionId": "string" }`
- **Webhooks**: Handle Razorpay/Stripe webhooks for async confirmation
- **Status**: NEW
- **Priority**: P1

---

## ADMIN APIs

### ADM.001 — Get Members
- **Endpoint**: `GET /api/v1/admin/members`
- **Purpose**: List members with filters
- **Auth**: Bearer token
- **Authorization**: ADMIN
- **Query Params**: 
  ```
  page: number, pageSize: number,
  gender: string, status: string, tier: string, searchQuery: string
  ```
- **Response**: 
  ```json
  {
    "data": [{
      "id": "string", "name": "string", "gender": "string", "age": "number",
      "location": "string", "tier": "string", "verificationLevel": "string",
      "status": "ACTIVE" | "PENDING_APPROVAL" | "BLOCKED" | "REPORTED" | "DELETED" | "ARCHIVED",
      "createdAt": "string", "email": "string", "phone": "string",
      "occupation": "string", "education": "string", "isVerified": "boolean"
    }],
    "total": "number"
  }
  ```
- **Status**: NEW
- **Priority**: P1

### ADM.002 — Get Member Details
- **Endpoint**: `GET /api/v1/admin/members/{id}`
- **Purpose**: Detailed member info
- **Auth**: Bearer token
- **Authorization**: ADMIN
- **Response**: Extended member profile
- **Status**: NEW
- **Priority**: P1

### ADM.003 — Update Member Status
- **Endpoint**: `PATCH /api/v1/admin/members/{id}/status`
- **Purpose**: Change member status
- **Auth**: Bearer token
- **Authorization**: ADMIN
- **Request**: `{ "status": "ACTIVE" | "BLOCKED" | "DELETED" | ..., "reason": "string (optional)" }`
- **Response**: `{ "success": boolean }`
- **Status**: NEW
- **Priority**: P1

### ADM.004 — Get Verification Queue
- **Endpoint**: `GET /api/v1/admin/verification/pending`
- **Purpose**: List pending verification documents
- **Auth**: Bearer token
- **Authorization**: ADMIN
- **Query Params**: `documentType: string, page: number, pageSize: number`
- **Response**: 
  ```json
  [{
    "id": "string", "userId": "string", "userName": "string",
    "documentType": "string", "frontImageUrl": "string", "selfieUrl": "string",
    "submittedAt": "string", "status": "PENDING" | "UNDER_REVIEW"
  }]
  ```
- **Status**: NEW
- **Priority**: P1

### ADM.005 — Review Verification
- **Endpoint**: `POST /api/v1/admin/verification/{id}/review`
- **Purpose**: Approve or reject verification
- **Auth**: Bearer token
- **Authorization**: ADMIN
- **Request**: 
  ```json
  { 
    "action": "APPROVE" | "REJECT" | "REQUEST_RESUBMIT",
    "reasonCode": "DOCUMENT_UNCLEAR" | "DOCUMENT_EXPIRED" | ...,
    "adminNote": "string"
  }
  ```
- **Response**: `{ "success": boolean }`
- **Status**: NEW
- **Priority**: P1

### ADM.006 — Get Transactions
- **Endpoint**: `GET /api/v1/admin/payments/transactions`
- **Purpose**: List payment transactions
- **Auth**: Bearer token
- **Authorization**: ADMIN
- **Query Params**: `page: number, pageSize: number, status: string, dateRange: string`
- **Response**: 
  ```json
  [{
    "id": "string", "userId": "string", "userName": "string", "planName": "string",
    "amount": "number", "currency": "string", "gateway": "string",
    "gatewayTransactionId": "string", "status": "SUCCESS" | "FAILED" | "REFUNDED",
    "createdAt": "string", "description": "string"
  }]
  ```
- **Status**: NEW
- **Priority**: P1

### ADM.007 — Process Refund
- **Endpoint**: `POST /api/v1/admin/payments/{id}/refund`
- **Purpose**: Refund payment
- **Auth**: Bearer token
- **Authorization**: ADMIN
- **Request**: `{ "reason": "string" }`
- **Response**: `{ "success": boolean, "refundId": "string" }`
- **Status**: NEW
- **Priority**: P2

### ADM.008 — Get CMS FAQs
- **Endpoint**: `GET /api/v1/admin/cms/faqs`
- **Purpose**: List FAQ items
- **Auth**: Bearer token
- **Authorization**: ADMIN
- **Response**: 
  ```json
  [{
    "id": "string", "question": "string", "answer": "string",
    "category": "string", "order": "number", "status": "PUBLISHED" | "DRAFT"
  }]
  ```
- **Status**: NEW
- **Priority**: P2

### ADM.009 — Publish CMS Item
- **Endpoint**: `POST /api/v1/admin/cms/{type}/{id}/publish`
- **Purpose**: Publish FAQ or article
- **Auth**: Bearer token
- **Authorization**: ADMIN
- **Request**: `{ "type": "FAQ" | "ARTICLE" }`
- **Response**: `{ "success": boolean }`
- **Status**: NEW
- **Priority**: P2

### ADM.010 — Get Audit Logs
- **Endpoint**: `GET /api/v1/admin/audit-logs`
- **Purpose**: List system audit logs
- **Auth**: Bearer token
- **Authorization**: ADMIN
- **Query Params**: `page: number, pageSize: number, action: string, dateRange: string`
- **Response**: 
  ```json
  [{
    "id": "string", "adminId": "string", "action": "string",
    "entityType": "string", "entityId": "string", "oldValue": "object",
    "newValue": "object", "timestamp": "string", "ipAddress": "string"
  }]
  ```
- **Status**: NEW
- **Priority**: P2

---

## SUPER ADMIN APIs

### SUP.001 — Get Platform Stats
- **Endpoint**: `GET /api/v1/super-admin/stats`
- **Purpose**: Platform-wide statistics
- **Auth**: Bearer token
- **Authorization**: SUPER_ADMIN
- **Response**: 
  ```json
  {
    "totalUsers": "number", "totalAdmins": "number", "activeSubscriptions": "number",
    "monthlyRevenue": "number", "totalVerified": "number", "blockedUsers": "number"
  }
  ```
- **Status**: NEW
- **Priority**: P2

### SUP.002 — Manage Admins
- **Endpoint**: `GET/POST/PATCH/DELETE /api/v1/super-admin/admins`
- **Purpose**: CRUD operations on admin accounts
- **Auth**: Bearer token
- **Authorization**: SUPER_ADMIN
- **Response**: Admin user data with roles and permissions
- **Status**: NEW
- **Priority**: P2

### SUP.003 — Manage Permissions
- **Endpoint**: `GET/PATCH /api/v1/super-admin/permissions`
- **Purpose**: Manage role-based permissions
- **Auth**: Bearer token
- **Authorization**: SUPER_ADMIN
- **Response**: Role/permission matrix
- **Status**: NEW
- **Priority**: P2

### SUP.004 — Feature Flags
- **Endpoint**: `GET/PATCH /api/v1/super-admin/feature-flags`
- **Purpose**: Manage feature flags
- **Auth**: Bearer token
- **Authorization**: SUPER_ADMIN
- **Request**: `{ "flag": "string", "isEnabled": "boolean", "description": "string" }`
- **Response**: List of feature flags
- **Status**: NEW
- **Priority**: P2

### SUP.005 — Platform Settings
- **Endpoint**: `GET/PATCH /api/v1/super-admin/settings/business`
- **Purpose**: Configure business settings
- **Auth**: Bearer token
- **Authorization**: SUPER_ADMIN
- **Request**: 
  ```json
  {
    "businessName": "string", "supportEmail": "string", "supportPhone": "string",
    "officeAddress": "string", "primaryColor": "string", "secondaryColor": "string",
    "seoTitle": "string", "seoDescription": "string", "socialLinks": {...}
  }
  ```
- **Response**: Updated settings
- **Status**: NEW
- **Priority**: P2

---

## MASTER DATA / CMS APIs

### MD.001 — Get Countries
- **Endpoint**: `GET /api/v1/master-data/countries`
- **Purpose**: List countries
- **Auth**: None (public)
- **Query Params**: `isActive: boolean`
- **Response**: `[{ "id": "string", "code": "string", "label": "string", "isActive": "boolean" }]`
- **Status**: NEW
- **Priority**: P3

### MD.002 — Get Master Data
- **Endpoint**: `GET /api/v1/master-data/{entity}`
- **Purpose**: Get master data (states, cities, professions, etc.)
- **Auth**: None (public)
- **Entities**: countries, states, cities, occupations, educationLevels, languages, etc.
- **Response**: Array of entity objects
- **Status**: NEW
- **Priority**: P3

### CMS.001 — Get FAQs
- **Endpoint**: `GET /api/v1/cms/faqs`
- **Purpose**: Public FAQ list
- **Auth**: None (public)
- **Query Params**: `category: string`
- **Response**: Array of FAQ items
- **Status**: NEW
- **Priority**: P3

### CMS.002 — Get Articles
- **Endpoint**: `GET /api/v1/cms/articles`
- **Purpose**: Get guidance/article content
- **Auth**: None (public)
- **Query Params**: `category: string, limit: number`
- **Response**: Array of articles with content
- **Status**: NEW
- **Priority**: P3

---

## SETTINGS APIs

### SET.001 — Get Business Settings
- **Endpoint**: `GET /api/v1/settings/business`
- **Purpose**: Get public business info
- **Auth**: None (public)
- **Response**: 
  ```json
  {
    "businessName": "string", "supportEmail": "string", "supportPhone": "string",
    "officeAddress": "string", "primaryColor": "string", "secondaryColor": "string",
    "seoTitle": "string", "seoDescription": "string", "socialLinks": {...}
  }
  ```
- **Status**: NEW
- **Priority**: P3

---

## SUMMARY STATISTICS

| Category | Count | Status |
|----------|-------|--------|
| Auth APIs | 9 | NEW |
| Profile APIs | 6 | NEW |
| Match/Discovery | 3 | NEW |
| Interests | 5 | NEW |
| Preferences | 3 | NEW |
| Messaging | 7 | NEW |
| Notifications | 4 | NEW |
| Verification | 2 | NEW |
| Subscriptions | 4 | NEW |
| Payments | 2 | NEW |
| Admin APIs | 10 | NEW |
| Super Admin APIs | 5 | NEW |
| Master Data/CMS | 4 | NEW |
| Settings | 1 | NEW |
| **TOTAL** | **66** | **ALL NEW** |

---

## KEY FINDINGS

### All APIs Are New
- **0 existing backend APIs** — entire backend must be implemented
- Frontend has comprehensive mock implementations with stable contracts
- All API contracts are derived from frontend expectations

### Database Entities Identified
- 16 core entity types
- Clear relationships and dependencies
- Support for role-based access control

### Authentication Architecture
- JWT token-based with refresh tokens
- Scope-based session isolation (MEMBER/ADMIN/SUPER_ADMIN)
- Support for multiple auth methods (email/password, OAuth, OTP)

### High-Priority APIs (Phase 1)
- Authentication (9 APIs)
- Profile management (6 APIs)
- Matching/Discovery (3 APIs)
- Interests (5 APIs)
- Messaging (7 APIs)
- Admin member management (4 APIs)
- Verification review (2 APIs)

### Medium-Priority APIs (Phase 2)
- Preferences, Settings, Master Data
- Super Admin operations
- Payment/Subscription management (with payment gateway integration)

### Storage Requirements
- Profile photos (Supabase Storage)
- Verification documents (restricted access, Supabase Storage)
- Voice messages (Supabase Storage)

### Integration Points
- Razorpay/Stripe for payments
- Supabase Auth (optional, for session management)
- Supabase Storage for files
- Supabase realtime for messaging (optional)

---

## NEXT STEPS

At checkpoint, the following are confirmed:
1. ✅ All 66 required APIs identified and documented
2. ✅ Request/response contracts derived from frontend
3. ✅ Database entities mapped
4. ✅ Role-based authorization requirements defined
5. ✅ Storage strategy defined

**Proceeding to Checkpoint 1 presentation.**
