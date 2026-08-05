ALTER TABLE public.lead_requests ADD COLUMN IF NOT EXISTS reminder_24h_sent boolean DEFAULT false;
ALTER TABLE public.lead_requests ADD COLUMN IF NOT EXISTS reminder_2h_sent boolean DEFAULT false;