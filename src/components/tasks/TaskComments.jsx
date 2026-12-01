import { useCallback, useEffect, useState } from "react";
import { MessageCircle, Send, Trash2 } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { supabase } from "../../lib/supabaseClient";

import {
  getTaskComments,
  addTaskComment,
  deleteTaskComment,
} from "../../features/comments/commentService";

function TaskComments({ taskId }) {
  const { user } = useAuth();

  const [comments, setComments] = useState([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadComments = useCallback(async () => {
    const rows = await getTaskComments(taskId);
    setComments(rows);
  }, [taskId]);

  useEffect(() => {
    let active = true;

    getTaskComments(taskId)
      .then((rows) => {
        if (active) setComments(rows);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [taskId]);

  useEffect(() => {
    const channel = supabase
      .channel(`comments:${taskId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "task_comments",
          filter: `task_id=eq.${taskId}`,
        },
        () => {
          loadComments().catch(console.error);
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [taskId, loadComments]);

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving || !content.trim()) return;

    setSaving(true);
    setError("");

    try {
      await addTaskComment(taskId, content);
      setContent("");
      await loadComments();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(commentId) {
    if (saving) return;

    if (!window.confirm("Delete this comment?")) return;

    setSaving(true);
    setError("");

    try {
      await deleteTaskComment(commentId);
      await loadComments();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="comments-panel">
      <div className="collab-heading">
        <MessageCircle size={19} />
        <h3>Task Discussion</h3>
      </div>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <div className="comments-list" aria-live="polite">
        {loading ? (
          <p>Loading comments...</p>
        ) : comments.length === 0 ? (
          <p className="collab-muted">
            No comments yet. Start the conversation.
          </p>
        ) : (
          comments.map((comment) => (
            <article className="comment-item" key={comment.id}>
              <div className="comment-header">
                <div>
                  <strong>{comment.profile?.full_name || "Team Member"}</strong>
                  <span className="collab-muted">
                    {" · "}
                    {new Date(comment.created_at).toLocaleString()}
                  </span>
                </div>

                {comment.author_id === user?.id && (
                  <button
                    type="button"
                    className="icon-button"
                    aria-label="Delete comment"
                    disabled={saving}
                    onClick={() => handleDelete(comment.id)}
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>

              <p>{comment.content}</p>
            </article>
          ))
        )}
      </div>

      <form className="comment-form" onSubmit={handleSubmit}>
        <label htmlFor="comment-content">Write a comment</label>

        <textarea
          id="comment-content"
          rows={3}
          maxLength={5000}
          value={content}
          onChange={(event) => setContent(event.target.value)}
          placeholder="Share a question or progress update..."
          required
        />

        <button
          type="submit"
          className="btn-primary"
          disabled={saving || !content.trim()}
        >
          <Send size={16} />
          {saving ? "Posting..." : "Post Comment"}
        </button>
      </form>
    </section>
  );
}

export default TaskComments;
