import { useCallback, useEffect, useRef, useState } from "react";
import { Activity, ChevronLeft, ChevronRight } from "lucide-react";
import { supabase } from "../../lib/supabaseClient";
import {
  getProjectActivity,
  ACTIVITY_PAGE_SIZE,
} from "../../features/activity/activityService";

const labels = {
  task_created: "created a task",
  task_status_changed: "changed a task's status",
  task_assigned: "updated a task assignment",
  comment_added: "commented on a task",
};

function ActivityFeed({ projectId }) {
  const [page, setPage] = useState(1);
  const [entries, setEntries] = useState([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const requestId = useRef(0);

  // Fetch a page of activity records.
  const refresh = useCallback(
    async (targetPage = page) => {
      const currentRequest = ++requestId.current;

      try {
        const result = await getProjectActivity(
          projectId,
          targetPage
        );

        // Ignore outdated responses.
        if (currentRequest !== requestId.current) return;

        setEntries(result.entries);
        setCount(result.count);
        setError("");

        const maxPage = Math.max(
          1,
          Math.ceil(result.count / ACTIVITY_PAGE_SIZE)
        );

        if (targetPage > maxPage) {
          setPage(maxPage);
        }
      } catch (err) {
        if (currentRequest === requestId.current) {
          setError(
            err.message || "Failed to load project activity."
          );
        }
      } finally {
        if (currentRequest === requestId.current) {
          setLoading(false);
        }
      }
    },
    [projectId, page]
  );

  // Initial load and pagination.
  useEffect(() => {
    const currentRequest = ++requestId.current;

    // Start fetching without synchronously updating React state.
    getProjectActivity(projectId, page)
      .then((result) => {
        if (currentRequest !== requestId.current) return;

        setEntries(result.entries);
        setCount(result.count);
        setError("");

        const maxPage = Math.max(
          1,
          Math.ceil(result.count / ACTIVITY_PAGE_SIZE)
        );

        if (page > maxPage) {
          setPage(maxPage);
        }
      })
      .catch((err) => {
        if (currentRequest === requestId.current) {
          setError(
            err.message || "Failed to load project activity."
          );
        }
      })
      .finally(() => {
        if (currentRequest === requestId.current) {
          setLoading(false);
        }
      });

    return () => {
      requestId.current += 1;
    };
  }, [projectId, page]);

  // Real-time activity updates.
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
          void refresh();
        }
      )
      .subscribe((status, err) => {
        if (
          status === "CHANNEL_ERROR" ||
          status === "TIMED_OUT"
        ) {
          console.error(
            "Activity Realtime error:",
            err ?? status
          );
        }
      });

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [projectId, refresh]);

  // Page navigation.
  function goToPage(nextPage) {
    if (loading || nextPage === page) return;

    const totalPages = Math.max(
      1,
      Math.ceil(count / ACTIVITY_PAGE_SIZE)
    );

    if (nextPage < 1 || nextPage > totalPages) return;

    setLoading(true);
    setPage(nextPage);
  }

  // Pagination calculations.
  const totalPages = Math.max(
    1,
    Math.ceil(count / ACTIVITY_PAGE_SIZE)
  );

  const start =
    count === 0 ? 0 : (page - 1) * ACTIVITY_PAGE_SIZE + 1;

  const end = Math.min(
    page * ACTIVITY_PAGE_SIZE,
    count
  );

  const pageButtons = [];

  for (let n = 1; n <= totalPages; n++) {
    if (
      n === 1 ||
      n === totalPages ||
      Math.abs(n - page) <= 1
    ) {
      pageButtons.push(n);
    }
  }

  return (
    <section className="section-card activity-feed">
      <div className="collab-heading">
        <Activity size={20} />
        <h2>Project Activity</h2>
      </div>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      {loading && (
        <p className="collab-muted" role="status">
          Loading activity...
        </p>
      )}

      {!loading && !error && entries.length === 0 && (
        <p className="collab-muted">
          No activity recorded yet.
        </p>
      )}

      {!loading && !error && entries.length > 0 && (
        <div className="activity-list">
          {entries.map((entry) => (
            <article
              className="activity-item"
              key={entry.id}
            >
              <div className="activity-dot" />

              <div>
                <p>
                  <strong>
                    {entry.actor?.full_name || "System"}
                  </strong>{" "}
                  {labels[entry.action] || entry.action}
                </p>

                {entry.metadata?.task_title && (
                  <p className="collab-muted">
                    {entry.metadata.task_title}
                  </p>
                )}

                <time
                  className="collab-muted"
                  dateTime={entry.created_at}
                >
                  {new Date(
                    entry.created_at
                  ).toLocaleString()}
                </time>
              </div>
            </article>
          ))}
        </div>
      )}

      {!error && count > 0 && (
        <div className="activity-pagination">
          <span className="activity-page-count">
            Showing {start}–{end} of {count}
          </span>

          <nav
            className="activity-page-controls"
            aria-label="Project activity pagination"
          >
            <button
              type="button"
              disabled={loading || page === 1}
              onClick={() => goToPage(page - 1)}
            >
              <ChevronLeft size={15} />
              Previous
            </button>

            {pageButtons.map((n, i) => (
              <span
                key={n}
                className="activity-number-slot"
              >
                {i > 0 &&
                  n - pageButtons[i - 1] > 1 && (
                    <span aria-hidden="true">…</span>
                  )}

                <button
                  type="button"
                  className={
                    n === page ? "page-current" : ""
                  }
                  aria-current={
                    n === page ? "page" : undefined
                  }
                  aria-label={`Page ${n}`}
                  disabled={loading}
                  onClick={() => goToPage(n)}
                >
                  {n}
                </button>
              </span>
            ))}

            <button
              type="button"
              disabled={loading || page >= totalPages}
              onClick={() => goToPage(page + 1)}
            >
              Next
              <ChevronRight size={15} />
            </button>
          </nav>
        </div>
      )}
    </section>
  );
}

export default ActivityFeed;