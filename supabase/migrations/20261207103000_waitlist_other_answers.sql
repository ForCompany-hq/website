-- Every signup question gets "Other", with the person's own words kept beside it.
-- Applied to "for-website" (eu-central-1) on 2026-12-07. The table was empty.
alter table public.waitlist drop constraint waitlist_stage_check;
alter table public.waitlist add constraint waitlist_stage_check
  check (stage in ('years_1_2','years_3_4','years_5_plus','graduate','employed','self_learning','other'));
alter table public.waitlist drop constraint waitlist_goal_check;
alter table public.waitlist add constraint waitlist_goal_check
  check (goal in ('ai_job','own_project','current_work','research','understand','other'));

alter table public.waitlist
  add column field_other text check (char_length(field_other) <= 100),
  add column stage_other text check (char_length(stage_other) <= 100),
  add column goal_other text check (char_length(goal_other) <= 100);

comment on column public.waitlist.field is 'other = the person wrote their own (field_other). Before 2026-12-07 10:30 UTC, other meant a non-science field; no rows existed then.';
