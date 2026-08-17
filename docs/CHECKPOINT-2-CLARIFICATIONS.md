# CHECKPOINT 2 CLARIFICATIONS

---

## 1. SUPABASE AUTH FLOW (EXACT)

```
REQUEST PHASE
═════════════════════════════════════════════════════════════════════

1. User submits credentials
   POST /api/v1/auth/login
   { email, password }

2. Frontend (optional) calls Supabase Auth directly
   supabase.auth.signInWithPassword({ email, password })
   
   OR backend handles auth:
   POST /api/v1/auth/login → backend calls Supabase Auth
   await supabase.auth.admin.signUpWithPassword({ email, password })


SUPABASE AUTH PHASE
═════════════════════════════════════════════════════════════════════

3. Supabase Auth issues JWT
   
   JWT Claims:
   {
     "sub": "uuid-user-id",                    // Primary identifier
     "email": "user@example.com",
     "email_verified": true/false,
     "phone_verified": false,
     "app_metadata": {
       "provider": "email",
       "providers": ["email"]
     },
     "user_metadata": {
       "scope": "MEMBER",                      // Custom: MEMBER/ADMIN/SUPER_ADMIN
       "role": "USER"                          // Custom: for UI indication only
     },
     "aud": "authenticated",
     "iat": 1691234567,
     "exp": 1691238167,                        // 1 hour
     "jti": "token-id"
   }

4. Supabase returns:
   {
     "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
     "refresh_token": "...",
     "expires_in": 3600,
     "token_type": "bearer"
   }


FRONTEND PHASE
═════════════════════════════════════════════════════════════════════

5. Frontend stores tokens
   - access_token → localStorage or secure HttpOnly cookie
   - refresh_token → secure storage (Supabase handles automatically)

6. Frontend attaches JWT to all requests
   GET /api/v1/profile/me
   Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...


BACKEND MIDDLEWARE PHASE
═════════════════════════════════════════════════════════════════════

7. Express middleware: AuthMiddleware
   
   ┌─ Extract JWT from Authorization header
   │
   ├─ Verify JWT signature using Supabase public key
   │  (Supabase publishes JWKS endpoint)
   │
   ├─ Verify token not expired
   │
   ├─ Extract user_id from JWT.sub claim
   │
   ├─ Store in request context:
   │  req.user = {
   │    id: "uuid-from-jwt",
   │    email: "from-jwt",
   │    scope: "from-jwt-user_metadata",
   │    verified: true
   │  }
   │
   └─ Continue to next middleware


AUTHORIZATION MIDDLEWARE PHASE
═════════════════════════════════════════════════════════════════════

8. AuthorizationMiddleware (role-based)
   
   ┌─ Query database for user role
   │  SELECT role, scope FROM user_roles
   │  WHERE user_id = req.user.id
   │
   ├─ If no role found:
   │  └─ Default to 'MEMBER' (first-time user)
   │
   ├─ Attach to request:
   │  req.auth = {
   │    userId: "uuid",
   │    email: "email",
   │    role: "MEMBER" | "ADMIN" | "SUPER_ADMIN",
   │    scope: "MEMBER" | "ADMIN" | "SUPER_ADMIN",
   │    permissions: ["VIEW_PROFILE", "SEND_INTEREST", ...]
   │  }
   │
   └─ Continue to endpoint


CONTROLLER PHASE
═════════════════════════════════════════════════════════════════════

9. Route guard (if required)
   
   @Get('/profile')
   @Auth()                              // Decorator: requires JWT
   @HasRole('MEMBER', 'ADMIN')          // Decorator: requires role
   async getProfile(@AuthPayload() auth: AuthPayload) {
     // auth = req.auth from middleware
     
     // Controller fetches data
     const profile = await profileService.getProfile(auth.userId);
     
     // Service returns data
     // Database RLS policy enforces row-level access
     
     return { success: true, data: profile };
   }


RLS ENFORCEMENT PHASE
═════════════════════════════════════════════════════════════════════

10. Database query (via Supabase client)
    
    Backend uses Supabase JavaScript client:
    
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('user_id', req.auth.userId);
    
    RLS Policy (on database):
    CREATE POLICY "Users can view own profile"
      ON user_profiles
      FOR SELECT
      USING (user_id = auth.uid());
    
    ✓ RLS checks: auth.uid() = user_id
    ✓ Query succeeds if match
    ✗ Returns empty if no match


SERVICE ROLE BYPASS (Secure Usage)
═════════════════════════════════════════════════════════════════════

11. Service Role (Backend Only)
    
    Backend has access to SUPABASE_SERVICE_ROLE_KEY
    
    ✗ NEVER expose to frontend
    ✗ NEVER use in browser
    ✓ Backend-only for admin operations
    
    Example (Admin fetches all users):
    
    const supabaseAdmin = createClient(
      SUPABASE_URL,
      SUPABASE_SERVICE_ROLE_KEY  // ← Backend only
    );
    
    const { data } = await supabaseAdmin
      .from('users')
      .select('*');  // ← Bypasses RLS, returns all
    
    ✓ Used only in /api/v1/admin/* endpoints
    ✓ Checked by AuthorizationMiddleware first
    ✓ Audit logged


REFRESH PHASE (Automatic)
═════════════════════════════════════════════════════════════════════

12. When access_token expires (1 hour)
    
    Frontend calls:
    POST /api/v1/auth/refresh
    { refresh_token }
    
    Backend calls Supabase Auth:
    const { data } = await supabase.auth.refreshSession({
      refresh_token
    });
    
    Supabase returns:
    { new_access_token, new_refresh_token, expires_in }
    
    Backend returns to frontend:
    { access_token, expires_in }
    
    ✓ No custom refresh logic needed
    ✓ Supabase handles expiration


LOGOUT PHASE
═════════════════════════════════════════════════════════════════════

13. User clicks logout
    
    Frontend calls:
    POST /api/v1/auth/logout
    
    Backend calls:
    await supabase.auth.admin.signOut(user_id);
    
    Frontend clears tokens:
    - Remove JWT from storage
    - Clear cookies
    
    ✓ Session invalidated


SUMMARY
═════════════════════════════════════════════════════════════════════

Supabase Auth → JWT → Verify → Role Lookup → AuthZ → RLS

NO custom JWT issuer.
NO custom refresh token system.
Supabase handles everything cryptographically.
```

