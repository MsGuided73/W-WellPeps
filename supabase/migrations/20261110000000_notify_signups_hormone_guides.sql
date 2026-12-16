-- The Men's and Women's Hormone Therapy Smart Patient Guides get their own sign-up sources (2026-11-10).
-- SUPERSEDED: never applied on its own. 20261216000000_notify_signups_peptides_guide.sql lists these sources too and was
-- applied 2026-12-16. Running this file after that one would drop ebook_peptides from the allowed list.
alter table public.notify_signups drop constraint notify_signups_source_check;
alter table public.notify_signups add constraint notify_signups_source_check check (source = any (array[
  'hair_notify', 'waitlist', 'footer_newsletter',
  'ebook_glp1', 'ebook_sexual_wellness', 'ebook_hair_restoration', 'ebook_healthy_aging', 'ebook_nad',
  'ebook_modern_healthcare', 'ebook_mens_hormone', 'ebook_womens_hormone'
]));
