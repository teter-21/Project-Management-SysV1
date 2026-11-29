import { supabase } from "../../lib/supabaseClient";

// retrieve all activity logs for a specific project, including actor profile information
export async function getProjectActivity(projectId) {
  const { data, error } = await supabase
    .from("activity_logs")
    .select(
      `
      id,
      action,
      metadata,
      created_at,
      actor:profiles!activity_logs_actor_id_fkey (
        full_name
      )
    `,
    )
    .eq("project_id", projectId)
    .order("created_at", { ascending: false })
    .limit(30);

  if (error) throw error;

  return data ?? [];
}