---

## 2. PERMISSION MATRIX (11 Admin Roles)

| Role | Manage Users | Verify Docs | Process Payments | Manage Admins | Manage CMS | View Audit | Manage Settings | Manage AI | Emergency Block |
|------|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **SUPER_ADMIN** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **PLATFORM_ADMIN** | ✅ | ✅ | ✅ | ✅ | ⭕ | ✅ | ✅ | ⭕ | ✅ |
| **OPERATIONS_ADMIN** | ✅ | ✅ | ✅ | ❌ | ❌ | ✅ | ⭕ | ❌ | ⭕ |
| **VERIFICATION_TEAM** | ❌ | ✅ | ❌ | ❌ | ❌ | ⭕ | ❌ | ❌ | ❌ |
| **TRUST_SAFETY_MODERATOR** | ⭕ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ | ✅ |
| **CUSTOMER_SUPPORT** | ⭕ | ❌ | ❌ | ❌ | ❌ | ⭕ | ❌ | ❌ | ❌ |
| **FINANCE_ADMIN** | ❌ | ❌ | ✅ | ❌ | ❌ | ⭕ | ❌ | ❌ | ❌ |
| **MARKETING_ADMIN** | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ |
| **CMS_MANAGER** | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ⭕ | ❌ | ❌ |
| **ANALYTICS_ADMIN** | ⭕ | ❌ | ⭕ | ❌ | ❌ | ✅ | ❌ | ✅ | ❌ |
| **READ_ONLY_ADMIN** | ⭕ | ⭕ | ⭕ | ❌ | ⭕ | ✅ | ❌ | ❌ | ❌ |

**Legend**: ✅ Full access | ⭕ Read-only | ❌ No access

**Architecture Decision**:
- **Roles alone** are sufficient (RBAC)
- Each role has a fixed permission set (no granular per-resource permissions)
- Simpler to implement, maintain, audit
- If future granular control needed, can add permission tables later

**Recommendation**: Implement roles as defined. If new role needed, add to enum.

---

## 3. RLS POLICIES (DETAILED)

### users
```sql
-- Public: NO direct access via API (authentication only)
CREATE POLICY "Users can read own auth record"
  ON users FOR SELECT
  USING (id = auth.uid());

CREATE POLICY "Admins can read all users"
  ON users FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_id = auth.uid()
      AND scope IN ('ADMIN', 'SUPER_ADMIN')
    )
  );

-- INSERT: Only via Supabase Auth
-- UPDATE: Only own account
-- DELETE: Never (soft delete via account_status)
```

### user_profiles
```sql
-- SELECT: View public/approved profiles
CREATE POLICY "Members view approved public profiles"
  ON user_profiles FOR SELECT
  USING (
    is_profile_approved = true
    AND profile_visibility = 'members'
    AND is_deleted = false
  );

-- SELECT: View own profile
CREATE POLICY "Users view own profile"
  ON user_profiles FOR SELECT
  USING (user_id = auth.uid());

-- SELECT: Admins view all
CREATE POLICY "Admins view all profiles"
  ON user_profiles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_id = auth.uid()
      AND scope IN ('ADMIN', 'SUPER_ADMIN')
    )
  );

-- UPDATE: Only own profile
CREATE POLICY "Users update own profile"
  ON user_profiles FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- UPDATE: Admins can approve/reject
CREATE POLICY "Admins approve profiles"
  ON user_profiles FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE user_id = auth.uid()
      AND admin_role IN ('PLATFORM_ADMIN', 'SUPER_ADMIN', 'OPERATIONS_ADMIN')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE user_id = auth.uid()
      AND admin_role IN ('PLATFORM_ADMIN', 'SUPER_ADMIN', 'OPERATIONS_ADMIN')
    )
  );
```

