DO $$
BEGIN
  IF to_regclass('public.users') IS NOT NULL THEN
    ALTER TABLE public.users ADD COLUMN IF NOT EXISTS display_name TEXT;

    UPDATE public.users
    SET display_name = NULLIF(BTRIM(email), '')
    WHERE display_name IS NULL OR BTRIM(display_name) = '';

    IF EXISTS (
      SELECT 1
      FROM public.users
      WHERE display_name IS NULL OR BTRIM(display_name) = ''
    ) THEN
      RAISE EXCEPTION 'Cannot backfill users.display_name: one or more users have no email address.';
    END IF;
  END IF;
END
$$;
