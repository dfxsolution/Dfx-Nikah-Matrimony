/**
 * Clean provider abstraction for identity/liveness checks, per Checkpoint
 * 4F instruction 25: do not fake a KYC/liveness provider. This interface is
 * what a real provider integration would implement later; for now only a
 * "not configured" implementation exists, and it is honest about that.
 *
 * The frontend mock (src/stores/verification.store.ts) auto-sets
 * `livenessVerified: true` on every submission — that is exactly the fake
 * claim this abstraction exists to prevent. Submission through this backend
 * NEVER sets liveness_verified to true; only a real provider (wired in here
 * later) could do that.
 */
export interface LivenessCheckResult {
  available: boolean;
  verified: boolean;
  reason: string;
}

export interface LivenessProvider {
  checkLiveness(selfieStorageKey: string): Promise<LivenessCheckResult>;
}

class NotConfiguredLivenessProvider implements LivenessProvider {
  async checkLiveness(_selfieStorageKey: string): Promise<LivenessCheckResult> {
    return {
      available: false,
      verified: false,
      reason: 'No liveness detection provider is configured. Selfie was recorded as submitted only.',
    };
  }
}

export const livenessProvider: LivenessProvider = new NotConfiguredLivenessProvider();