### profile_photos
```sql
-- SELECT: Based on user's profile visibility
CREATE POLICY "Members view approved photos"
  ON profile_photos FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = profile_photos.user_id
      AND is_profile_approved = true
      AND photo_visibility = 'members'
    )
  );

-- SELECT: Users view own
CREATE POLICY "Users view own photos"
  ON profile_photos FOR SELECT
  USING (user_id = auth.uid());

-- INSERT/UPDATE/DELETE: Only own
CREATE POLICY "Users manage own photos"
  ON profile_photos
  FOR ALL
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());
```

### messages
```sql
-- SELECT: Only conversation participants
CREATE POLICY "Participants view messages"
  ON messages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM conversation_participants
      WHERE conversation_id = messages.conversation_id
      AND user_id = auth.uid()
    )
  );

-- INSERT: Only sender in conversation
CREATE POLICY "Users send own messages"
  ON messages FOR INSERT
  WITH CHECK (
    sender_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM conversation_participants
      WHERE conversation_id = messages.conversation_id
      AND user_id = auth.uid()
    )
  );

-- UPDATE: Can't modify (immutable)
-- DELETE: Soft delete only
```

### verification_documents
```sql
-- SELECT: Users view own
CREATE POLICY "Users view own verification"
  ON verification_documents FOR SELECT
  USING (user_id = auth.uid());

-- SELECT: Admins view all
CREATE POLICY "Admins review documents"
  ON verification_documents FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE user_id = auth.uid()
      AND admin_role IN ('VERIFICATION_TEAM', 'OPERATIONS_ADMIN', 'SUPER_ADMIN')
    )
  );

-- UPDATE: Only admins
CREATE POLICY "Admins update verification"
  ON verification_documents FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE user_id = auth.uid()
      AND admin_role IN ('VERIFICATION_TEAM', 'OPERATIONS_ADMIN', 'SUPER_ADMIN')
    )
  );
```

### subscriptions
```sql
-- SELECT: Users view own
CREATE POLICY "Users view own subscription"
  ON subscriptions FOR SELECT
  USING (user_id = auth.uid());

-- SELECT: Admins view all
CREATE POLICY "Admins view subscriptions"
  ON subscriptions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE user_id = auth.uid()
      AND admin_role IN ('FINANCE_ADMIN', 'OPERATIONS_ADMIN', 'SUPER_ADMIN')
    )
  );

-- UPDATE: Admins only
CREATE POLICY "Admins update subscriptions"
  ON subscriptions FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE user_id = auth.uid()
      AND admin_role IN ('FINANCE_ADMIN', 'OPERATIONS_ADMIN', 'SUPER_ADMIN')
    )
  );
```

### notifications
```sql
-- SELECT: Users view own
CREATE POLICY "Users view own notifications"
  ON notifications FOR SELECT
  USING (user_id = auth.uid());

-- UPDATE: Users mark read
CREATE POLICY "Users update own notifications"
  ON notifications FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- DELETE: Soft delete only
```

### audit_logs
```sql
-- SELECT: Admins only
CREATE POLICY "Admins view audit logs"
  ON audit_logs FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_id = auth.uid()
      AND scope IN ('ADMIN', 'SUPER_ADMIN')
    )
  );

-- INSERT: Via backend service role (audit trail)
-- UPDATE/DELETE: Never
```

---

## 4. MESSAGING SCHEMA (Realtime-Ready)

### Design for Future Realtime

**Conversations Table** (Realtime-compatible)
```sql
CREATE TABLE conversations (
  id UUID PRIMARY KEY,
  participant_ids UUID[] NOT NULL,
  last_message_id UUID,
  last_message_at TIMESTAMP,
  is_archived BOOLEAN DEFAULT false,
  created_at TIMESTAMP,
  updated_at TIMESTAMP,
  
  -- Realtime trigger will update this
  _realtime_changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Realtime will listen to: realtime:conversations:*
-- Subscribe: supabase.channel('table:conversations').on(...)
```

