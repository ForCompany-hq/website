-- Signup questions on the waitlist, and the contact form's messages.
-- Approved by both founders on 2026-12-07. Applied to "for-website" (eu-central-1) on 2026-12-07.

-- Waitlist: who is signing up and what they want to solve.
alter table public.waitlist
  add column field text check (field in ('computer_engineering','computer_science','information_systems','engineering','science','other','not_university')),
  add column stage text check (stage in ('years_1_2','years_3_4','years_5_plus','graduate','employed','self_learning')),
  add column goal text check (goal in ('ai_job','own_project','current_work','research','understand')),
  add column problem text check (char_length(problem) <= 600);

comment on table public.waitlist is 'FOR Academy waitlist: email, language, time, field of study, stage, goal and an optional problem they want to solve. Server-side writes only.';

-- Contact form messages. Also emailed to the company address when email sending is configured.
create table public.contact_messages (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 100),
  email text not null check (email = lower(email) and char_length(email) between 3 and 254 and position('@' in email) > 1),
  topic text not null check (topic in ('academy','tech','partnership','other')),
  message text not null check (char_length(message) between 1 and 2000),
  locale text not null check (locale in ('ar','en')),
  created_at timestamptz not null default now()
);

comment on table public.contact_messages is 'Messages from the website contact form. Server-side writes only.';

alter table public.contact_messages enable row level security;
-- No policies: only the server-side secret key can read or write.
revoke all on public.contact_messages from anon, authenticated;
