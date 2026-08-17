-- Stage 11 — approved business decision: DFX Nikah is India-only, canonical
-- currency is INR. Corrects transactions.currency's DB default from the
-- Checkpoint 4I placeholder ('USD', flagged there as unresolved/ambiguous)
-- to the approved 'INR'. Additive default change only — no column added,
-- no existing row rewritten (this environment has no real transaction
-- history yet; a backfill was deliberately not added since none is needed).

ALTER TABLE public.transactions
  ALTER COLUMN currency SET DEFAULT 'INR';
