# CHECKPOINT 2 — ARCHITECTURE & DATABASE DESIGN

**Date**: August 12, 2026  
**Status**: DESIGN PHASE (No Implementation Yet)  
**Deliverables**: A through T (20 items)

---

## A. FINAL ARCHITECTURE DIAGRAM

```
┌─────────────────────────────────────────────────────────────────┐
│                     CLIENT APPLICATIONS                          │
├─────────────────────────────────────────────────────────────────┤
│  Next.js Web Frontend  │  Mobile App (iOS/Android)  │  Admin UI   │
│  (React 19, Zustand)   │  (React Native/Flutter)    │  (React 19) │
└────────────┬───────────┴───────────────┬───────────────┴─────────┘
             │                           │
             └───────────────┬───────────┘
                             │
        ┌────────────────────▼────────────────────┐
        │    REST API Layer (/api/v1/*)           │
        │    (Express.js + TypeScript)            │
        │    - Authentication                     │
        │    - Authorization (Role-based)         │
        │    - Request Validation                 │
        │    - Error Handling                     │
        │    - Logging & Audit                    │
        └────────┬────────────────────────────────┘
                 │
    ┌────────────┴────────────┬──────────────────┐
    │                         │                  │
    ▼                         ▼                  ▼
┌─────────────┐  ┌──────────────────┐  ┌────────────────┐
│  Supabase   │  │  Supabase        │  │  Payment       │
│  PostgreSQL │  │  Storage         │  │  Gateways      │
│  Database   │  │  (profile photos,│  │  (Razorpay/    │
│             │  │   verification   │  │   Stripe)      │
│  - Tables   │  │   docs, voice)   │  │                │
│  - Views    │  │                  │  │  - Webhooks    │
│  - RLS      │  │  - Signed URLs   │  │  - Integration │
│  - Triggers │  │  - ACLs          │  │                │
│  - Indexes  │  │                  │  │                │
└─────────────┘  └──────────────────┘  └────────────────┘
    │                    │
    └────────────┬───────┘
                 │
        ┌────────▼───────────┐
        │ Supabase Auth      │
        │ (JWT Issuer)       │
        │                    │
        │ - Session Tokens   │
        │ - MFA              │
        │ - Row-Level        │
        │   Security (RLS)   │
        └────────────────────┘
```

**Architecture Key Points**:
1. **Supabase Auth** is the single source of truth for authentication
2. **Node.js backend** verifies Supabase JWTs and enforces authorization
3. **PostgreSQL RLS policies** enforce database-level access control
4. **Supabase Storage** manages files with ACL-based access
5. **Payment gateways** integrated via webhooks for async confirmation

---

## B. BACKEND FOLDER STRUCTURE

```
backend/
│
├── src/
│   ├── app.ts                          # Express initialization
│   │
│   ├── config/
│   │   ├── database.ts                 # PostgreSQL/Supabase config
│   │   ├── auth.ts                     # Supabase Auth config
│   │   ├── storage.ts                  # Supabase Storage config
│   │   ├── payment.ts                  # Payment gateway config
│   │   └── env.ts                      # Environment validation
│   │
│   ├── middleware/
│   │   ├── auth.ts                     # JWT verification (Supabase)
│   │   ├── authorization.ts            # Role/permission enforcement
│   │   ├── validation.ts               # Request validation
│   │   ├── errorHandler.ts             # Centralized error handling
│   │   ├── logging.ts                  # Request/response logging
│   │   └── cors.ts                     # CORS configuration
│   │
│   ├── modules/
│   │   │
│   │   ├── auth/
│   │   │   ├── auth.routes.ts          # POST /api/v1/auth/*
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.repository.ts
│   │   │   └── auth.types.ts
│   │   │
│   │   ├── profile/
│   │   │   ├── profile.routes.ts       # GET/PATCH /api/v1/profile/*
│   │   │   ├── profile.controller.ts
│   │   │   ├── profile.service.ts
│   │   │   ├── profile.repository.ts
│   │   │   └── profile.types.ts
│   │   │
│   │   ├── matching/
│   │   │   ├── matching.routes.ts      # GET /api/v1/matches/*
│   │   │   ├── matching.controller.ts
│   │   │   ├── matching.service.ts
│   │   │   ├── matching.repository.ts
│   │   │   └── matching.types.ts
│   │   │
│   │   ├── messaging/
│   │   │   ├── messaging.routes.ts     # GET/POST /api/v1/messages/*
│   │   │   ├── messaging.controller.ts
│   │   │   ├── messaging.service.ts
│   │   │   ├── messaging.repository.ts
│   │   │   └── messaging.types.ts
│   │   │
│   │   ├── interests/
│   │   │   ├── interests.routes.ts     # POST /api/v1/interests/*
│   │   │   ├── interests.controller.ts
│   │   │   ├── interests.service.ts
│   │   │   ├── interests.repository.ts
│   │   │   └── interests.types.ts
│   │   │
│   │   ├── preferences/
│   │   │   ├── preferences.routes.ts   # GET/PATCH /api/v1/preferences/*
│   │   │   ├── preferences.controller.ts
│   │   │   ├── preferences.service.ts
│   │   │   ├── preferences.repository.ts
│   │   │   └── preferences.types.ts
│   │   │
│   │   ├── notifications/
│   │   │   ├── notifications.routes.ts # GET /api/v1/notifications/*
│   │   │   ├── notifications.controller.ts
│   │   │   ├── notifications.service.ts
│   │   │   ├── notifications.repository.ts
│   │   │   └── notifications.types.ts
│   │   │
│   │   ├── verification/
│   │   │   ├── verification.routes.ts  # POST /api/v1/verification/*
│   │   │   ├── verification.controller.ts
│   │   │   ├── verification.service.ts
│   │   │   ├── verification.repository.ts
│   │   │   └── verification.types.ts
│   │   │
│   │   ├── subscription/
│   │   │   ├── subscription.routes.ts  # GET/POST /api/v1/subscriptions/*
│   │   │   ├── subscription.controller.ts
│   │   │   ├── subscription.service.ts
│   │   │   ├── subscription.repository.ts
│   │   │   └── subscription.types.ts
│   │   │
│   │   ├── payments/
│   │   │   ├── payments.routes.ts      # POST /api/v1/payments/*
│   │   │   ├── payments.controller.ts
│   │   │   ├── payments.service.ts     # Gateway integration
│   │   │   ├── payments.repository.ts
│   │   │   ├── webhooks.ts             # Razorpay/Stripe webhooks
│   │   │   └── payments.types.ts
│   │   │
│   │   ├── admin/
│   │   │   ├── admin.routes.ts         # GET/PATCH /api/v1/admin/*
│   │   │   ├── admin.controller.ts
│   │   │   ├── admin.service.ts
│   │   │   ├── admin.repository.ts
│   │   │   └── admin.types.ts
│   │   │
│   │   ├── super-admin/
│   │   │   ├── super-admin.routes.ts   # GET/PATCH /api/v1/super-admin/*
│   │   │   ├── super-admin.controller.ts
│   │   │   ├── super-admin.service.ts
│   │   │   ├── super-admin.repository.ts
│   │   │   └── super-admin.types.ts
│   │   │
│   │   ├── master-data/
│   │   │   ├── master-data.routes.ts   # GET /api/v1/master-data/*
│   │   │   ├── master-data.controller.ts
│   │   │   ├── master-data.repository.ts
│   │   │   └── master-data.types.ts
│   │   │
│   │   └── cms/
│   │       ├── cms.routes.ts           # GET /api/v1/cms/*
│   │       ├── cms.controller.ts
│   │       ├── cms.repository.ts
│   │       └── cms.types.ts
│   │
│   ├── repositories/
│   │   ├── base.repository.ts          # Abstract base
│   │   ├── user.repository.ts
│   │   ├── profile.repository.ts
│   │   ├── conversation.repository.ts
│   │   ├── message.repository.ts
│   │   ├── match.repository.ts
│   │   ├── interest.repository.ts
│   │   ├── subscription.repository.ts
│   │   ├── transaction.repository.ts
│   │   └── admin.repository.ts
│   │
│   ├── services/
│   │   ├── auth.service.ts             # Auth business logic
│   │   ├── profile.service.ts          # Profile logic
│   │   ├── matching.service.ts         # Matching algorithm
│   │   ├── messaging.service.ts        # Messaging logic
│   │   ├── notification.service.ts     # Notification logic
│   │   ├── verification.service.ts     # Verification logic
│   │   ├── payment.service.ts          # Payment processing
│   │   ├── storage.service.ts          # File operations
│   │   └── audit.service.ts            # Audit logging
│   │
│   ├── guards/
│   │   ├── auth.guard.ts               # @Auth() decorator
│   │   ├── admin.guard.ts              # @Admin() decorator
│   │   ├── super-admin.guard.ts        # @SuperAdmin() decorator
│   │   └── role.guard.ts               # @HasRole() decorator
│   │
│   ├── pipes/
│   │   ├── validation.pipe.ts          # Schema validation
│   │   └── transform.pipe.ts           # DTO transformation
│   │
│   ├── utils/
│   │   ├── validation.ts               # Zod schemas
│   │   ├── errors.ts                   # Custom error classes
│   │   ├── pagination.ts               # Cursor pagination
│   │   ├── jwt.ts                      # JWT verification
│   │   ├── formatting.ts               # Response formatting
│   │   └── constants.ts                # App constants
│   │
│   └── types/
│       ├── dtos.ts                     # Request/response DTOs
│       ├── entities.ts                 # DB entity types
│       └── api.ts                      # API contract types
│
├── migrations/                         # Supabase migrations (see section D)
│
├── tests/
│   ├── unit/
│   │   └── **/*.test.ts
│   ├── integration/
│   │   └── **/*.integration.test.ts
│   └── e2e/
│       └── **/*.e2e.test.ts
│
├── .env.example
├── .env.local (git-ignored)
├── package.json
├── tsconfig.json
├── jest.config.js
├── README.md
└── ARCHITECTURE.md
```

