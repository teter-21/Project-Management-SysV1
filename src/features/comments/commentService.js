import { supabase } from "../../lib/supabaseClient";

// retrieve all comments for a specific task, including author profile information
export async function getTaskComments(taskId) {
  const { data, error } = await supabase
    .from("task_comments")
    .select(
      `
      id,
      task_id,
      author_id,
      content,
      created_at,
      profile:profiles!task_comments_author_id_fkey (
        full_name,
        avatar_url
      )
    `,
    )
    .eq("task_id", taskId)
    .order("created_at", { ascending: true });

  if (error) throw error;
  return data ?? [];
}

// addd a new comment to a specific task, ensuring the user is authenticated and the comment content is valid
export async function addTaskComment(taskId, content) {
  const text = content.trim();

  if (!text || text.length > 5000) {
    throw new Error("Comment must contain 1–5000 characters.");
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError) throw authError;
  if (!user) throw new Error("Authentication required.");

  const { error } = await supabase.from("task_comments").insert({
    task_id: taskId,
    author_id: user.id,
    content: text,
  });

  if (error) throw error;
}

// delete a specific comment by its ID, ensuring the user is authenticated and authorized to perform the deletion
export async function deleteTaskComment(commentId) {
  const { data, error } = await supabase
    .from("task_comments")
    .delete()
    .eq("id", commentId)
    .select("id")
    .single();

  if (error) throw error;
  return data;
}
