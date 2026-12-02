import { supabase } from "../../lib/supabaseClient";

export async function getMyTasks() {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError) throw authError;
  if (!user) throw new Error("Please sign in.");

  const { data, error } = await supabase
    .from("tasks")
    .select(
      `
      id,
      project_id,
      title,
      status,
      priority,
      due_date
    `,
    )
    .eq("assignee_id", user.id)
    .order("due_date", {
      ascending: true,
      nullsFirst: false,
    });

  if (error) throw error;
  return data ?? [];
}