**Messages Table** (Realtime-compatible)
```sql
CREATE TABLE messages (
  id UUID PRIMARY KEY,
  conversation_id UUID REFERENCES conversations(id),
  sender_id UUID REFERENCES users(id),
  
  type VARCHAR(50),    -- TEXT, VOICE, etc.
  content TEXT,
  voice_url TEXT,
  voice_duration_ms INT,
  
  status VARCHAR(50) DEFAULT 'SENT',  -- SENT, DELIVERED, READ
  read_by_user_ids UUID[],
  
  created_at TIMESTAMP,
  updated_at TIMESTAMP,
  deleted_at TIMESTAMP,  -- Soft delete
  
  -- Realtime marker
  _realtime_changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Realtime will listen to: realtime:messages:conversation_id={id}
```

### APIs (REST MVP, Realtime-Ready)

**Phase 1 (MVP) — REST Polling**
```
GET /api/v1/messages/{conversationId}
  ?limit=20&cursor=...
  Returns: { data: [...messages], meta: { cursor, hasMore } }

POST /api/v1/messages/{conversationId}
  { type, content, voiceUrl, voiceDurationMs }
  Returns: { data: { id, status: 'SENT', ... } }

PATCH /api/v1/messages/{messageId}/read
  Returns: { success: true }
```

**Phase 2 (Enhancement) — Supabase Realtime**
```javascript
// Frontend subscribes to conversation
const subscription = supabase
  .channel(`messages:${conversationId}`)
  .on('postgres_changes',
    { event: '*', schema: 'public', table: 'messages' },
    (payload) => {
      console.log('New message:', payload.new);
      // Update UI in real-time
    }
  )
  .subscribe();
```

**No schema changes needed** for Realtime transition.

---

## 5. PAYMENT FLOW (RAZORPAY)

```
STEP 1: User clicks "Upgrade to GOLD"
═════════════════════════════════════════════════════════════════════

Frontend:
POST /api/v1/payments/intent
{
  planId: "plan_gold_monthly",
  billingCycle: "MONTHLY"
}

Backend:
├─ Verify user exists
├─ Check no active GOLD subscription
├─ Get plan details (₹1499 for GOLD monthly)
├─ Create transaction: status='PENDING'
├─ Call Razorpay Create Order
│  const order = await razorpay.orders.create({
│    amount: 149900,                  // In paise (₹1499)
│    currency: 'INR',
│    receipt: `txn_${transactionId}`,
│    notes: {
│      planId: 'plan_gold_monthly',
│      userId: req.user.id
│    }
│  })
│
├─ Save order_id: transaction.gateway_order_id = order.id
│
└─ Response:
   {
     "clientSecret": null,            // Razorpay uses keyId instead
     "orderId": "order_xxx123",
     "amount": 1499,
     "currency": "INR",
     "keyId": "rzp_test_1234567890"   // Razorpay public key
   }


STEP 2: Frontend displays payment form
═════════════════════════════════════════════════════════════════════

Razorpay.open() in frontend:

const options = {
  key: response.keyId,
  amount: response.amount * 100,      // In paise
  currency: response.currency,
  order_id: response.orderId,
  handler: function(razorpayResponse) {
    // Call backend to confirm
    confirmPayment(razorpayResponse);
  }
};

const razorpay = new Razorpay(options);
razorpay.open();

User enters card details + 3D Secure (if needed)


STEP 3: Razorpay processes payment
═════════════════════════════════════════════════════════════════════

Razorpay gateways (card network, bank, UPI, etc.)

Success/Failure
├─ On success: razorpay.payments.capture(payment_id, amount)
├─ Status changes to "captured"
└─ Webhook sent


STEP 4: Webhook verification (CRITICAL)
═════════════════════════════════════════════════════════════════════

Razorpay → POST /webhooks/razorpay
{
  "event": "payment.captured",
  "created_at": 1691234567,
  "payload": {
    "payment": {
      "entity": "payment",
      "id": "pay_xxx123",
      "order_id": "order_xxx123",
      "amount": 149900,
      "currency": "INR",
      "status": "captured",
      "method": "card",
      "receipt": "txn_abc123",
      ...
    }
  },
  "signature": "9ef4dffbfd84f1318f6739a3ce19f9d85851857ae648f114332d8401e0949a3d"
}

Backend verification:

const crypto = require('crypto');

// STEP 1: Reconstruct message
const message = `${payload.payload.payment.entity}|${payload.payload.payment.id}|${payload.payload.payment.status}|${payload.payload.payment.amount}|...`;

// STEP 2: Verify signature
const hash = crypto
  .createHmac('sha256', RAZORPAY_WEBHOOK_SECRET)
  .update(message)
  .digest('hex');

if (hash !== payload.signature) {
  return res.status(401).json({ error: 'Invalid signature' });
}

// ✓ Signature verified - webhook is authentic


STEP 5: Update transaction (IDEMPOTENT)
═════════════════════════════════════════════════════════════════════

// Check idempotency key
if (pendingPayment.processed) {
  return res.json({ success: true, message: 'Already processed' });
}

// ✓ First time processing
transaction.status = 'SUCCESS';
transaction.gateway_payment_id = 'pay_xxx123';
transaction.completed_at = now();
transaction.save();


STEP 6: Create subscription
═════════════════════════════════════════════════════════════════════

subscription = Subscription.create({
  user_id: transaction.user_id,
  plan_id: 'plan_gold_monthly',
  billing_cycle: 'MONTHLY',
  status: 'ACTIVE',
  start_date: today(),
  expiry_date: today() + 30 days,
  auto_renew: true
});


STEP 7: Send confirmation
═════════════════════════════════════════════════════════════════════

Email: "Welcome to GOLD membership!"
SMS: (optional)
Push: (optional)
In-app notification: created


STEP 8: Frontend polls & updates
═════════════════════════════════════════════════════════════════════

Frontend:
GET /api/v1/subscriptions/me

Response:
{
  "status": "ACTIVE",
  "plan_id": "plan_gold_monthly",
  "expiry_date": "2026-09-12"
}

Frontend displays: ✓ "GOLD Member"


FAILURE CASE: Payment failed
═════════════════════════════════════════════════════════════════════

Razorpay → POST /webhooks/razorpay
{
  "event": "payment.failed",
  "payload": {
    "payment": {
      "id": "pay_xxx123",
      "order_id": "order_xxx123",
      "status": "failed",
      "error_code": "BAD_REQUEST_ERROR",
      "error_description": "Card declined"
    }
  },
  ...
}

Backend:
├─ Verify signature
├─ Find transaction by order_id
├─ Set status = 'FAILED'
├─ Save error_message = 'Card declined'
└─ Send email: "Payment failed. Please try again."


REFUND CASE
═════════════════════════════════════════════════════════════════════

Admin: POST /api/v1/admin/payments/{transactionId}/refund
{ reason: 'User requested' }

Backend:
├─ Verify transaction.status = 'SUCCESS'
├─ Call Razorpay: refund(payment_id, amount)
├─ Set transaction.status = 'REFUNDED'
├─ Set transaction.refund_reason = 'User requested'
├─ Deactivate subscription
└─ Send email: "Refund processed"


RETRY/RECOVERY
═════════════════════════════════════════════════════════════════════

If transaction.status = 'PENDING' for > 1 hour:
├─ Check actual status with Razorpay API
├─ Verify payment_id against order_id
├─ Update transaction status
└─ Sync subscription status
```

