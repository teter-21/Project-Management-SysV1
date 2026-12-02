-- TASKFLOW PHASE 8
-- Collaboration, audit logging and notifications
-- Requires the Phase 4 schema.

-- 1. Notifications
create table public.notifications (
  id uuid primary key default gen_random_uuid(),

  user_id uuid not null
    references public.profiles(id) on delete cascade,

  project_id uuid
    references public.projects(id) on delete cascade,

  task_id uuid
    references public.tasks(id) on delete set null,

  type text not null
    check (type in ('task_assigned', 'task_comment')),

  title text not null,
  body text not null default '',

  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index notifications_user_created_idx
on public.notifications(user_id, created_at desc);

create index notifications_user_unread_idx
on public.notifications(user_id, created_at desc)
where is_read = false;

-- 2. Database access control
alter table public.notifications
enable row level security;

revoke all on public.notifications
from public, anon, authenticated;

grant select on public.notifications to authenticated;
grant update (is_read)
on public.notifications to authenticated;

create policy notifications_read_own
on public.notifications
for select to authenticated
using (user_id = (select auth.uid()));

create policy notifications_update_own
on public.notifications
for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

-- No client INSERT or DELETE grants or policies.
-- Notifications can only be created by trusted code.

-- 3. Task audit and assignment notifications
create function private.task_collaboration_event()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid;
  v_action text;
begin
  v_actor := (select auth.uid());

  if TG_OP = 'INSERT' then
    v_action := 'task_created';

  elsif TG_OP = 'UPDATE' then
    if old.status is distinct from new.status then
      v_action := 'task_status_changed';
    elsif old.assignee_id is distinct from new.assignee_id then
      v_action := 'task_assigned';
    else
      return new;
    end if;
  end if;

  insert into public.activity_logs (
    project_id, task_id, actor_id, action, metadata
  )
  values (
    new.project_id,
    new.id,
    v_actor,
    v_action,
    jsonb_build_object(
      'task_title', new.title,
      'status', new.status
    )
  );
  

  if TG_OP = 'INSERT' then
  if new.assignee_id is not null
    and new.assignee_id is distinct from v_actor
  then
    insert into public.notifications (
      user_id, project_id, task_id,
      type, title, body
    )
    values (
      new.assignee_id,
      new.project_id,
      new.id,
      'task_assigned',
      'New task assignment',
      new.title
    );
  end if;

else if TG_OP = 'UPDATE' then
  if new.assignee_id is not null
    and new.assignee_id is distinct from v_actor
    and old.assignee_id is distinct from new.assignee_id
  then
    insert into public.notifications (
      user_id, project_id, task_id,
      type, title, body
    )
    values (
      new.assignee_id,
      new.project_id,
      new.id,
      'task_assigned',
      'New task assignment',
      new.title
    );
  end if;
end if;

    insert into public.notifications (
      user_id, project_id, task_id,
      type, title, body
    )
    values (
      new.assignee_id,
      new.project_id,
      new.id,
      'task_assigned',
      'New task assignment',
      new.title
    );
  end if;

  return new;
end;
$$;

create trigger taskflow_task_collaboration_insert
after insert on public.tasks
for each row
execute function private.task_collaboration_event();

create trigger taskflow_task_collaboration_update
after update of status, assignee_id on public.tasks
for each row
when (
  old.status is distinct from new.status
  or old.assignee_id is distinct from new.assignee_id
)
execute function private.task_collaboration_event();

-- 4. Task comment audit and notification
create function private.comment_collaboration_event()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_project_id uuid;
  v_assignee_id uuid;
  v_task_title text;
begin
  select t.project_id, t.assignee_id, t.title
  into v_project_id, v_assignee_id, v_task_title
  from public.tasks t
  where t.id = new.task_id;

  insert into public.activity_logs (
    project_id, task_id, actor_id, action, metadata
  )
  values (
    v_project_id,
    new.task_id,
    new.author_id,
    'comment_added',
    jsonb_build_object('task_title', v_task_title)
  );

  -- Notify the task assignee, except when they
  -- wrote the comment themselves.
  if v_assignee_id is not null
    and v_assignee_id <> new.author_id
  then
    insert into public.notifications (
      user_id, project_id, task_id,
      type, title, body
    )
    values (
      v_assignee_id,
      v_project_id,
      new.task_id,
      'task_comment',
      'New task comment',
      v_task_title
    );
  end if;

  return new;
end;
$$;

create trigger taskflow_comment_collaboration_insert
after insert on public.task_comments
for each row
execute function private.comment_collaboration_event();

-- 5. Lock down internal trigger functions.
revoke all on function private.task_collaboration_event()
from public, anon, authenticated;

revoke all on function private.comment_collaboration_event()
from public, anon, authenticated;

-- 6. Enable the required tables for Realtime.
-- Skip a table if it is already in the publication.
do $$
declare
  v_table text;
begin
  foreach v_table in array array[
    'tasks',
    'task_comments',
    'activity_logs',
    'notifications'
  ]
  loop
    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = v_table
    ) then
      execute format(
        'alter publication supabase_realtime add table public.%I',
        v_table
      );
    end if;
  end loop;
end;
$$;