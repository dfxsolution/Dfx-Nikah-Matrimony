import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware';
import { requireScope } from '../../middleware/authorize.middleware';
import * as controller from './admin.controller';

export const adminRouter = Router();

adminRouter.use(requireAuth, requireScope('ADMIN', 'SUPER_ADMIN'));

/**
 * @openapi
 * /admin/members:
 *   get:
 *     tags: [Admin]
 *     summary: List members with filters (ADM.001)
 *     description: Sourced from the admin_member_directory view — see the migration/repository comments for why.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: gender
 *         schema: { type: string, enum: [male, female] }
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [ACTIVE, SUSPENDED, DELETED, BANNED] }
 *       - in: query
 *         name: tier
 *         schema: { type: string }
 *       - in: query
 *         name: searchQuery
 *         schema: { type: string }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: pageSize
 *         schema: { type: integer, default: 20 }
 *     responses:
 *       200: { description: Members retrieved }
 *       403: { description: Caller is not an admin }
 */
adminRouter.get('/members', controller.listMembers);

/**
 * @openapi
 * /admin/members/{id}:
 *   get:
 *     tags: [Admin]
 *     summary: Get member detail (ADM.002)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Member detail retrieved }
 *       404: { description: Member not found }
 */
adminRouter.get('/members/:id', controller.getMemberDetail);

/**
 * @openapi
 * /admin/members/{id}/status:
 *   patch:
 *     tags: [Admin]
 *     summary: Update a member's account status (ADM.003)
 *     description: >
 *       Status values are the real users.account_status CHECK constraint
 *       values (ACTIVE, SUSPENDED, DELETED, BANNED) — not the frontend
 *       mock's PENDING_APPROVAL/BLOCKED/REPORTED/ARCHIVED, which do not
 *       exist at the database layer. Every change is written to audit_logs
 *       with the acting admin derived from the JWT, never the request body.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status: { type: string, enum: [ACTIVE, SUSPENDED, DELETED, BANNED] }
 *               reason: { type: string }
 *     responses:
 *       200: { description: Status updated }
 *       404: { description: Member not found }
 *       409: { description: Member is already in the requested status }
 */
adminRouter.patch('/members/:id/status', controller.updateMemberStatus);

/**
 * @openapi
 * /admin/payments/transactions:
 *   get:
 *     tags: [Admin]
 *     summary: List payment transactions, read-only (ADM.006)
 *     description: >
 *       Payments are not implemented yet (see the Subscriptions checkpoint's
 *       payment boundary) — this will be empty/sparse until a real gateway
 *       creates transaction rows. Read-only: no refund/mutation endpoint
 *       exists in this checkpoint (ADM.007 deferred to the Payments checkpoint).
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [PENDING, SUCCESS, FAILED, REFUNDED] }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: pageSize
 *         schema: { type: integer, default: 20 }
 *     responses:
 *       200: { description: Transactions retrieved }
 */
adminRouter.get('/payments/transactions', controller.listTransactions);

/**
 * @openapi
 * /admin/audit-logs:
 *   get:
 *     tags: [Admin]
 *     summary: List system audit logs, read-only (ADM.010)
 *     description: Members have no path to this data at all — no member-scoped SELECT policy exists on audit_logs.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: action
 *         schema: { type: string }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: pageSize
 *         schema: { type: integer, default: 20 }
 *     responses:
 *       200: { description: Audit logs retrieved }
 */
adminRouter.get('/audit-logs', controller.listAuditLogs);

/**
 * @openapi
 * /admin/profiles/pending:
 *   get:
 *     tags: [Admin]
 *     summary: List profiles awaiting approval (Stage 5B — post-freeze addition)
 *     description: >
 *       Profile approval is the matrimonial-profile publication/discovery
 *       moderation state (user_profiles.approval_status/is_profile_approved)
 *       — DISTINCT from identity verification
 *       (verification_documents.status, reviewed via
 *       /admin/verification/*). See docs/STAGE-5B-PROFILE-APPROVAL.md.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: pageSize
 *         schema: { type: integer, default: 20 }
 *     responses:
 *       200: { description: Pending profile approvals retrieved }
 *       403: { description: Caller is not an admin }
 */
adminRouter.get('/profiles/pending', controller.listPendingProfileApprovals);

/**
 * @openapi
 * /admin/profiles/{userId}/review:
 *   post:
 *     tags: [Admin]
 *     summary: Approve or reject a profile for discovery/publication (Stage 5B — post-freeze addition)
 *     description: >
 *       Sets user_profiles.approval_status and is_profile_approved (the
 *       column the Matching feed and cross-user profile visibility RLS
 *       already filter on). The acting admin is always derived from the
 *       verified JWT, never the request body. Optimistic-concurrency
 *       guarded — returns 409 if the profile was already reviewed by
 *       another admin. Only ADMIN/SUPER_ADMIN can reach this route
 *       (requireScope, applied to the whole admin router).
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [action]
 *             properties:
 *               action: { type: string, enum: [APPROVE, REJECT] }
 *               reasonCode:
 *                 type: string
 *                 enum: [INCOMPLETE_INFORMATION, INAPPROPRIATE_CONTENT, PHOTO_QUALITY_ISSUE, SUSPECTED_FAKE_PROFILE, POLICY_VIOLATION, OTHER]
 *                 description: Required when action is REJECT.
 *               adminNote: { type: string }
 *     responses:
 *       200: { description: Profile reviewed }
 *       404: { description: Profile not found }
 *       409: { description: Profile is not awaiting approval, or was already reviewed by another admin }
 */
adminRouter.post('/profiles/:userId/review', controller.reviewProfile);
