-- Ejecutar una vez en SQL Editor, antes de desplegar la nueva versión.
-- Los registros existentes y nuevos quedan activos por defecto.
BEGIN;
ALTER TABLE public.rsvp_confirmations
  ADD COLUMN IF NOT EXISTS status text DEFAULT 'activo';
UPDATE public.rsvp_confirmations SET status = 'activo' WHERE status IS NULL;
ALTER TABLE public.rsvp_confirmations ALTER COLUMN status SET DEFAULT 'activo';
ALTER TABLE public.rsvp_confirmations ALTER COLUMN status SET NOT NULL;
ALTER TABLE public.rsvp_confirmations
  ADD CONSTRAINT rsvp_confirmations_status_check CHECK (status IN ('activo', 'inactivo'));
COMMIT;
