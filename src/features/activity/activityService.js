import { supabase } from "../../lib/supabaseClient";

export const ACTIVITY_PAGE_SIZE = 15;

export async function getProjectActivity(projectId, page = 1) {
  const start = (page - 1) * ACTIVITY_PAGE_SIZE;
  const { data, count, error } = await supabase
    .from("activity_logs")
    .select(`
      id,
      action,
      metadata,
      created_at,
      actor:profiles!activity_logs_actor_id_fkey (full_name)
    `, { count: "exact" })
    .eq("project_id", projectId)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(start, start + ACTIVITY_PAGE_SIZE - 1);
  if (error) throw error;
  return { entries: data ?? [], count: count ?? 0 };
}