**Total Files**: ~120+ TypeScript files

---

## C. COMPLETE DATABASE SCHEMA

### USERS & AUTHENTICATION

#### `users`
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) NOT NULL UNIQUE,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  password_hash VARCHAR(255),                      -- NULL if OAuth
  auth_method VARCHAR(50) NOT NULL,                -- EMAIL_PASSWORD, GOOGLE, APPLE, OTP
  phone VARCHAR(20),
  avatar_url TEXT,
  
  -- Auth & Session
  email_verified_at TIMESTAMP,
  phone_verified_at TIMESTAMP,
  last_login_at TIMESTAMP,
  login_count INT DEFAULT 0,
  
  -- Status
  account_status VARCHAR(50) DEFAULT 'ACTIVE',    -- ACTIVE, SUSPENDED, DELETED, BANNED
  is_deleted BOOLEAN DEFAULT false,
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP,                           -- Soft delete
  
  CONSTRAINT users_email_check CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$'),
  CONSTRAINT users_auth_method_check CHECK (auth_method IN ('EMAIL_PASSWORD', 'GOOGLE', 'APPLE', 'OTP'))
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_created_at ON users(created_at DESC);
CREATE INDEX idx_users_account_status ON users(account_status);
```

#### `user_roles`
```sql
CREATE TABLE user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role VARCHAR(50) NOT NULL,                       -- MEMBER, ADMIN, SUPER_ADMIN
  scope VARCHAR(50) NOT NULL,                      -- MEMBER, ADMIN, SUPER_ADMIN
  assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  assigned_by UUID REFERENCES users(id),
  
  UNIQUE(user_id, role, scope),
  CONSTRAINT role_enum CHECK (role IN ('MEMBER', 'ADMIN', 'SUPER_ADMIN')),
  CONSTRAINT scope_enum CHECK (scope IN ('MEMBER', 'ADMIN', 'SUPER_ADMIN'))
);

CREATE INDEX idx_user_roles_user_id ON user_roles(user_id);
```

---

### PROFILES & PREFERENCES

#### `user_profiles`
```sql
CREATE TABLE user_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  
  -- Basic Info
  gender VARCHAR(20) NOT NULL,                     -- male, female, non-binary
  date_of_birth DATE NOT NULL,
  marital_status VARCHAR(50),                      -- never_married, widowed, divorced
  has_children BOOLEAN DEFAULT false,
  number_of_children INT,
  
  -- Islamic Info
  sect VARCHAR(50),                                -- sunni, shia, ismaili
  prayer_frequency VARCHAR(50),                    -- always, regularly, sometimes, rarely
  religious_practice VARCHAR(50),                  -- practicing, moderate, non-practicing
  revert BOOLEAN DEFAULT false,
  ramadan_observance VARCHAR(50),
  
  -- Physical
  height_cm INT,
  weight_kg INT,
  
  -- Professional
  profession VARCHAR(255),
  education_level VARCHAR(100),
  industry VARCHAR(100),
  job_title VARCHAR(255),
  
  -- Lifestyle
  languages TEXT[],                                -- Array of language codes
  smoking BOOLEAN DEFAULT false,
  relocation_willing BOOLEAN DEFAULT false,
  family_values VARCHAR(100),
  
  -- Profile Info
  about_me TEXT,
  partner_preferences TEXT,
  bio TEXT,
  
  -- Privacy & Visibility
  profile_visibility VARCHAR(50) DEFAULT 'members', -- members, hidden
  photo_visibility VARCHAR(50) DEFAULT 'members',   -- members, matches_only, hidden
  show_online_status BOOLEAN DEFAULT true,
  blur_photos BOOLEAN DEFAULT false,
  
  -- Completion & Status
  profile_completion_score INT DEFAULT 0,         -- 0-100
  is_profile_approved BOOLEAN DEFAULT false,
  approval_status VARCHAR(50),                    -- APPROVED, PENDING, REJECTED
  approval_reason_code VARCHAR(100),
  approval_rejected_by UUID REFERENCES users(id),
  approval_rejected_at TIMESTAMP,
  approval_admin_notes TEXT,
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT gender_check CHECK (gender IN ('male', 'female', 'non-binary')),
  CONSTRAINT visibility_check CHECK (profile_visibility IN ('members', 'hidden')),
  CONSTRAINT approval_check CHECK (approval_status IN ('APPROVED', 'PENDING', 'REJECTED'))
);

CREATE INDEX idx_profiles_gender ON user_profiles(gender);
CREATE INDEX idx_profiles_approval_status ON user_profiles(approval_status);
CREATE INDEX idx_profiles_created_at ON user_profiles(created_at DESC);
CREATE INDEX idx_profiles_completion_score ON user_profiles(profile_completion_score);
```

#### `user_preferences`
```sql
CREATE TABLE user_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  
  -- Age & Timeline
  preferred_age_min INT,
  preferred_age_max INT,
  marriage_timeline VARCHAR(100),                 -- immediate, 1_year, 2_years, flexible
  
  -- Islamic
  preferred_sect VARCHAR(50),                     -- sunni, shia, any
  preferred_practice VARCHAR(50),                 -- practicing, moderate, any
  
  -- Location & Relocation
  preferred_location_city VARCHAR(255),
  preferred_location_country VARCHAR(100),
  relocation_willing BOOLEAN,
  
  -- Professional & Education
  preferred_education_level VARCHAR(100),
  preferred_career_type VARCHAR(100),
  
  -- Family & Lifestyle
  preferred_family_values VARCHAR(100),
  preferred_languages TEXT[],
  
  -- Completion
  completion_percentage INT DEFAULT 0,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_preferences_user_id ON user_preferences(user_id);
```

---

### MATCHING & RELATIONSHIPS

#### `matches`
```sql
CREATE TABLE matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  target_profile_id UUID NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  
  compatibility_score INT DEFAULT 0,              -- 0-100
  mutual_interests TEXT[],                        -- Array of shared interests
  ai_recommendation_reason TEXT,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  UNIQUE(profile_id, target_profile_id),
  CONSTRAINT self_match_check CHECK (profile_id != target_profile_id)
);

CREATE INDEX idx_matches_profile_id ON matches(profile_id);
CREATE INDEX idx_matches_compatibility_score ON matches(compatibility_score DESC);
```

#### `interests` (One-sided interest/request)
```sql
CREATE TABLE interests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  from_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  to_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  status VARCHAR(50) NOT NULL DEFAULT 'PENDING',  -- PENDING, ACCEPTED, REJECTED, WITHDRAWN, BLOCKED
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  responded_at TIMESTAMP,
  expires_at TIMESTAMP,                           -- Interest auto-expires after 30 days
  
  UNIQUE(from_user_id, to_user_id),
  CONSTRAINT self_interest_check CHECK (from_user_id != to_user_id),
  CONSTRAINT status_check CHECK (status IN ('PENDING', 'ACCEPTED', 'REJECTED', 'WITHDRAWN', 'BLOCKED'))
);

