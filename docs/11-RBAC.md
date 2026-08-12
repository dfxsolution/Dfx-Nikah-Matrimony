# 11-RBAC

## Admin Role Capability Matrix
DFX Nikah implements 11 roles inside `permissionEngine.ts`. 

- **SUPER_ADMIN**: Full administrative and system control.
- **PLATFORM_ADMIN**: Manage tenants, security policies, system configuration.
- **OPERATIONS_ADMIN**: Adjust workflow engines, master data categories, search indexing.
- **VERIFICATION_TEAM**: Approve government IDs and selfie matching logs.
- **TRUST_SAFETY_MODERATOR**: Review flagged messages and contact information violations.
- **CUSTOMER_SUPPORT**: Handle user CRM tickets and escalations.
- **FINANCE_ADMIN**: Process subscriptions, refunds, and coupons.
- **MARKETING_ADMIN**: Manage communication campaigns and templates.
- **CMS_MANAGER**: Edit landing page content, FAQs, and guidance articles.
- **ANALYTICS_ADMIN**: Configure AI weights and export user analytics reports.
- **READ_ONLY_ADMIN**: View system dashboards without write access.
