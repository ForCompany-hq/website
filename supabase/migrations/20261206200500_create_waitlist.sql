-- FOR Academy waitlist. Stores only email, language and time.
-- Written from the website's server only: RLS on, no policies, no grants to public roles.
-- Applied to the Supabase project "for-website" (eu-central-1) on 2026-12-06.
create table public.waitlist (
  id bigint generated always as identity primary key,
  email text not null unique
    check (email = lower(email) and char_length(email) between 3 and 254 and position('@' in email) > 1),
  locale text not null check (locale in ('ar', 'en')),
  created_at timestamptz not null default now()
);

comment on table public.waitlist is 'FOR Academy waitlist: email, language, time. Server-side writes only.';

alter table public.waitlist enable row level security;

revoke all on table public.waitlist from anon, authenticated;