CREATE INDEX idx_interests_from_user ON interests(from_user_id);
CREATE INDEX idx_interests_to_user ON interests(to_user_id);
CREATE INDEX idx_interests_status ON interests(status);
```

---

### MESSAGING

#### `conversations`
```sql
CREATE TABLE conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_ids UUID[] NOT NULL,                -- Array of exactly 2 user IDs
  
  last_message_id UUID,
  last_message_at TIMESTAMP,
  last_message_preview TEXT,
  
  is_archived BOOLEAN DEFAULT false,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  -- Conversation can only exist if interest is ACCEPTED
  CONSTRAINT conversation_size_check CHECK (array_length(participant_ids, 1) = 2)
);

CREATE INDEX idx_conversations_participant_ids ON conversations USING GIN(participant_ids);
CREATE INDEX idx_conversations_updated_at ON conversations(updated_at DESC);
```

#### `conversation_participants`
```sql
CREATE TABLE conversation_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_read_at TIMESTAMP,
  unread_count INT DEFAULT 0,
  is_pinned BOOLEAN DEFAULT false,
  is_archived BOOLEAN DEFAULT false,
  
  UNIQUE(conversation_id, user_id)
);

CREATE INDEX idx_conversation_participants_conversation ON conversation_participants(conversation_id);
CREATE INDEX idx_conversation_participants_user ON conversation_participants(user_id);
```

#### `messages`
```sql
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  type VARCHAR(50) NOT NULL DEFAULT 'TEXT',       -- TEXT, VOICE, SYSTEM_NOTICE, INTEREST_ACCEPTED
  content TEXT,
  voice_url TEXT,                                 -- For voice messages
  voice_duration_ms INT,
  
  status VARCHAR(50) DEFAULT 'SENT',              -- SENT, DELIVERED, READ
  read_by_user_ids UUID[] DEFAULT ARRAY[]::UUID[],
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT type_check CHECK (type IN ('TEXT', 'VOICE', 'SYSTEM_NOTICE', 'INTEREST_ACCEPTED')),
  CONSTRAINT status_check CHECK (status IN ('SENT', 'DELIVERED', 'READ'))
);

CREATE INDEX idx_messages_conversation ON messages(conversation_id, created_at DESC);
CREATE INDEX idx_messages_sender ON messages(sender_id);
CREATE INDEX idx_messages_status ON messages(status);
```

---

### NOTIFICATIONS

#### `notifications`
```sql
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  type VARCHAR(100) NOT NULL,                     -- INTEREST_RECEIVED, MESSAGE_RECEIVED, SYSTEM_ANNOUNCEMENT, etc.
  title VARCHAR(255) NOT NULL,
  description TEXT,
  
  actor_id UUID REFERENCES users(id),             -- User who triggered notification
  deep_link VARCHAR(500),
  
  is_read BOOLEAN DEFAULT false,
  is_archived BOOLEAN DEFAULT false,
  priority VARCHAR(50) DEFAULT 'normal',          -- high, normal, low
  
  metadata JSONB,                                 -- Additional context
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  read_at TIMESTAMP,
  
  CONSTRAINT priority_check CHECK (priority IN ('high', 'normal', 'low'))
);

CREATE INDEX idx_notifications_user ON notifications(user_id, created_at DESC);
CREATE INDEX idx_notifications_is_read ON notifications(user_id, is_read);
```

---

### VERIFICATION

#### `verification_documents`
```sql
CREATE TABLE verification_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  
  document_type_code VARCHAR(50) NOT NULL,        -- PASSPORT, NATIONAL_ID, DRIVING_LICENSE
  document_number VARCHAR(255),
  
  front_image_url TEXT NOT NULL,
  back_image_url TEXT,
  selfie_url TEXT NOT NULL,
  
  status VARCHAR(50) DEFAULT 'PENDING',           -- PENDING, UNDER_REVIEW, APPROVED, REJECTED, RESUBMIT
  verification_level INT DEFAULT 0,               -- 1-4
  liveness_verified BOOLEAN DEFAULT false,
  
  submitted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  reviewed_at TIMESTAMP,
  reviewed_by UUID REFERENCES users(id),
  
  rejection_reason_code VARCHAR(100),             -- DOCUMENT_UNCLEAR, DOCUMENT_EXPIRED, MISMATCH, etc.
  admin_note TEXT,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT doc_type_check CHECK (document_type_code IN ('PASSPORT', 'NATIONAL_ID', 'DRIVING_LICENSE')),
  CONSTRAINT status_check CHECK (status IN ('PENDING', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'RESUBMIT'))
);

CREATE INDEX idx_verification_user_id ON verification_documents(user_id);
CREATE INDEX idx_verification_status ON verification_documents(status);
CREATE INDEX idx_verification_submitted_at ON verification_documents(submitted_at DESC);
```

---

### SUBSCRIPTIONS & PAYMENTS

#### `subscription_plans`
```sql
CREATE TABLE subscription_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL UNIQUE,              -- FREE, GOLD, PLATINUM
  
  price_monthly DECIMAL(10, 2),
  price_yearly DECIMAL(10, 2),
  price_quarterly DECIMAL(10, 2),
  
  features TEXT[],                                -- Array of feature codes
  max_interests_per_day INT,
  direct_messaging BOOLEAN,
  profile_boost BOOLEAN,
  
  is_active BOOLEAN DEFAULT true,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_subscription_plans_active ON subscription_plans(is_active);
```

#### `subscriptions`
```sql
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plan_id UUID NOT NULL REFERENCES subscription_plans(id),
  
  billing_cycle VARCHAR(50) NOT NULL,             -- MONTHLY, QUARTERLY, YEARLY
  
  status VARCHAR(50) DEFAULT 'ACTIVE',            -- ACTIVE, CANCELLED, EXPIRED, PAUSED
  
  start_date DATE NOT NULL,
  expiry_date DATE,
  renewal_date DATE,
  
  auto_renew BOOLEAN DEFAULT true,
  is_trial BOOLEAN DEFAULT false,
  trial_ends_at TIMESTAMP,
  
  cancellation_reason VARCHAR(255),
  cancelled_at TIMESTAMP,
  cancelled_by UUID REFERENCES users(id),
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT status_check CHECK (status IN ('ACTIVE', 'CANCELLED', 'EXPIRED', 'PAUSED')),
  CONSTRAINT billing_cycle_check CHECK (billing_cycle IN ('MONTHLY', 'QUARTERLY', 'YEARLY'))
);

CREATE INDEX idx_subscriptions_user ON subscriptions(user_id);
CREATE INDEX idx_subscriptions_status ON subscriptions(status);
CREATE INDEX idx_subscriptions_expiry ON subscriptions(expiry_date);
```

#### `transactions`
```sql
CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  subscription_id UUID REFERENCES subscriptions(id),
  
  amount DECIMAL(12, 2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'USD',              -- USD, INR, GBP
  
  payment_gateway VARCHAR(50) NOT NULL,           -- RAZORPAY, STRIPE
  gateway_order_id VARCHAR(255),
  gateway_payment_id VARCHAR(255) UNIQUE,
  gateway_transaction_id VARCHAR(255),
  
  status VARCHAR(50) DEFAULT 'PENDING',           -- PENDING, SUCCESS, FAILED, REFUNDED
  error_message TEXT,
  
  refund_id VARCHAR(255),
  refund_reason VARCHAR(255),
  refund_amount DECIMAL(12, 2),
  refunded_at TIMESTAMP,
  
  description VARCHAR(500),
  metadata JSONB,                                 -- Additional payment data
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP,
  
  CONSTRAINT status_check CHECK (status IN ('PENDING', 'SUCCESS', 'FAILED', 'REFUNDED')),
  CONSTRAINT gateway_check CHECK (payment_gateway IN ('RAZORPAY', 'STRIPE'))
);

CREATE INDEX idx_transactions_user ON transactions(user_id);
CREATE INDEX idx_transactions_status ON transactions(status);
CREATE INDEX idx_transactions_created_at ON transactions(created_at DESC);
CREATE INDEX idx_transactions_gateway_payment ON transactions(gateway_payment_id);
```

---

### PHOTOS

#### `profile_photos`
```sql
CREATE TABLE profile_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  photo_url TEXT NOT NULL,
  thumbnail_url TEXT,
  storage_key VARCHAR(500),                       -- Path in Supabase Storage
  
  is_primary BOOLEAN DEFAULT false,
  display_order INT DEFAULT 999,
  
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  UNIQUE(user_id, photo_url)
);

