import { useCallback, useEffect, useState } from "react";
import { Activity } from "lucide-react";
import { supabase } from "../../lib/supabaseClient";
import { getProjectActivity } from "../../features/activity/activityService";

const labels = {
  task_created: "created a task",
  task_status_changed: "changed a task's status",
  task_assigned: "updated a task assignment",
  comment_added: "commented on a task",
};

function ActivityFeed({ projectId }) {
  const [entries, setEntries] = useState([]);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    const data = await getProjectActivity(projectId);
    setEntries(data);
  }, [projectId]);

 // Initial activity loading
useEffect(() => {
  if (!projectId) return;

  let active = true;

  async function initialize() {
    try {
      const rows = await getProjectActivity(projectId);

      if (active) {
        setEntries(rows);
        setError("");
      }
    } catch (err) {
      if (active) {
        setError(err.message);
      }
    }
  }

  void initialize();

  return () => {
    active = false;
  };
}, [projectId]);

// Realtime activity updates
useEffect(() => {
  if (!projectId) return;

  const channel = supabase
    .channel(`activity:${projectId}`)
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "activity_logs",
        filter: `project_id=eq.${projectId}`,
      },
      () => {
        refresh().catch((err) => {
          console.error("Activity refresh failed:", err);
        });
      },
    )
    .subscribe();

  return () => {
    void supabase.removeChannel(channel);
  };
}, [projectId, refresh]);

  return (
    <section className="section-card activity-feed">
      <div className="collab-heading">
        <Activity size={20} />
        <h2>Project Activity</h2>
      </div>

      {error && <p className="form-error">{error}</p>}

      {entries.length === 0 ? (
        <p className="collab-muted">No activity recorded yet.</p>
      ) : (
        <div className="activity-list">
          {entries.map((entry) => (
            <article className="activity-item" key={entry.id}>
              <div className="activity-dot" />

              <div>
                <p>
                  <strong>{entry.actor?.full_name || "System"}</strong>{" "}
                  {labels[entry.action] || entry.action}
                </p>

                {entry.metadata?.task_title && (
                  <p className="collab-muted">{entry.metadata.task_title}</p>
                )}

                <time className="collab-muted">
                  {new Date(entry.created_at).toLocaleString()}
                </time>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default ActivityFeed;