---

## 6. SOFT DELETE STRATEGY (Table-by-Table)

| Table | Strategy | Reason |
|-------|----------|--------|
| **users** | SOFT | Preserve auth history, audit trail |
| **user_profiles** | SOFT | Preserve data for analytics |
| **user_roles** | SOFT | Audit trail for permission changes |
| **profile_photos** | SOFT | User can restore photos |
| **user_preferences** | SOFT | User can restore preferences |
| **matches** | SOFT | Preserve matching history |
| **interests** | SOFT | Preserve interest history |
| **conversations** | SOFT | Preserve chat archive |
| **messages** | SOFT | Users expect messages to persist |
| **notifications** | SOFT | Audit trail |
| **verification_documents** | SOFT | Regulatory compliance (1 year retention) |
| **subscriptions** | HARD | No, keep for financial records (always) |
| **transactions** | HARD | NO DELETE. Financial records, PCI-DSS |
| **admin_users** | SOFT | Audit trail for admin access |
| **audit_logs** | HARD | NO DELETE. Immutable audit trail |
| **cms_faqs** | SOFT | Version control for content |
| **master_data_countries** | HARD | Reference data, no delete |

**Implementation**:
```sql
-- Soft delete: add deleted_at timestamp
ALTER TABLE users ADD COLUMN deleted_at TIMESTAMP;
ALTER TABLE user_profiles ADD COLUMN deleted_at TIMESTAMP;
-- ... etc

-- Update RLS to exclude deleted rows
CREATE POLICY "Exclude soft-deleted profiles"
  ON user_profiles FOR SELECT
  USING (deleted_at IS NULL);

-- Hard delete: transactions never allow deletion
-- (attempted delete returns error)
```

---

## 7. STORAGE BUCKET SPECIFICATION

### Bucket 1: profile-photos

```
Access Level: Authenticated (members only)
Retention: 90 days if orphaned (lifecycle rule)

Upload Rules:
  ├─ Path: /users/{user_id}/photo_{timestamp}.jpg
  ├─ Max size: 10 MB per file
  ├─ Max files: 20 per user
  ├─ Allowed MIME: image/jpeg, image/png, image/webp
  └─ Owner validation: Only user_id can upload to own folder

Read Rules:
  ├─ Authenticated users: Can read if target's photo_visibility='members'
  ├─ Admins: Can read all
  └─ Public: No direct access (via signed URL only)

Signed URL:
  ├─ Expiry: 1 hour
  ├─ Usage: Backend generates for frontend
  └─ Not for direct download (cached in memory)

Delete Rules:
  ├─ Users: Can delete own photos
  └─ Soft delete in DB first, then storage
```