CREATE INDEX idx_profile_photos_user ON profile_photos(user_id);
CREATE INDEX idx_profile_photos_display_order ON profile_photos(user_id, display_order);
```

---

### ADMIN & AUDIT

#### `admin_users`
```sql
CREATE TABLE admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  admin_role VARCHAR(100) NOT NULL,               -- SUPER_ADMIN, PLATFORM_ADMIN, OPERATIONS_ADMIN, etc.
  admin_title VARCHAR(255),
  
  assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  assigned_by UUID REFERENCES users(id),
  
  is_active BOOLEAN DEFAULT true,
  last_active_at TIMESTAMP,
  
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT admin_role_check CHECK (admin_role IN (
    'SUPER_ADMIN', 'PLATFORM_ADMIN', 'OPERATIONS_ADMIN', 'VERIFICATION_TEAM',
    'TRUST_SAFETY_MODERATOR', 'CUSTOMER_SUPPORT', 'FINANCE_ADMIN',
    'MARKETING_ADMIN', 'CMS_MANAGER', 'ANALYTICS_ADMIN', 'READ_ONLY_ADMIN'
  ))
);

CREATE INDEX idx_admin_users_user_id ON admin_users(user_id);
CREATE INDEX idx_admin_users_role ON admin_users(admin_role);
```

#### `audit_logs`
```sql
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID REFERENCES users(id) ON DELETE SET NULL,
  
  action VARCHAR(100) NOT NULL,                   -- LOGIN, CREATE_USER, UPDATE_STATUS, APPROVE_VERIFICATION, etc.
  entity_type VARCHAR(100),                       -- user, profile, verification, transaction, etc.
  entity_id VARCHAR(255),
  
  old_value JSONB,
  new_value JSONB,
  
  ip_address VARCHAR(45),
  user_agent VARCHAR(500),
  request_path VARCHAR(500),
  
  status VARCHAR(50),                             -- SUCCESS, FAILURE
  error_message TEXT,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT action_check CHECK (action IN (
    'LOGIN', 'LOGOUT', 'CREATE_USER', 'UPDATE_USER', 'DELETE_USER',
    'UPDATE_PROFILE', 'APPROVE_VERIFICATION', 'REJECT_VERIFICATION',
    'PROCESS_PAYMENT', 'REFUND_PAYMENT', 'UPDATE_SUBSCRIPTION',
    'BLOCK_USER', 'UNBLOCK_USER', 'APPROVE_PROFILE', 'REJECT_PROFILE'
  ))
);

CREATE INDEX idx_audit_logs_admin ON audit_logs(admin_id, created_at DESC);
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id, created_at DESC);
CREATE INDEX idx_audit_logs_action ON audit_logs(action, created_at DESC);
```

---

### CMS & MASTER DATA

#### `cms_faqs`
```sql
CREATE TABLE cms_faqs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question VARCHAR(500) NOT NULL,
  answer TEXT NOT NULL,
  category VARCHAR(100),
  display_order INT DEFAULT 999,
  
  status VARCHAR(50) DEFAULT 'DRAFT',             -- DRAFT, PUBLISHED
  published_at TIMESTAMP,
  
  created_by UUID REFERENCES users(id),
  updated_by UUID REFERENCES users(id),
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_cms_faqs_status ON cms_faqs(status);
CREATE INDEX idx_cms_faqs_category ON cms_faqs(category);
```

#### `master_data_countries`
```sql
CREATE TABLE master_data_countries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(2) NOT NULL UNIQUE,
  label VARCHAR(100) NOT NULL,
  
  is_active BOOLEAN DEFAULT true,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_countries_code ON master_data_countries(code);
CREATE INDEX idx_countries_active ON master_data_countries(is_active);
```

---

## D. ENTITY RELATIONSHIP DIAGRAM

```
users (1) ──── (N) user_roles
  │
  ├─ (1) ─── (1) user_profiles
  │            │
  │            └─ (1) ─── (N) profile_photos
  │            │
  │            └─ (1) ─── (1) user_preferences
  │            │
  │            └─ (1) ─── (N) matches
  │            │
  │            └─ (1) ─── (N) verification_documents
  │
  ├─ (1) ─── (N) interests (from_user_id)
  │
  ├─ (1) ─── (N) interests (to_user_id)
  │
  ├─ (1) ─── (N) conversations (participant)
  │
  ├─ (1) ─── (N) messages (sender)
  │
  ├─ (1) ─── (N) notifications
  │
  ├─ (1) ─── (N) subscriptions
  │            │
  │            └─ subscription_plans (N) ─ (1)
  │
  ├─ (1) ─── (N) transactions
  │
  ├─ (1) ─── (1) admin_users
  │            │
  │            └─ (N) audit_logs (admin_id)
  │
  └─ (1) ─── (N) audit_logs (reviews)

matches ──── (N) interests (compatibility tracking)

conversations ──── (N) conversation_participants
  │
  └─ (1) ─── (N) messages

subscription_plans ──── (N) subscriptions

master_data_countries (1) ────────── (No FK, reference via string code)
```

---

## E. SUPABASE AUTH STRATEGY

### Current State
- Frontend currently uses **mock JWT tokens**
- Session stored in localStorage
- No Supabase Auth integration yet

### Proposed Architecture

**Primary Auth Authority: Supabase Auth**

```
User Registration/Login
         │
         ▼
Supabase Auth (createUser/signIn)
         │
         ├─ Email verification (optional)
         ├─ OTP generation (optional)
         └─ JWT token issuance (aud: <project-id>)
         │
         ▼
JWT Token (Supabase-issued)
         │
         ▼
Frontend stores in localStorage/secure cookie
         │
         ▼
API Request (Authorization: Bearer <token>)
         │
         ▼
Backend Middleware: Verify JWT
         │
         ├─ Check signature (Supabase public key)
         ├─ Check expiration
         ├─ Extract user_id from sub claim
         └─ Fetch user roles from DB
         │
         ▼
Authorization Middleware: Check Role
         │
         ├─ Map user_id → role (MEMBER/ADMIN/SUPER_ADMIN)
         ├─ Enforce endpoint permissions
         └─ Attach role to request context
         │
         ▼
RLS Policies: Database-level access control
```

### Implementation Details

**1. Supabase Auth Setup**
- Enable Email/Password authentication
- Enable Google OAuth
- Enable Apple OAuth (optional)
- Configure allowed redirect URLs for web + mobile

**2. JWT Verification**
- Backend verifies Supabase JWT using Supabase public key
- No need for custom refresh token logic (Supabase manages it)
- Backend trusts Supabase-verified identity

**3. Role Representation in Database**
```
Option A: JWT Custom Claims (Preferred)
- Store role in Supabase Auth user metadata
- Backend reads role from JWT claims
- Sync with user_roles table for authorization

Option B: Database Lookup (Safer)
- Supabase JWT only contains user_id
- Backend queries user_roles table on every request
- Allows immediate role revocation without token expiration
```

**Recommendation**: Use Option B (Database Lookup) for tighter control:
- Role changes take effect immediately
- Admin can revoke access without waiting for token expiration
- Audit trail maintained in database

**4. Session Isolation by Scope**

```
MEMBER scope:
  - User logs in via /api/v1/auth/login (regular user signup)
  - Supabase creates user in auth.users
  - Backend creates user_roles entry with role='MEMBER', scope='MEMBER'
  - JWT includes scope claim for verification

ADMIN scope:
  - Only SUPER_ADMIN can create admin accounts
  - Backend creates user_roles entry with role='ADMIN', scope='ADMIN'
  - JWT must include scope='ADMIN' claim
  - Backend validates scope on admin endpoints

SUPER_ADMIN scope:
  - Highly restricted, manual provisioning only
  - JWT must include scope='SUPER_ADMIN'
  - Backend enforces strict validation
```

**5. Logout**
- Frontend calls `POST /api/v1/auth/logout`
- Backend invalidates any server-side sessions (if needed)
- Frontend clears JWT from storage
- Supabase session also ends on frontend

---

## F. ROLE/PERMISSION MODEL

### User Roles
```
MEMBER (Subscriber Tier)
├── FREE tier
│   ├── View public profiles (basic info)
│   ├── Send standard interests (5/day)
│   ├── View recommendations
│   └── Basic filters (age, location)
│
├── GOLD tier
│   ├── All FREE features
│   ├── Send unlimited interests
│   ├── Direct messaging (with accepted matches)
│   ├── Advanced filters (sect, practice)
│   ├── View full profile photos
│   ├── See who liked me
│   └── Profile boost
│
└── PLATINUM tier
    ├── All GOLD features
    ├── See contact information
    ├── Advanced messaging features
    ├── Premium support
    └── Stealth browsing mode
