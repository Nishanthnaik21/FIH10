# Supabase setup checklist
- [x] Project URL configured
- [x] Anon key configured (web)
- [x] Service role configured (backend) — ROTATE if exposed
- [ ] Run supabase/schema.sql in Supabase SQL Editor
- [ ] Create Auth user (admin@muleguard.ai) and insert into profiles + user_roles
- [ ] Create private storage buckets: apks, batch-files, case-attachments, exports
- [ ] Add RLS policies per role
- [ ] Deploy Edge Functions and set secrets
