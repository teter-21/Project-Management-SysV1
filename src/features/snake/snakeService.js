import { supabase } from '../../lib/supabaseClient';

// A row is inserted for every completed run; only the owner may submit their score.
export async function saveSnakeScore(score) {
  if (!Number.isSafeInteger(score) || score < 0 || score > 3970 || score % 10 !== 0) {
    throw new Error('Invalid Snake score.');
  }

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError) throw authError;
  if (!user) throw new Error('Sign in to record your score.');

  const { data, error } = await supabase
    .from('snake_game_scores')
    .insert({ user_id: user.id, score })
    .select('id, score, created_at')
    .single();

  if (error) throw error;
  return data;
}

export async function getMySnakeBest(userId) {
  if (!userId) return 0;
  const { data, error } = await supabase
    .from('snake_game_scores')
    .select('score')
    .eq('user_id', userId)
    .order('score', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data?.score ?? 0;
}

export async function getSnakeLeaderboards() {
  const [highest, lowest] = await Promise.all([
    supabase.rpc('get_snake_leaderboard', { p_sort: 'highest', p_limit: 10 }),
    supabase.rpc('get_snake_leaderboard', { p_sort: 'lowest', p_limit: 10 }),
  ]);

  if (highest.error) throw highest.error;
  if (lowest.error) throw lowest.error;
  return { highest: highest.data ?? [], lowest: lowest.data ?? [] };
}
