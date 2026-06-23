-- Parent FTUE: server-side fact for skipping first child setup after consent + PIN.

ALTER TABLE public.ftue_state
  ADD COLUMN IF NOT EXISTS first_child_deferred_at timestamptz NULL;

CREATE INDEX IF NOT EXISTS idx_ftue_state_first_child_deferred
  ON public.ftue_state(first_child_deferred_at)
  WHERE first_child_deferred_at IS NOT NULL;
