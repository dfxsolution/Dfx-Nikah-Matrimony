# 17-Deployment

## Deployment Environments
- **Development**: Local sandbox with mock data seeding enabled.
- **Staging**: Pre-production mirror using staging REST endpoints.
- **Production**: Live multi-tenant deployment.
- **Demo**: Self-contained demonstration environment.

## Environment Variables
- `NEXT_PUBLIC_API_URL`: Base URL for versioned endpoints.
- `NEXT_PUBLIC_TENANT_ID`: Hardcoded default tenant ID for single-tenant deploy mode.
