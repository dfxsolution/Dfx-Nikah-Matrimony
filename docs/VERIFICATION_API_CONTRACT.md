# DFX Nikah — Verification & Onboarding Backend API Contract Specification

This document defines the required RESTful API endpoints, request/response payload interfaces, verification status lifecycle enums, and security requirements for backend integration of the **Profile Onboarding & Identity Verification Subsystem**.

---

## 1. Verification Status Lifecycle Enums

```typescript
export type VerificationLevel = 1 | 2 | 3 | 4;

export type VerificationStatus = 
  | 'UNVERIFIED' 
  | 'NOT_STARTED'
  | 'PENDING' 
  | 'UNDER_REVIEW' 
  | 'VERIFIED' 
  | 'APPROVED' 
  | 'REJECTED' 
  | 'RESUBMISSION_REQUIRED' 
  | 'EXPIRED';

export type RejectionReasonCode =
  | 'DOCUMENT_UNCLEAR'
  | 'DOCUMENT_EXPIRED'
  | 'DOCUMENT_NOT_SUPPORTED'
  | 'SELFIE_MISMATCH'
  | 'DOCUMENT_MISMATCH'
  | 'INVALID_DOCUMENT'
  | 'SUSPICIOUS_SUBMISSION'
  | 'OTHER';
```

---

## 2. API Endpoints Specification

### 2.1 Submit Identity Verification Documents (User)
- **Purpose**: Uploads and submits user's government ID and live selfie liveness scan for compliance review.
- **HTTP Method**: `POST`
- **Path**: `/api/v1/verification/identity-documents`
- **Authentication**: `Bearer <JWT_TOKEN>` (Required - Member Scope)
- **Content-Type**: `multipart/form-data`
- **Request Parameters / Body**:
  ```json
  {
    "documentTypeCode": "PASSPORT | NATIONAL_ID | DRIVERS_LICENSE | OTHER",
    "documentNumber": "string (Optional - Encrypted at rest)",
    "frontImage": "File (Binary image - JPEG/PNG/WebP, max 10MB)",
    "backImage": "File (Binary image - Required for NATIONAL_ID and DRIVERS_LICENSE)",
    "selfieImage": "File (Binary image - Live facial capture)"
  }
  ```
- **Response Data (`201 Created`)**:
  ```json
  {
    "success": true,
    "data": {
      "id": "vdoc-89104",
      "userId": "usr-102",
      "level": 3,
      "documentTypeCode": "PASSPORT",
      "status": "UNDER_REVIEW",
      "submittedAt": "2026-08-12T12:00:00.000Z"
    }
  }
  ```

---

### 2.2 Get User Verification Status (User)
- **Purpose**: Retrieves the current verification status, badges, and active submission status for the logged-in member.
- **HTTP Method**: `GET`
- **Path**: `/api/v1/verification/status`
- **Authentication**: `Bearer <JWT_TOKEN>` (Required - Member Scope)
- **Response Data (`200 OK`)**:
  ```json
  {
    "success": true,
    "data": {
      "userId": "usr-102",
      "verificationLevel": 3,
      "currentStatus": "UNDER_REVIEW",
      "badges": ["✓ Email Verified", "✓ Phone Verified"],
      "activeDocument": {
        "id": "vdoc-89104",
        "documentTypeCode": "PASSPORT",
        "status": "UNDER_REVIEW",
        "submittedAt": "2026-08-12T12:00:00.000Z",
        "rejectionReasonCode": null,
        "rejectionReason": null
      }
    }
  }
  ```

---

### 2.3 List Pending Verification Cases (Admin)
- **Purpose**: Retrieves queue of pending government ID & selfie verification submissions for manual compliance moderation.
- **HTTP Method**: `GET`
- **Path**: `/api/v1/admin/verification/queue`
- **Authentication**: `Bearer <ADMIN_JWT_TOKEN>` (Required - Admin / Moderator Scope)
- **Query Parameters**: `?status=UNDER_REVIEW&limit=20&offset=0`
- **Response Data (`200 OK`)**:
  ```json
  {
    "success": true,
    "totalPending": 2,
    "items": [
      {
        "id": "vdoc-89104",
        "userId": "usr-102",
        "userName": "Sarah Tariq",
        "userEmail": "sarah.tariq@example.com",
        "documentTypeCode": "PASSPORT",
        "documentNumber": "A82910492",
        "frontImageUrl": "https://secure-storage.dfxnikah.com/verifications/vdoc-89104-front.jpg?token=x",
        "selfieUrl": "https://secure-storage.dfxnikah.com/verifications/vdoc-89104-selfie.jpg?token=x",
        "status": "UNDER_REVIEW",
        "submittedAt": "2026-08-12T12:00:00.000Z"
      }
    ]
  }
  ```

---

### 2.4 Action Verification Case (Admin Approve / Resubmit / Reject)
- **Purpose**: Allows compliance admin operator to approve, request resubmission, or reject an identity verification case.
- **HTTP Method**: `POST`
- **Path**: `/api/v1/admin/verification/cases/{id}/action`
- **Authentication**: `Bearer <ADMIN_JWT_TOKEN>` (Required - Admin Scope)
- **Request Body**:
  ```json
  {
    "action": "APPROVE | REQUEST_RESUBMISSION | REJECT",
    "reasonCode": "DOCUMENT_UNCLEAR | DOCUMENT_EXPIRED | SELFIE_MISMATCH | INVALID_DOCUMENT | OTHER",
    "adminNote": "Optional human-readable note explaining decision to user"
  }
  ```
- **Response Data (`200 OK`)**:
  ```json
  {
    "success": true,
    "message": "Verification case updated to APPROVED",
    "auditRecord": {
      "id": "audit-9012",
      "caseId": "vdoc-89104",
      "targetUserId": "usr-102",
      "action": "APPROVE",
      "reviewedBy": "Admin Operator #14",
      "timestamp": "2026-08-12T12:30:00.000Z"
    }
  }
  ```

---

## 3. Security & Storage Architecture Guidelines

1. **Private S3 / Encrypted Storage**: Government identity images must **never** be stored in public asset folders (`public/`, `static/`). Files must be saved to private S3/GCS buckets with server-side AES-256 encryption.
2. **Presigned Access URLs for Admin Only**: Admin UI images must load via short-lived (5-minute expiration) signed URLs accessible exclusively by authenticated compliance admins.
3. **No PII in Client LocalStorage**: Front-end applications must not cache document images or government ID numbers in `localStorage` or unencrypted client state.
