-- TaskFlow: additional public-facing profile fields and a dedicated avatar bucket.
-- Existing project membership roles (owner/admin/member), RLS policies, and task schema are unchanged.
-- display_role is a personal title only, NEVER an authorization role.

alter table public.profiles
  add column if not exists display_role text not null default 'Team Member',
  add column if not exists bio_quote text not null default '',
  add column if not exists contact_email text;

alter table public.profiles
  add constraint profiles_display_role_length check (char_length(display_role) <= 60),
  add constraint profiles_bio_quote_length check (char_length(bio_quote) <= 240);

-- Only the profile owner may edit display fields. Email is synchronized from verified Auth data.
grant update (display_role, bio_quote) on public.profiles to authenticated;

-- Backfill from the Auth record, not browser-supplied data.
update public.profiles p
set contact_email = lower(u.email)
from auth.users u
where p.id = u.id and p.contact_email is distinct from lower(u.email);

create or replace function private.taskflow_sync_verified_email()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- On email-change requests, auth.users.email remains the old email
  -- until the auth provider confirms the change.
  update public.profiles
  set contact_email = lower(new.email)
  where id = new.id
    and contact_email is distinct from lower(new.email);
  return new;
end;
$$;

-- The name sorts after the Phase 4 signup trigger so the profile already exists.
drop trigger if exists zz_taskflow_sync_verified_email on auth.users;
create trigger zz_taskflow_sync_verified_email
  after insert or update of email on auth.users
  for each row execute function private.taskflow_sync_verified_email();

revoke all on function private.taskflow_sync_verified_email() from public, anon, authenticated;

-- Public avatars are intentionally visible to project teammates.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('profile-avatars', 'profile-avatars', true, 2097152,
  array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = true,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "taskflow_avatar_upload_self"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'profile-avatars'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and storage.extension(name) in ('jpg', 'jpeg', 'png', 'webp')
);

-- Enable changes to shared member profiles for the directory/header live sync.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'profiles'
  ) then
    alter publication supabase_realtime add table public.profiles;
  end if;
end;
$$;
