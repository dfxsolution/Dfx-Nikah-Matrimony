import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware';
import { requireScope } from '../../middleware/authorize.middleware';
import * as controller from './super-admin.controller';

export const superAdminRouter = Router();

// Every route below is SUPER_ADMIN-only — never ADMIN, unlike the /admin
// module (4H). This is the final major backend domain checkpoint before
// frontend integration; nothing here reuses/duplicates the Admin module's
// member/verification/transaction endpoints.
superAdminRouter.use(requireAuth, requireScope('SUPER_ADMIN'));

/**
 * @openapi
 * /super-admin/stats:
 *   get:
 *     tags: [Super Admin]
 *     summary: Platform-wide statistics (SUP.001)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Stats retrieved }
 *       403: { description: Caller is not SUPER_ADMIN }
 */
superAdminRouter.get('/stats', controller.getStats);

/**
 * @openapi
 * /super-admin/admins:
 *   get:
 *     tags: [Super Admin]
 *     summary: List admin accounts (SUP.002)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: pageSize
 *         schema: { type: integer, default: 20 }
 *     responses:
 *       200: { description: Admins retrieved }
 *   post:
 *     tags: [Super Admin]
 *     summary: Promote an existing registered member to admin (SUP.002)
 *     description: >
 *       No admin-invite/email system exists — userId must reference an
 *       already-registered member. scope (ADMIN vs SUPER_ADMIN) is derived
 *       exclusively from adminRole server-side, never read from the request.
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [userId, adminRole]
 *             properties:
 *               userId: { type: string, format: uuid }
 *               adminRole: { type: string, enum: [SUPER_ADMIN, PLATFORM_ADMIN, OPERATIONS_ADMIN, VERIFICATION_TEAM, TRUST_SAFETY_MODERATOR, CUSTOMER_SUPPORT, FINANCE_ADMIN, MARKETING_ADMIN, CMS_MANAGER, ANALYTICS_ADMIN, READ_ONLY_ADMIN] }
 *               adminTitle: { type: string }
 *     responses:
 *       201: { description: Admin created }
 *       404: { description: User not found }
 *       409: { description: User is already an admin }
 */
superAdminRouter.get('/admins', controller.listAdmins);
superAdminRouter.post('/admins', controller.createAdmin);

/**
 * @openapi
 * /super-admin/admins/{id}:
 *   get:
 *     tags: [Super Admin]
 *     summary: Get admin detail (SUP.002)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Admin detail retrieved }
 *       404: { description: Admin not found }
 *   patch:
 *     tags: [Super Admin]
 *     summary: Update an admin's role/title/active status (SUP.002)
 *     description: >
 *       Self-escalation protection: cannot deactivate or demote-from-
 *       SUPER_ADMIN your own account if you are the last active
 *       SUPER_ADMIN. adminRole is always a closed enum value; scope is
 *       re-derived from it server-side, never trusted from the request.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               adminRole: { type: string }
 *               adminTitle: { type: string }
 *               isActive: { type: boolean }
 *     responses:
 *       200: { description: Admin updated }
 *       404: { description: Admin not found }
 *       409: { description: Would remove the last active SUPER_ADMIN }
 *   delete:
 *     tags: [Super Admin]
 *     summary: Deactivate an admin and revoke their scope (SUP.002)
 *     description: >
 *       Interpreted as full revocation, not a hard row delete (the
 *       admin_users row remains for audit history) — sets is_active=false
 *       and downgrades user_roles.scope back to MEMBER. Same
 *       last-active-SUPER_ADMIN protection as PATCH.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Admin deactivated }
 *       404: { description: Admin not found }
 *       409: { description: Would remove the last active SUPER_ADMIN }
 */
superAdminRouter.get('/admins/:id', controller.getAdminDetail);
superAdminRouter.patch('/admins/:id', controller.updateAdmin);
superAdminRouter.delete('/admins/:id', controller.deactivateAdmin);

/**
 * @openapi
 * /super-admin/permissions:
 *   get:
 *     tags: [Super Admin]
 *     summary: Get the fixed RBAC scope matrix (SUP.003, read-only)
 *     description: >
 *       No PATCH is implemented — this checkpoint's own instructions
 *       explicitly forbid introducing a granular per-role permission
 *       system; authorization remains RBAC-only (MEMBER/ADMIN/SUPER_ADMIN).
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Permission matrix retrieved }
 */
superAdminRouter.get('/permissions', controller.getPermissionMatrix);

/**
 * @openapi
 * /super-admin/feature-flags:
 *   get:
 *     tags: [Super Admin]
 *     summary: List feature flags (SUP.004)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Feature flags retrieved }
 *   patch:
 *     tags: [Super Admin]
 *     summary: Create or toggle a feature flag (SUP.004)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [flag, isEnabled]
 *             properties:
 *               flag: { type: string }
 *               isEnabled: { type: boolean }
 *               description: { type: string }
 *     responses:
 *       200: { description: Feature flag updated }
 */
superAdminRouter.get('/feature-flags', controller.listFeatureFlags);
superAdminRouter.patch('/feature-flags', controller.updateFeatureFlag);

/**
 * @openapi
 * /super-admin/settings/business:
 *   get:
 *     tags: [Super Admin]
 *     summary: Get business/platform settings (SUP.005)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Settings retrieved }
 *   patch:
 *     tags: [Super Admin]
 *     summary: Update business/platform settings (SUP.005)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               businessName: { type: string }
 *               supportEmail: { type: string }
 *               supportPhone: { type: string }
 *               officeAddress: { type: string }
 *               primaryColor: { type: string }
 *               secondaryColor: { type: string }
 *               seoTitle: { type: string }
 *               seoDescription: { type: string }
 *               socialLinks: { type: object }
 *     responses:
 *       200: { description: Settings updated }
 */
superAdminRouter.get('/settings/business', controller.getBusinessSettings);
superAdminRouter.patch('/settings/business', controller.updateBusinessSettings);