```

### Admin Roles (11 Types)
```
SUPER_ADMIN
├── Manage all platform operations
├── Manage admins (create, edit, delete)
├── Manage permissions and roles
├── Access all modules
├── Emergency user blocking
└── System configuration

PLATFORM_ADMIN
├── Member management
├── Verification oversight
├── Payment management
├── Admin user management
└── Most operational tasks

OPERATIONS_ADMIN
├── Member management
├── Verification queue
├── Payment processing
├── Support ticket management
└── System workflows

VERIFICATION_TEAM
├── Review verification documents
├── Approve/reject identities
├── View member details
└── Request resubmission

TRUST_SAFETY_MODERATOR
├── Moderate chat messages
├── Review reports
├── Block/unblock users
└── Generate safety reports

CUSTOMER_SUPPORT
├── View member accounts
├── View conversation history
├── Assist with issues
└── Limited account access

FINANCE_ADMIN
├── View transactions
├── Process refunds
├── View revenue reports
├── Manage payment settings

MARKETING_ADMIN
├── Manage CMS content (FAQs, articles)
├── Create campaigns
├── View analytics
└── Manage announcements

CMS_MANAGER
├── Manage CMS content
├── Manage themes
├── Manage navigation
├── Manage localization

ANALYTICS_ADMIN
├── View analytics dashboard
├── View reports
├── Export data
└── Manage AI configuration

READ_ONLY_ADMIN
├── View all data
├── No write/delete permissions
└── Audit log access only
```

---

## G. RLS (ROW-LEVEL SECURITY) STRATEGY

### Supabase RLS Policies

**1. User Profiles (Members can only view allowed profiles)**
```sql
CREATE POLICY "Users can view public profiles"
  ON user_profiles
  FOR SELECT
  USING (
    is_profile_approved = true 
    AND profile_visibility IN ('members', 'public')
    AND is_deleted = false
  );

CREATE POLICY "Users can only edit their own profile"
  ON user_profiles
  FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admins can view all profiles"
  ON user_profiles
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_id = auth.uid() AND scope IN ('ADMIN', 'SUPER_ADMIN')
    )
  );
```

**2. Profile Photos (Based on visibility settings)**
```sql
CREATE POLICY "Photos visible to members only"
  ON profile_photos
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = profile_photos.user_id
      AND photo_visibility = 'members'
      AND is_profile_approved = true
    )
  );

CREATE POLICY "Users can manage own photos"
  ON profile_photos
  FOR ALL
  USING (user_id = auth.uid());
```

**3. Messages (Only conversation participants can view)**
```sql
CREATE POLICY "Users can view own conversations"
  ON messages
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM conversation_participants
      WHERE conversation_id = messages.conversation_id
      AND user_id = auth.uid()
    )
  );

CREATE POLICY "Users can send messages to own conversations"
  ON messages
  FOR INSERT
  WITH CHECK (
    sender_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM conversation_participants
      WHERE conversation_id = messages.conversation_id
      AND user_id = auth.uid()
    )
  );
```

**4. Verification Documents (Admins only)**
```sql
CREATE POLICY "Users can view own verification"
  ON verification_documents
  FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Admins can view all verifications"
  ON verification_documents
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_id = auth.uid() AND scope IN ('ADMIN', 'SUPER_ADMIN')
    )
  );

CREATE POLICY "Admins can update verifications"
  ON verification_documents
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_id = auth.uid() 
      AND scope = 'ADMIN'
      AND EXISTS (
        SELECT 1 FROM admin_users
        WHERE user_id = auth.uid()
        AND admin_role IN ('VERIFICATION_TEAM', 'OPERATIONS_ADMIN', 'SUPER_ADMIN')
      )
    )
  );
```

**5. Notifications (Users see only own)**
```sql
CREATE POLICY "Users can view own notifications"
  ON notifications
  FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can update own notifications"
  ON notifications
  FOR UPDATE
  USING (user_id = auth.uid());
