# 08-Verification

## Verification Levels
- **Level 1**: Verified email and phone.
- **Level 2**: Verified profile photo and live selfie match (liveness checks).
- **Level 3**: Valid government-issued document (Passport, Driving License, National ID).
- **Level 4**: Manual DFX verification and physical background verification.

## Adapter Pattern
The `IVerificationAdapter` abstracts ID document processing. Mock verification uses simulated checks, easily replaceable by third-party SDKs (Sumsub, Onfido) by updating the provider registry.
