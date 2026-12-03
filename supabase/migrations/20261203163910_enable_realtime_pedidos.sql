/*
# Enable Realtime for pedidos notifications

1. Purpose
- Allows the admin dashboard to receive instant notifications when a new order
  (pedido) is inserted into the `pedidos` table.

2. Changes
- Adds `pedidos` to the `supabase_realtime` publication.

3. Security
- No RLS changes; existing policies remain.

4. Notes
- Idempotent: safe to re-run.
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'pedidos'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE pedidos;
  END IF;
END $$;