```

---

## H. STORAGE BUCKET / ACCESS STRATEGY

### Supabase Storage Buckets

**1. `profile-photos` (Members-accessible)**
```
Visibility: authenticated (signed URLs after auth check)
Retention: 90 days if orphaned
Access Rules:
  - Users can upload only to their own folder: /users/{user_id}/*
  - Users can view photos if target's profile visibility = 'members'
  - Admins can view all photos
  - Public URL valid for 1 hour (signed)

Example path: s3://profile-photos/users/{user_id}/photo_1.jpg
```

**2. `verification-documents` (Private, Admin-only)**
```
Visibility: private (no public access)
Retention: 1 year after approval, then delete
Access Rules:
  - Users can upload only to /pending/{user_id}/*
  - Only verification admins can read: /admin/*
  - Automatic expiration of unreviewed docs after 30 days
  - All access logged in audit_logs

Example path: s3://verification-documents/pending/{user_id}/passport_2026-08-12.jpg
```

**3. `voice-messages` (Conversation participants)**
```
Visibility: private
Retention: 30 days auto-delete
Access Rules:
  - Only conversation participants can access own voice messages
  - Signed URLs valid for 15 minutes
  - Downloads logged to audit_logs

Example path: s3://voice-messages/{conversation_id}/{message_id}.webm
```

**4. `admin-uploads` (Admin-only)**
```
Visibility: private
Retention: 1 year
Access Rules:
  - Only admin scope users can upload/download
  - Super admin can delete
  - All operations logged

Example path: s3://admin-uploads/bulk-imports/{date}/members_batch_001.csv
```

### Storage Access Policies (RLS-equivalent for Storage)

```
Each bucket uses Storage ACLs:

profile-photos:
  - Authenticated users: read
  - Specific user folder: write/delete own only
  - Service role (backend): admin

verification-documents:
  - Specific user: read own pending folder
  - Admin users: read admin folder
  - Service role: admin

voice-messages:
  - Conversation participants: read/delete
  - Service role: admin

admin-uploads:
  - Admin users: write
  - Super admin: delete
  - Service role: admin
```

---

## I. MESSAGING & REALTIME RECOMMENDATION

### Current Implementation Assessment
Frontend messaging features:
- ✅ Text messages
- ✅ Voice messages (files)
- ✅ Unread counts per conversation
- ✅ Message status (SENT, DELIVERED, READ)
- ✅ Online status (isOnline)
- ✅ Last seen timestamps
- ✅ Conversation list with preview

### Architecture Recommendation

**TWO-PHASE APPROACH**:

**Phase 1 (MVP): REST Polling** ✓ Proceed at Checkpoint 3
```
- GET /api/v1/messages/{conversationId} → fetch messages
- POST /api/v1/messages/{conversationId} → send message
- PATCH /api/v1/messages/{id}/read → mark as read
- Frontend polls every 3-5 seconds (configurable)
- WebSocket optional but not required for MVP

Tradeoffs:
  ✓ Simpler backend implementation
  ✓ Works with any client (web, mobile)
  ✓ Easier to test and deploy
  ✗ Higher latency (3-5 second delay)
  ✗ More API requests to server
  ✗ Online status not realtime
```

**Phase 2 (Enhancement): Supabase Realtime** ← Future Phase
```
- Supabase Realtime channels for messages
- WebSocket for online status updates
- Instant message delivery
- Automatic sync across tabs

Implementation:
  - Use Supabase JS client in frontend
  - Backend uses Supabase PostgreSQL replication
  - No backend WebSocket needed
  - Optional encryption for voice messages
```

### Recommendation: START WITH REST (Phase 1)

**Reasoning**:
1. MVP can launch with REST APIs
2. Realtime is a nice-to-have, not must-have
3. REST APIs are simpler to test and debug
4. Can upgrade to Realtime in Phase 2 without breaking API contracts
5. Mobile team can implement easily with REST
6. REST with polling acceptable for matrimonial use case (less time-critical than gaming/chat apps)

### Implementation Details for Phase 1 (REST)

#### Message Status Transitions
```
User A sends message
  ├─ POST /api/v1/messages/{convId}
  │  └─ Returns message with status='SENT'
  │
  ├─ Backend stores in DB
  │  └─ status = 'SENT'
  │
User B polls GET /api/v1/messages/{convId}
  ├─ Message fetched
  │  └─ status = 'SENT'
  │
  ├─ Message displayed in UI
  │  └─ Auto-call PATCH /api/v1/messages/{id}/read
  │
  ├─ Backend updates
  │  └─ status = 'READ'
  │     read_by_user_ids = [user_b_id]
  │     updated_at = now()
  │
User A polls
  ├─ Sees status = 'READ'
  │  └─ "User read this message" indicator
```

#### Online Status (Polling Approach)
```
Frontend sends ping: GET /api/v1/users/me/activity
  └─ Backend records last_activity_at = now()
  └─ Returns list of active user IDs from last 5 minutes

Chat list displays isOnline based on:
  - last_activity_at < 5 minutes → isOnline = true
  - otherwise → isOnline = false, show lastSeen

Polling interval: 30 seconds (configurable)
```

---

## J. API ARCHITECTURE

### API Design Principles
1. **REST over HTTP** — No GraphQL (simpler for mobile)
2. **Versioned** — `/api/v1/` prefix on all endpoints
3. **Resource-oriented** — Nouns, not verbs (`/profiles` not `/getProfile`)
4. **Standardized responses** — All endpoints return consistent format
5. **Pagination** — Cursor-based for scalability
6. **Error codes** — Consistent error response format

### Response Format (All Endpoints)

**Success Response** (2xx)
```json
{
  "success": true,
  "data": {
    // Resource data here
  },
  "meta": {
    "pagination": {
      "cursor": "string",
      "limit": 10,
      "hasMore": true
    }
  },
  "timestamp": "2026-08-12T10:30:45Z"
}
```

**Error Response** (4xx, 5xx)
```json
{
  "success": false,
  "error": {
    "code": "INVALID_REQUEST",
    "message": "Email is required",
    "details": [
      {
        "field": "email",
        "message": "Must be a valid email address",
        "code": "INVALID_EMAIL"
      }
    ]
  },
  "timestamp": "2026-08-12T10:30:45Z"
}
```

### Status Codes
```
200 OK — Request succeeded
201 Created — Resource created
204 No Content — Success, no response body
400 Bad Request — Invalid input
401 Unauthorized — Auth required
403 Forbidden — Auth OK, but permission denied
404 Not Found — Resource not found
409 Conflict — Duplicate resource / state conflict
422 Unprocessable Entity — Validation failed
429 Too Many Requests — Rate limit exceeded
500 Internal Server Error — Unexpected error
503 Service Unavailable — Service down
```

### Pagination Strategy
```
GET /api/v1/matches/feed?limit=10&cursor=abc123

Response:
{
  "success": true,
  "data": [
    { ... match profile ... },
    { ... match profile ... },
    ...
  ],
  "meta": {
    "pagination": {
      "cursor": "next_cursor_xyz",
      "limit": 10,
      "hasMore": true
    }
  }
}

Next request: GET /api/v1/matches/feed?limit=10&cursor=xyz
```

### Rate Limiting
```
Headers:
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1691838645

Limits per user per hour:
- FREE tier: 100 API calls
- GOLD tier: 500 API calls
- PLATINUM tier: 2000 API calls
- ADMIN tier: Unlimited
```

---

## K. OPENAPI/SWAGGER STRATEGY

### Swagger Documentation

**File**: `backend/openapi.yaml` (auto-generated from code)

**Served at**: `GET /docs` (Swagger UI)

**API Endpoint**: `GET /openapi.json`

**Structure**:
```yaml
openapi: 3.0.0
info:
  title: DFX Nikah API
  description: Backend API for DFX Nikah matrimonial platform
  version: 1.0.0

servers:
  - url: http://localhost:3000/api/v1
  - url: https://api.dfxnikah.com/api/v1

paths:
  /auth/login:
    post:
      tags: [Authentication]
      summary: Login user
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/LoginRequest'
      responses:
        200:
          description: Login successful
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/AuthResponse'
        401:
          $ref: '#/components/responses/UnauthorizedError'
        422:
          $ref: '#/components/responses/ValidationError'
      
  # ... all 66 endpoints documented similarly

components:
  schemas:
    LoginRequest:
      type: object
      required:
        - email
        - password
      properties:
        email:
          type: string
          format: email
        password:
          type: string
          format: password
    
    # ... all request/response schemas
  
  securitySchemes:
    BearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT

security:
  - BearerAuth: []
```

**Auto-generation**: Use `@nestjs/swagger` decorators or equivalent to auto-generate from code annotations.

---

## L. PAYMENT/SUBSCRIPTION ARCHITECTURE

### Payment Flow

```
User clicks "Upgrade to GOLD"
        │
        ▼
Frontend: POST /api/v1/payments/intent
        │
        ├─ Request: { planId, billingCycle: 'MONTHLY' }
        │
        ▼
Backend:
        ├─ Verify user exists & has no active GOLD subscription
        ├─ Get plan details (price, currency)
        ├─ Create transaction record (status='PENDING')
        ├─ Call Razorpay/Stripe API: createPaymentIntent()
        │  ├─ amount = ₹1499 (GOLD monthly INR)
        │  ├─ currency = 'INR'
        │  ├─ description = 'GOLD Subscription'
        │  └─ metadata = { planId, userId, transactionId }
        │
        ▼
Response:
{
  "success": true,
  "data": {
    "clientSecret": "pi_xxx" (Stripe) / "order_xxx" (Razorpay),
    "orderId": "txn_12345",
    "amount": 1499,
    "currency": "INR",
    "keyId": "rzp_xxx" (Razorpay only)
  }
}
        │
        ▼
Frontend: Display payment form (Razorpay/Stripe SDK)
        │
        ├─ User enters card details
        ├─ Completes 3D Secure if required
        │
        ▼
Payment Gateway: Processes payment
        │
        ├─ SUCCESS / FAILED
        │
        ▼
Payment Gateway → Webhook:
        │
        POST /webhooks/razorpay (or /webhooks/stripe)
        │
        ├─ Verify webhook signature (critical!)
        ├─ Update transaction status to SUCCESS/FAILED
        ├─ If SUCCESS:
        │  ├─ Create subscription record (active)
        │  ├─ Set expiry_date = start_date + 1 month
        │  ├─ Update user subscription tier
        │  └─ Send confirmation email
        │
        ▼
Frontend polls: GET /api/v1/subscriptions/me
        │
        ├─ Receives updated subscription status
        ├─ Displays success message
        │
        ▼
User sees "GOLD Member" badge on dashboard
```

### Payment Verification (Server-Side Mandatory)

**Never trust client-side payment status!**

```typescript
// WRONG:
app.post('/api/v1/payments/confirm', (req, res) => {
  // Client sends { success: true } from payment form
  // ❌ VULNERABILITY: Client can fake success
  const { success } = req.body;
  if (success) {
    // Activate subscription
  }
});

// CORRECT:
app.post('/webhooks/razorpay', (req, res) => {
  const { order_id, payment_id } = req.body;
  
  // 1. Verify webhook signature
  const signature = crypto
    .createHmac('sha256', RAZORPAY_SECRET)
    .update(`${order_id}|${payment_id}`)
    .digest('hex');
  
  if (signature !== req.headers['x-razorpay-signature']) {
    return res.status(401).json({ error: 'Invalid signature' });
  }
  
  // 2. Query payment gateway for ground truth
  const payment = await razorpay.payments.fetch(payment_id);
  
  // 3. Only proceed if status = 'captured'
  if (payment.status === 'captured') {
    db.subscriptions.create({ userId, status: 'ACTIVE' });
    sendConfirmationEmail(user);
  }
});
```

### Subscription States & Transitions

```
FREE (no subscription)
  │
  ├─ User clicks "Upgrade"
  │  └─ Payment initiated
  │
  ▼
PENDING_PAYMENT
  │
  ├─ Payment succeeds (webhook)
  │  └─ Subscription starts
  │
  ▼
ACTIVE (GOLD/PLATINUM)
  │
  ├─ Monthly: Auto-renewal every 30 days
  │  ├─ Renewed automatically
  │  └─ expiry_date += 30 days
  │
  ├─ User cancels: set auto_renew = false
  │  └─ Subscription expires on expiry_date
  │
  ├─ Payment fails
  │  └─ expiry_date reached → EXPIRED
  │
  ▼
EXPIRED / CANCELLED
  │
  └─ User downgrades to FREE
```

### Idempotency for Payments

**Critical**: Webhook might be called multiple times!

```typescript
POST /webhooks/razorpay?X-Idempotency-Key={uuid}

{
  // Check if transaction already processed
  const existingTransaction = await db.transactions.findOne({
    gateway_payment_id: payment_id
  });
  
  if (existingTransaction) {
    // Already processed, return success without duplicate update
    return res.json({ success: true, message: 'Already processed' });
  }
  
  // First time processing
  await db.transactions.create({ ... });
  await db.subscriptions.create({ ... });
}
```

---

## M. ERROR HANDLING ARCHITECTURE

### Error Class Hierarchy

```typescript
class AppError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string,
    public details?: object
  ) {
    super(message);
  }
}

class ValidationError extends AppError {
  constructor(message: string, details: object) {
    super(400, 'VALIDATION_ERROR', message, details);
  }
}

class AuthenticationError extends AppError {
  constructor(message = 'Authentication required') {
    super(401, 'AUTHENTICATION_ERROR', message);
  }
}

class AuthorizationError extends AppError {
  constructor(message = 'Permission denied') {
    super(403, 'AUTHORIZATION_ERROR', message);
  }
}

class NotFoundError extends AppError {
  constructor(resource: string) {
    super(404, 'NOT_FOUND', `${resource} not found`);
  }
}

class ConflictError extends AppError {
  constructor(message: string) {
    super(409, 'CONFLICT', message);
  }
}

class RateLimitError extends AppError {
  constructor(retryAfter: number) {
    super(429, 'RATE_LIMIT_EXCEEDED', `Rate limit exceeded. Retry after ${retryAfter}s`);
  }
}

class InternalServerError extends AppError {
  constructor(message = 'Internal server error', originalError?: Error) {
    super(500, 'INTERNAL_SERVER_ERROR', message);
    if (originalError) {
      console.error('Internal error:', originalError);
    }
  }
}
```

### Global Error Handler

```typescript
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  const error = err instanceof AppError ? err : new InternalServerError('Unknown error', err);
  
  res.status(error.statusCode).json({
    success: false,
    error: {
      code: error.code,
      message: error.message,
      details: error.details,
      ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
    },
    timestamp: new Date().toISOString()
  });
  
  // Log to audit log
  auditLog.error({
    error: error.code,
    path: req.path,
    statusCode: error.statusCode,
    userId: req.user?.id,
    timestamp: new Date()
  });
});
```

---

## N. LOGGING STRATEGY

### Logging Levels
```
DEBUG   - Development only, verbose traces
INFO    - Important business events (login, payment)
WARN    - Recoverable issues (retry, degraded mode)
ERROR   - Non-blocking errors (failed email send)
FATAL   - System shutdown required errors
AUDIT   - All admin/security-relevant actions
```

### Log Destinations
```
Development:
  - Console (color-coded)
  - Local file (logs/app.log)

Production:
  - Centralized logging (Datadog, ELK, CloudWatch)
  - Audit logs in database (audit_logs table)
  - Error tracking (Sentry)
```

### Audit Logging (Database)
```
All admin actions logged to audit_logs:
  - User status changes
  - Verification approvals/rejections
  - Payment refunds
  - Permission changes
  - Profile deletions
  - CMS updates
  - Settings changes

Logged: timestamp, admin_id, action, entity_type, entity_id, old_value, new_value
```

---

## O. TESTING STRATEGY

### Test Categories

**Unit Tests** (40% coverage)
```
Controllers, Services, Utilities
Example:
  - AuthService.login() with valid/invalid credentials
  - MatchingService.filterMatches() with various filter combinations
  - ValidationPipe input validation
```

**Integration Tests** (40% coverage)
```
Service + Repository + Database
Example:
  - POST /api/v1/auth/login → Full user creation + session
  - PATCH /api/v1/profile/basic → Database update + RLS verification
  - POST /api/v1/messages → Message creation + unread count update
```

**E2E Tests** (20% coverage)
```
Full API flows across multiple endpoints
Example:
  - Complete user registration → onboarding → profile completion
  - Send interest → accept → create conversation → send message
  - User login → match discovery → send interest → payment flow
```

**Test Tools**:
```
- Jest for unit + integration tests
- Supertest for HTTP testing
- Supabase test client for database operations
- Seed test data from migrations
```

---

## P. MIGRATION STRATEGY

### 9 Migration Phases

```
supabase/migrations/

001_users_and_auth.sql
  - CREATE TABLE users
  - CREATE TABLE user_roles
  - CREATE INDEX on users.email
  - RLS: users table

002_profiles_and_preferences.sql
  - CREATE TABLE user_profiles
  - CREATE TABLE user_preferences
  - CREATE TABLE profile_photos
  - Indexes on gender, approval_status, completion_score
  - RLS: user_profiles, profile_photos

003_relationships_matching.sql
  - CREATE TABLE matches
  - CREATE TABLE interests
  - Indexes on profile_id, status
  - RLS: matches, interests

004_messaging.sql
  - CREATE TABLE conversations
  - CREATE TABLE conversation_participants
  - CREATE TABLE messages
  - Indexes on conversation_id, sender_id, status
  - RLS: conversations, messages

005_notifications.sql
  - CREATE TABLE notifications
  - Indexes on user_id, is_read
  - RLS: notifications

006_verification.sql
  - CREATE TABLE verification_documents
  - Indexes on user_id, status, submitted_at
  - RLS: verification_documents (admin only)

007_subscriptions_payments.sql
  - CREATE TABLE subscription_plans
  - CREATE TABLE subscriptions
  - CREATE TABLE transactions
  - Indexes on user_id, status, expiry_date
  - RLS: subscriptions (user can see own), transactions (admin only)

008_admin_audit.sql
  - CREATE TABLE admin_users
  - CREATE TABLE audit_logs
  - Indexes on admin_id, entity_type, created_at
  - RLS: admin_users (admin only), audit_logs (admin only)

009_cms_masterdata.sql
  - CREATE TABLE cms_faqs
  - CREATE TABLE master_data_countries
  - Indexes on status, is_active
  - RLS: cms_faqs (read-only for users), master_data (public)
```

### Execution
```
$ supabase db push               # Local development
$ supabase db push --remote      # Staging
$ supabase db push --remote prod # Production

Rollback (if needed):
$ supabase db reset              # Local only
Manual rollback via Supabase dashboard (production)
```

---

## Q. SECURITY ARCHITECTURE

### Authentication Security
- ✅ Supabase JWT verification (cryptographic)
- ✅ Refresh token rotation (optional enhancement)
- ✅ HTTPS only (TLS 1.2+)
- ✅ Secure cookies (HttpOnly, SameSite=Strict)
- ✅ Session timeout (15 min access, 7 days refresh)
- ✅ MFA support (Supabase Auth handles)

### Authorization Security
- ✅ Role-based access control (RBAC)
- ✅ Row-level security (RLS) on all sensitive tables
- ✅ Scope isolation (MEMBER/ADMIN/SUPER_ADMIN)
- ✅ Principle of least privilege (admins only get assigned roles)
- ✅ Permission checks on every endpoint

### Data Security
- ✅ Password hashing (bcrypt via Supabase)
- ✅ Sensitive data encryption in storage (government IDs)
- ✅ PII masking in logs
- ✅ Soft deletion for compliance (GDPR)
- ✅ Data retention policies (verification docs: 1 year)

### Storage Security
- ✅ Private buckets for sensitive files (verification, voice)
- ✅ Signed URLs with expiration (1 hour)
- ✅ Storage ACLs enforced
- ✅ No direct public URLs to sensitive data
- ✅ Supabase service-role key never exposed to frontend

### API Security
- ✅ Input validation (Zod schemas)
- ✅ Rate limiting (per user tier)
- ✅ CORS configured (whitelist origins)
- ✅ CSRF protection (if state-changing)
- ✅ SQL injection prevention (parameterized queries)
- ✅ XSS prevention (input sanitization)
- ✅ Secure headers (CSP, X-Frame-Options, etc.)

### Secrets Management
- ✅ `.env.local` (git-ignored)
- ✅ Supabase project secrets in dashboard
- ✅ GitHub Secrets for CI/CD
- ✅ No hardcoded secrets in code
- ✅ Rotate keys quarterly

### Audit & Compliance
- ✅ All admin actions logged
- ✅ Audit logs immutable (append-only)
- ✅ Email notifications for sensitive operations
- ✅ Admin action approval workflow (for super-admin changes)
- ✅ GDPR: data export + deletion endpoints

---

## R. MOBILE COMPATIBILITY STRATEGY

### Compatibility Checklist

**API Design**
- ✅ RESTful APIs (no web-specific assumptions)
- ✅ Versioned endpoints (`/api/v1/*`)
- ✅ Stable request/response contracts
- ✅ No web-only features (JavaScript, DOM)
- ✅ Consistent pagination (cursor-based)
- ✅ Standard HTTP status codes
- ✅ Standard error response format

**Authentication**
- ✅ JWT-based (works on all platforms)
- ✅ Supabase Auth compatible (SDKs available for iOS/Android)
- ✅ Refresh token support
- ✅ Session-less design (no cookie dependency)

**Data Contracts**
- ✅ ISO 8601 timestamps
- ✅ Standard JSON (no custom serialization)
- ✅ Explicit field naming (no abbreviations)
- ✅ Consistent snake_case or camelCase
- ✅ Stable field ordering (no reliance on position)

**Performance**
- ✅ Pagination for large datasets
- ✅ Cursor-based offset (not page numbers)
- ✅ Image compression on upload
- ✅ Efficient indexing on filter fields

**File Handling**
- ✅ File size limits enforced
- ✅ File type validation (whitelist)
- ✅ Multipart/form-data support
- ✅ Upload progress tracking (Content-Length)
- ✅ Resumable upload capability (optional)

**Offline Support** (Future)
- ✅ API idempotency (safe to retry)
- ✅ Idempotency keys on mutations
- ✅ Conflict resolution strategy (last-write-wins)

---

## S. RISKS & UNRESOLVED DECISIONS

### Risk #1: Payment Gateway Integration Complexity
**Severity**: HIGH  
**Issue**: Razorpay vs Stripe vs both? Webhook reliability?  
**Mitigation**: 
  - Design adapter pattern for payment gateways
  - Use webhook verification (critical)
  - Implement idempotency for retries
**Decision Required**: Confirm primary gateway (recommend Razorpay for India)

### Risk #2: Realtime Messaging Performance
**Severity**: MEDIUM  
**Issue**: REST polling adequate or need WebSocket?  
**Mitigation**: Start with REST (Phase 1), upgrade to Realtime (Phase 2)  
**Decision Required**: Accept REST polling for MVP?

### Risk #3: RLS Policy Complexity
**Severity**: MEDIUM  
**Issue**: 9+ RLS policies per table, testing required  
**Mitigation**: Create RLS testing suite, audit policies thoroughly  
**Decision Required**: Accept RLS approach or use app-level authorization only?

### Risk #4: Verification Document Privacy Compliance
**Severity**: MEDIUM  
**Issue**: Government IDs are highly sensitive (GDPR, data localization)  
**Mitigation**: Encrypt at rest, restrict access, auto-delete after 1 year  
**Decision Required**: Data residency requirements (EU, India, US)?

### Risk #5: Match Compatibility Algorithm Not Defined
**Severity**: LOW  
**Issue**: Frontend hard-codes compatibility score; backend algorithm needed  
**Mitigation**: Define algorithm in Phase 2, separate matching service  
**Decision Required**: AI-based or rule-based matching?

### Risk #6: Soft Deletion vs Hard Deletion
**Severity**: LOW  
**Issue**: GDPR "right to be forgotten" vs data retention  
**Mitigation**: Use soft deletion, auto-purge deleted rows after 90 days  
**Decision Required**: Accept soft deletion strategy?

### Risk #7: Admin Role Hierarchy Not Finalized
**Severity**: MEDIUM  
**Issue**: 11 admin roles with overlapping permissions  
**Mitigation**: Create RACI matrix, implement role testing  
**Decision Required**: Role definitions approved?

### Unresolved Decisions

- [ ] Primary payment gateway: Razorpay? Stripe? Both?
- [ ] Realtime messaging: MVP with REST or require WebSocket?
- [ ] RLS policies: Database-enforced or app-layer only?
- [ ] Admin role approval: All 11 roles needed, or subset?
- [ ] Data residency: EU-only, India-only, or global?
- [ ] Encryption: At-rest only or in-transit (TLS sufficient)?
- [ ] Backup strategy: Daily? Retention period?
- [ ] Disaster recovery: RTO? RPO? (Recovery Time/Point Objective)

---

## T. EXACT FILES THAT WILL BE CREATED

### Backend Implementation Files (~120 files)

**Core Configuration** (5 files):
```
backend/src/config/
├── database.ts
├── auth.ts
├── storage.ts
├── payment.ts
└── env.ts
```

**Middleware** (6 files):
```
backend/src/middleware/
├── auth.ts
├── authorization.ts
├── validation.ts
├── errorHandler.ts
├── logging.ts
└── cors.ts
```

**Modules** (80+ files across 11 modules):
```
backend/src/modules/
├── auth/ (4 files)
├── profile/ (4 files)
├── matching/ (4 files)
├── messaging/ (4 files)
├── interests/ (4 files)
├── preferences/ (3 files)
├── notifications/ (3 files)
├── verification/ (3 files)
├── subscription/ (4 files)
├── payments/ (5 files + webhooks.ts)
├── admin/ (4 files)
├── super-admin/ (4 files)
├── master-data/ (3 files)
└── cms/ (3 files)
```

**Data Layer** (15+ files):
```
backend/src/repositories/
├── base.repository.ts
├── user.repository.ts
├── profile.repository.ts
├── conversation.repository.ts
├── message.repository.ts
├── match.repository.ts
├── interest.repository.ts
├── subscription.repository.ts
├── transaction.repository.ts
└── admin.repository.ts
```

**Business Logic** (10 files):
```
backend/src/services/
├── auth.service.ts
├── profile.service.ts
├── matching.service.ts
├── messaging.service.ts
├── notification.service.ts
├── verification.service.ts
├── payment.service.ts
├── storage.service.ts
└── audit.service.ts
```

**Guards, Pipes, Utils** (10+ files):
```
backend/src/guards/ (3 files)
backend/src/pipes/ (2 files)
backend/src/utils/ (5 files)
backend/src/types/ (3 files)
```

**Root Files** (3 files):
```
backend/
├── src/app.ts
├── package.json
└── tsconfig.json
```

**Tests** (50+ files):
```
backend/tests/
├── unit/ (20+ files)
├── integration/ (20+ files)
└── e2e/ (10+ files)
```

**Database Migrations** (9 files):
```
supabase/migrations/
├── 001_users_and_auth.sql
├── 002_profiles_and_preferences.sql
├── 003_relationships_matching.sql
├── 004_messaging.sql
├── 005_notifications.sql
├── 006_verification.sql
├── 007_subscriptions_payments.sql
├── 008_admin_audit.sql
└── 009_cms_masterdata.sql
```

**Documentation** (1 file):
```
backend/
└── README.md
```

**Configuration** (2 files):
```
backend/
├── .env.example
└── jest.config.js
```

**Total Files**: ~160+ TypeScript files + 9 SQL migrations + configs

---

## SUMMARY

**Checkpoint 2 Complete**.

**All 20 Deliverables Provided**:
- A. Final architecture diagram ✓
- B. Backend folder structure ✓
- C. Complete database schema (16 entities) ✓
- D. Entity relationship diagram ✓
- E. Supabase Auth strategy ✓
- F. Role/permission model (11 admin roles + 3 user tiers) ✓
- G. RLS strategy (5+ policies) ✓
- H. Storage bucket/access strategy (4 buckets) ✓
- I. Messaging/realtime recommendation (REST Phase 1, Realtime Phase 2) ✓
- J. API architecture (REST, versioned, standardized responses) ✓
- K. OpenAPI/Swagger strategy ✓
- L. Payment/subscription architecture ✓
- M. Error handling architecture ✓
- N. Logging strategy ✓
- O. Testing strategy (unit, integration, E2E) ✓
- P. Migration strategy (9 phases) ✓
- Q. Security architecture (auth, authz, data, storage, API, audit) ✓
- R. Mobile compatibility strategy ✓
- S. Risks & unresolved decisions (7 risks, 8 decisions) ✓
- T. Exact files to be created (~160 files) ✓

**Status**: AWAITING APPROVAL TO PROCEED TO CHECKPOINT 3.

---

**Critical Questions Requiring Approval**:
1. ✅ Supabase Auth as primary authority — approved?
2. ✅ REST polling for messaging (Phase 1) instead of immediate WebSocket — approved?
3. ✅ RLS policies for database-level access control — approved?
4. ❓ Payment gateway: Razorpay, Stripe, or both?
5. ❓ Admin roles: All 11 needed or reduced set?
6. ❓ Data residency: Any specific requirements?
7. ❓ Soft deletion strategy for GDPR — approved?

**Next Phase**: CHECKPOINT 3 will cover:
- Supabase project setup
- Migration execution (dry-run)
- Database initialization
- Initial seed data
- Connection testing