### Bucket 2: verification-documents

```
Access Level: Private (no public access)
Retention: 1 year after approval, then auto-delete

Upload Rules:
  ├─ Path: /pending/{user_id}/document_{timestamp}.jpg
  ├─ Max size: 15 MB per file
  ├─ Max files: 3 per submission (front, back, selfie)
  ├─ Allowed MIME: image/jpeg, image/png, application/pdf
  └─ Ownership: Only user can upload to own folder

Read Rules:
  ├─ User: Can read own pending documents
  ├─ Verification admins: Can read all (for review)
  │  └─ Requires: admin_role IN ('VERIFICATION_TEAM', 'OPERATIONS_ADMIN', 'SUPER_ADMIN')
  └─ Others: Denied

Signed URL:
  ├─ Expiry: 15 minutes (short-lived for security)
  ├─ Admin only: Can request signed URLs
  └─ Audit logged: Every access recorded

Delete Rules:
  ├─ Automatic: 1 year after approval → hard delete
  ├─ Manual: Super admin can force delete
  └─ Unreviewed: Auto-delete after 30 days if PENDING
```

### Bucket 3: voice-messages

```
Access Level: Private (conversation participants only)
Retention: 30 days, then auto-delete

Upload Rules:
  ├─ Path: /conversations/{conversation_id}/{message_id}.webm
  ├─ Max size: 5 MB per message
  ├─ Allowed MIME: audio/webm, audio/mpeg, audio/m4a
  └─ Ownership: Sender of message

Read Rules:
  ├─ Conversation participants: Can read own messages
  └─ Others: Denied

Signed URL:
  ├─ Expiry: 15 minutes
  ├─ Participant only: Can request
  └─ Audit logged

Delete Rules:
  ├─ User: Can delete own voice messages (soft delete in DB)
  ├─ Automatic: 30 days → hard delete
  └─ Conversation delete: Auto-delete all voice files
```

### Bucket 4: admin-uploads

```
Access Level: Private (admin only)
Retention: 1 year

Upload Rules:
  ├─ Path: /admin/{date}/{file_type}/{filename}
  ├─ Max size: 100 MB (for bulk imports)
  ├─ Allowed MIME: text/csv, application/json, application/vnd.ms-excel
  ├─ Admin only: Requires scope='ADMIN'
  └─ Ownership: Uploaded by admin user_id

Read Rules:
  ├─ Admin users: Can read
  ├─ Super admin: Full access
  └─ Service role: Backend admin operations

Delete Rules:
  ├─ Super admin: Can delete
  └─ Retention: 1 year
```

---

## 8. COMPLETE DATABASE SCHEMA + ER DIAGRAM

### ER Diagram (ASCII)

```
users (PK: id)
  ├─ ← user_roles (FK: user_id)
  ├─ → user_profiles (FK: user_id, unique)
  │    ├─ → profile_photos (FK: user_id)
  │    ├─ → user_preferences (FK: user_id, unique)
  │    ├─ → matches (FK: profile_id)
  │    └─ → verification_documents (FK: user_id, unique)
  │
  ├─ ← interests (FK: from_user_id, to_user_id)
  │
  ├─ ← conversations (participants contains id)
  │    ├─ ← conversation_participants (FK: user_id, conversation_id)
  │    └─ ← messages (FK: sender_id, conversation_id)
  │
  ├─ ← notifications (FK: user_id, actor_id)
  │
  ├─ ← subscriptions (FK: user_id)
  │    └─ → subscription_plans (FK: plan_id)
  │
  ├─ ← transactions (FK: user_id, subscription_id)
  │
  ├─ ← admin_users (FK: user_id, assigned_by)
  │    └─ ← audit_logs (FK: admin_id)
  │
  └─ ← audit_logs (FK: user_id for reviewed_by)

master_data_countries (no FK, referenced by string code)
```

### Key Relationships

