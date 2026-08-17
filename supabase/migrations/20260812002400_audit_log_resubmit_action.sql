-- MIGRATION 024: Audit Log Resubmit Action (Checkpoint 4F)
--
-- REASON: audit_logs.action CHECK constraint has APPROVE_VERIFICATION and
-- REJECT_VERIFICATION but no value for the third ADM.005 outcome,
-- REQUEST_RESUBMIT. Identity verification decisions must be auditable
-- (instruction 12) — reusing REJECT_VERIFICATION for a resubmission request
-- would misrecord a materially different admin decision. Widened, not
-- narrowed: all existing values remain valid.
--
-- Depends on: 20260812000800_admin_and_audit.sql

ALTER TABLE public.audit_logs DROP CONSTRAINT IF EXISTS audit_logs_action_check;
ALTER TABLE public.audit_logs ADD CONSTRAINT audit_logs_action_check
  CHECK (action IN (
    'LOGIN', 'LOGOUT', 'CREATE_USER', 'UPDATE_USER', 'DELETE_USER',
    'UPDATE_PROFILE', 'APPROVE_VERIFICATION', 'REJECT_VERIFICATION',
    'REQUEST_VERIFICATION_RESUBMIT',
    'PROCESS_PAYMENT', 'REFUND_PAYMENT', 'UPDATE_SUBSCRIPTION',
    'BLOCK_USER', 'UNBLOCK_USER', 'APPROVE_PROFILE', 'REJECT_PROFILE',
    'CREATE_ADMIN', 'UPDATE_ADMIN', 'DELETE_ADMIN'
  ));
