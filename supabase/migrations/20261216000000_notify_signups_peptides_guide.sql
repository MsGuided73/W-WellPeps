-- The Peptides Smart Patient Guide gets its own sign-up source (2026-12-16).
-- NOT YET APPLIED. Lists every source, so it also covers 20261110000000_notify_signups_hormone_guides.sql and is safe
-- whether or not that one was applied. Apply it, then deploy the notify-signup function that lists the same sources
-- (validate.ts), BEFORE the site version that offers the Women's Hormone Therapy and Peptides guides goes live;
-- until then those two forms fail with invalid_source.
alter table public.notify_signups drop constraint notify_signups_source_check;
alter table public.notify_signups add constraint notify_signups_source_check check (source = any (array[
  'hair_notify', 'waitlist', 'footer_newsletter',
  'ebook_glp1', 'ebook_sexual_wellness', 'ebook_hair_restoration', 'ebook_healthy_aging', 'ebook_nad',
  'ebook_modern_healthcare', 'ebook_mens_hormone', 'ebook_womens_hormone', 'ebook_peptides'
]));