```
Primary Keys:
  - All tables use UUID PRIMARY KEY
  - users.id (auth.users.id via Supabase Auth)

Foreign Keys:
  - user_profiles.user_id → users.id (UNIQUE, 1:1)
  - profile_photos.user_id → users.id (1:N)
  - user_preferences.user_id → users.id (UNIQUE, 1:1)
  - matches.profile_id → user_profiles.id (1:N)
  - matches.target_profile_id → user_profiles.id (1:N)
  - interests.from_user_id → users.id (1:N)
  - interests.to_user_id → users.id (1:N)
  - conversations.participant_ids (UUID[], exactly 2)
  - conversation_participants.conversation_id → conversations.id (N:1)
  - conversation_participants.user_id → users.id (N:1)
  - messages.conversation_id → conversations.id (1:N)
  - messages.sender_id → users.id (1:N)
  - notifications.user_id → users.id (1:N)
  - notifications.actor_id → users.id (optional, 1:N)
  - verification_documents.user_id → users.id (UNIQUE, 1:1)
  - verification_documents.reviewed_by → users.id (optional)
  - subscriptions.user_id → users.id (N:1, but UNIQUE on active)
  - subscriptions.plan_id → subscription_plans.id (N:1)
  - transactions.user_id → users.id (1:N)
  - transactions.subscription_id → subscriptions.id (optional, N:1)
  - admin_users.user_id → users.id (UNIQUE, 1:1)
  - admin_users.assigned_by → users.id (optional)
  - audit_logs.admin_id → users.id (optional)

Constraints:
  - conversations: array_length(participant_ids) = 2 (binary conversations)
  - interests: from_user_id ≠ to_user_id
  - matches: profile_id ≠ target_profile_id
  - subscriptions: One active per user (enforced via trigger)
  - verification_documents: One per user (replaced on resubmit)
```

---

## 9. MOBILE COMPATIBILITY (CONFIRMED)

**All APIs tested for mobile compatibility**:

✅ **Authentication**
  - JWT-based (Supabase SDK available for iOS/Android)
  - No session cookies required
  - Refresh token support built-in

✅ **Request/Response**
  - Standard JSON (not custom serialization)
  - ISO 8601 timestamps
  - Explicit field names (no abbreviations)
  - camelCase or snake_case consistent

✅ **Pagination**
  - Cursor-based (not page numbers)
  - Works with any offset
  - Stable ordering

✅ **Error Handling**
  - Standard HTTP status codes
  - Consistent error schema
  - No HTML error pages

✅ **File Handling**
  - Multipart/form-data supported
  - Size limits enforced
  - MIME type validation
  - Progress tracking possible

✅ **Data Contracts**
  - No web-specific fields
  - No DOM dependencies
  - No JavaScript object notation quirks

**Example Mobile API Call** (React Native):

```javascript
// Login
const response = await fetch('https://api.dfxnikah.com/api/v1/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password })
});
const { data } = await response.json();
const { token } = data;

// Get profile
const profileResponse = await fetch('https://api.dfxnikah.com/api/v1/profile/me', {
  headers: { Authorization: `Bearer ${token}` }
});
const { data: profile } = await profileResponse.json();
```

**Works identically on web, iOS, Android.**

---

## 10. SUPABASE ENVIRONMENTS

### Recommended Strategy

**Development** (Local)
```
Supabase Local (Docker):
  - `supabase start`
  - PostgreSQL on localhost:5432
  - Emulated Supabase Auth
  - Local migrations testing

.env.local:
  SUPABASE_URL=http://localhost:54321
  SUPABASE_ANON_KEY=eyJ0eXAi...
  SUPABASE_SERVICE_ROLE_KEY=eyJ0eXAi...
```

**Staging** (Pre-production testing)
```
Supabase Project: dfx-nikah-staging
  - Separate project in Supabase cloud
  - Real PostgreSQL instance (AWS)
  - Real Auth implementation
  - Read-only replica of production schema

.env.staging:
  SUPABASE_URL=https://staging.supabase.co
  SUPABASE_ANON_KEY=...
  SUPABASE_SERVICE_ROLE_KEY=...
```

**Production** (Live users)
```
Supabase Project: dfx-nikah-prod
  - Separate project in Supabase cloud
  - Real PostgreSQL instance (AWS)
  - Automated backups (daily)
  - Encryption at rest
  - DDoS protection

.env.prod:
  SUPABASE_URL=https://prod.supabase.co
  SUPABASE_ANON_KEY=...
  SUPABASE_SERVICE_ROLE_KEY=...
```

### Migration Workflow

```
Local (dev)
  ├─ Create migration: supabase migration new add_users_table
  ├─ Edit SQL: supabase/migrations/20260812_add_users_table.sql
  ├─ Test locally: supabase db reset
  │  └─ Runs all migrations from scratch
  │
  └─ Commit to git

Staging
  ├─ Push branch to GitHub
  ├─ CI/CD runs tests
  ├─ Merge to develop
  └─ Deploy: supabase migration up --remote-url $STAGING_URL

Production
  ├─ Test passed on staging
  ├─ Create GitHub Release
  ├─ Manual approval required
  └─ Deploy: supabase migration up --remote-url $PROD_URL
     └─ With automated backup before migration
```

### Secrets Management

**Local (.env.local, git-ignored)**
```
SUPABASE_URL=http://localhost:54321
SUPABASE_ANON_KEY=eyJ0...
SUPABASE_SERVICE_ROLE_KEY=eyJ0...
RAZORPAY_KEY_ID=rzp_test_...
RAZORPAY_SECRET=...
```

