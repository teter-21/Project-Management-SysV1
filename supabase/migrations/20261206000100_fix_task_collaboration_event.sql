-- Forward-only fix for databases that previously applied the Phase 8 migration.
-- The original migration is also corrected in source for clean new installations.
-- Do not replay historical migrations manually on an existing remote project.
create or replace function private.task_collaboration_event()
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
  else
    return new;
  end if;

  insert into public.activity_logs (
    project_id, task_id, actor_id, action, metadata
  )
  values (
    new.project_id,
    new.id,
    v_actor,
    v_action,
    jsonb_build_object('task_title', new.title, 'status', new.status)
  );

  -- Never create duplicate notifications or notify an unassigned task.
  if new.assignee_id is not null
     and new.assignee_id is distinct from v_actor then
    if TG_OP = 'INSERT' then
      insert into public.notifications (
        user_id, project_id, task_id, type, title, body
      ) values (
        new.assignee_id, new.project_id, new.id,
        'task_assigned', 'New task assignment', new.title
      );
    elsif TG_OP = 'UPDATE' then
      if old.assignee_id is distinct from new.assignee_id then
        insert into public.notifications (
          user_id, project_id, task_id, type, title, body
        ) values (
          new.assignee_id, new.project_id, new.id,
          'task_assigned', 'New task assignment', new.title
        );
      end if;
    end if;
  end if;

  return new;
end;
$$;

revoke all on function private.task_collaboration_event()
  from public, anon, authenticated;
