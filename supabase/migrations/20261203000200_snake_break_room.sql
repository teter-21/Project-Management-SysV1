-- Tasktervity Break Room: one score per completed run, retained for personal records.
-- Run after 20261203000100_profile_directory.sql; existing tables and permissions stay intact.

create table public.snake_game_scores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  score integer not null check (score between 0 and 3970 and score % 10 = 0),
  created_at timestamptz not null default now()
);

create index snake_game_scores_user_high_idx
  on public.snake_game_scores (user_id, score desc, created_at);
create index snake_game_scores_user_low_idx
  on public.snake_game_scores (user_id, score asc, created_at);

alter table public.snake_game_scores enable row level security;
revoke all on public.snake_game_scores from public, anon, authenticated;
grant select on public.snake_game_scores to authenticated;
grant insert (user_id, score) on public.snake_game_scores to authenticated;

-- Only signed-in members may read scores; a member may insert only for themselves.
create policy snake_scores_read_authenticated
  on public.snake_game_scores for select to authenticated
  using ((select auth.uid()) is not null);
create policy snake_scores_insert_self
  on public.snake_game_scores for insert to authenticated
  with check (user_id = (select auth.uid()));

-- Display only public-facing member fields, including players outside shared projects.
-- No email addresses, auth credentials, or membership permissions are returned.
create function public.get_snake_leaderboard(
  p_sort text default 'highest',
  p_limit integer default 10
)
returns table (
  user_id uuid,
  full_name text,
  avatar_url text,
  display_role text,
  score integer,
  played_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_limit integer := least(greatest(coalesce(p_limit, 10), 1), 50);
begin
  if (select auth.uid()) is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  if p_sort not in ('highest', 'lowest') or p_sort is null then
    raise exception 'Invalid leaderboard sort';
  end if;

  if p_sort = 'highest' then
    return query
      select b.user_id, p.full_name, p.avatar_url, p.display_role, b.score, b.created_at
      from (
        select distinct on (s.user_id)
          s.user_id, s.score, s.created_at, s.id
        from public.snake_game_scores s
        order by s.user_id, s.score desc, s.created_at asc, s.id asc
      ) b
      join public.profiles p on p.id = b.user_id
      order by b.score desc, b.created_at asc, b.user_id
      limit v_limit;
  else
    return query
      select b.user_id, p.full_name, p.avatar_url, p.display_role, b.score, b.created_at
      from (
        select distinct on (s.user_id)
          s.user_id, s.score, s.created_at, s.id
        from public.snake_game_scores s
        order by s.user_id, s.score asc, s.created_at asc, s.id asc
      ) b
      join public.profiles p on p.id = b.user_id
      order by b.score asc, b.created_at asc, b.user_id
      limit v_limit;
  end if;
end;
$$;

revoke all on function public.get_snake_leaderboard(text, integer)
  from public, anon, authenticated;
grant execute on function public.get_snake_leaderboard(text, integer) to authenticated;

-- Subscribe to new scores so open leaderboards can refresh automatically.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'snake_game_scores'
  ) then
    alter publication supabase_realtime add table public.snake_game_scores;
  end if;
end;
$$;
