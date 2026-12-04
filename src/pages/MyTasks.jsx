import { useEffect, useState } from "react";
import { Link } from "react-router";
import { getMyTasks } from "../features/tasks/myTaskService";

function MyTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const rows = await getMyTasks();
        if (active) setTasks(rows);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="page">
      <div className="page-heading">
        <h1>My Tasks</h1>
        <p>Tasks assigned to your account.</p>
      </div>

      <div className="section-card">
        {loading && <p role="status">Loading tasks...</p>}
        {error && <p className="form-error">{error}</p>}

        {!loading && !error && tasks.length === 0 && (
          <p>No tasks assigned to you yet.</p>
        )}

        <div className="task-list">
          {tasks.map((task) => (
            <article className="task-item" key={task.id}>
              <div>
                <h3>{task.title}</h3>
                <p>
                  Priority: {task.priority}
                  {" · "}
                  Due: {task.due_date || "No deadline"}
                </p>
                <Link
                  className="view-project-link"
                  to={`/projects/${task.project_id}`}
                >
                  View Project
                </Link>
              </div>

              <span className="status-badge">
                {task.status.replaceAll("_", " ")}
              </span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default MyTasks;