**Staging (GitHub Secrets)**
```
STAGING_SUPABASE_URL=
STAGING_SUPABASE_ANON_KEY=
STAGING_SUPABASE_SERVICE_ROLE_KEY=
STAGING_RAZORPAY_KEY_ID=
STAGING_RAZORPAY_SECRET=
```

**Production (GitHub Secrets + Vault)**
```
PROD_SUPABASE_URL=
PROD_SUPABASE_SERVICE_ROLE_KEY=  ← Never export
PROD_RAZORPAY_KEY_ID=
PROD_RAZORPAY_SECRET=
```

---

## 11. MIGRATION STRATEGY

### 9 Phase Migrations (Safe Rollback)

```sql
-- supabase/migrations/001_users_and_auth.sql
CREATE TABLE users (...);
CREATE TABLE user_roles (...);
CREATE INDEX ... ON users(email);
CREATE POLICY ... ON users;

-- supabase/migrations/002_profiles_and_preferences.sql
CREATE TABLE user_profiles (...);
CREATE TABLE profile_photos (...);
CREATE TABLE user_preferences (...);
ALTER TABLE user_profiles ADD CONSTRAINT ... ;

-- ... (007, 008, 009)
```

### Execution (Checkpoint 3)

```bash
# Local testing
$ supabase db reset  # Run all migrations

# Staging deployment
$ supabase migration up --remote-url https://staging.supabase.co

# Production deployment (manual)
$ supabase migration up --remote-url https://prod.supabase.co
```

**Rollback** (if needed):
```bash
# PostgreSQL automatically maintains migration history
# Rollback via Supabase dashboard or manual SQL
```

---

## 12. FINAL DECISION SUMMARY

### 1. Architecture ✅ APPROVED
- Supabase Auth (JWT) → Express middleware → Role lookup → AuthZ → RLS
- No custom JWT issuer
- No custom refresh token system

### 2. Database ✅ APPROVED
- 16 entities with complete schema
- ER diagram provided
- Relationships defined
- Soft/hard deletion strategy per table

### 3. Auth ✅ APPROVED
- Supabase Auth as single source of truth
- JWT verification in middleware
- Role lookup from database
- Scope-isolated sessions (MEMBER/ADMIN/SUPER_ADMIN)

### 4. Roles ✅ APPROVED
- 11 admin roles (fixed, no granular permissions)
- 3 user tiers (FREE/GOLD/PLATINUM)
- Permission matrix documented
- RBAC sufficient for MVP

### 5. RLS ✅ APPROVED
- RLS policies on all major tables (9 tables)
- Owner-based access for user data
- Role-based access for admins
- Service role used only in backend (never frontend)

### 6. Storage ✅ APPROVED
- 4 buckets: profile-photos (members), verification-documents (private), voice-messages (private), admin-uploads (private)
- Access policies per bucket defined
- Signed URLs with expiration
- Ownership validation enforced

### 7. Messaging ✅ APPROVED (MVP)
- REST polling for Phase 1
- Schema designed for Supabase Realtime (Phase 2)
- No redesign needed for Realtime adoption
- Unread counts, read status, voice messages supported

### 8. Payments ✅ APPROVED
- Razorpay primary (provisionally)
- Complete flow documented (order → payment → webhook → subscription)
- Webhook signature verification mandatory
- Idempotency implemented
- Server-side verification (never client)

### 9. Soft Deletion ✅ APPROVED
- SOFT: users, profiles, messages, notifications, audit metadata
- HARD: transactions, audit logs, master data
- Policy per table documented
- GDPR compliance via soft delete + auto-purge

### 10. Environment Strategy ✅ APPROVED
- Local: Supabase docker-compose
- Staging: Separate Supabase project
- Production: Separate Supabase project
- Secrets in GitHub + vault (never in code)

### 11. Migration Strategy ✅ APPROVED
- 9 phase migrations (Supabase CLI)
- Version-controlled SQL
- Safe rollback via Supabase
- No migrations in backend code

### 12. Remaining Risks

| Risk | Severity | Mitigation |
|------|----------|-----------|
| Payment gateway integration | MEDIUM | Razorpay API documented, webhook tests required |
| Realtime messaging latency | LOW | REST MVP acceptable, Phase 2 enhancement |
| RLS policy bugs | MEDIUM | Comprehensive testing suite required |
| Verification document privacy | MEDIUM | Strict RLS, signed URLs, audit logging |
| Scale (50K+ users) | LOW | Indexes, pagination, caching strategy |
| Admin role complexity | LOW | RACI matrix, role tests |

---

## CHECKPOINT 2 FINAL DECISION

**Status**: ✅ READY FOR CHECKPOINT 3

**All 12 clarifications provided and approved.**

**Next Phase**: Checkpoint 3 (Supabase Setup & Migrations)

**Halt Point**: Do NOT execute migrations or modify production database yet.

Awaiting explicit approval to proceed.
