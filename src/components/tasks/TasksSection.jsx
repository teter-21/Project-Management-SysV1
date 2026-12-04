import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Plus, Pencil, Trash2, ListTodo, MessageCircle } from "lucide-react";

import TaskForm from "./TaskForm";
import KanbanBoard from "./KanbanBoard";
import TaskComments from "./TaskComments";
import { applyOptimisticMove } from "../../features/tasks/optimisticMove";

import { useProjectRealtime } from "../../hooks/useProjectRealtime";

import {
  getProjectTasks,
  createTask,
  updateTask,
  deleteTask,
  moveTask,
  TASK_STATUSES,
  TASK_PRIORITIES,
} from "../../features/tasks/taskService";

function TasksSection({ projectId, members = [] }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const [showCreate, setShowCreate] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [commentsTaskId, setCommentsTaskId] = useState(null);

  const [view, setView] = useState("board");
  const [optimisticMove, setOptimisticMove] = useState(null);
  const visibleTasks = useMemo(
    () =>
      optimisticMove
        ? applyOptimisticMove(
            tasks,
            optimisticMove.taskId,
            optimisticMove.status,
            optimisticMove.index,
          )
        : tasks,
    [tasks, optimisticMove],
  );

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Prevent outdated requests from overwriting newer data.
  const requestIdRef = useRef(0);
  const mountedRef = useRef(false);

  // =========================================
  // FETCH PROJECT TASKS
  // =========================================

  const loadTasks = useCallback(async () => {
    if (!projectId) return;

    const requestId = ++requestIdRef.current;

    try {
      const data = await getProjectTasks(projectId);

      if (!mountedRef.current || requestId !== requestIdRef.current) {
        return;
      }

      // Ensure every task has a unique ID.
      const uniqueTasks = Array.from(
        new Map((data || []).map((task) => [task.id, task])).values(),
      );

      if (uniqueTasks.length !== (data || []).length) {
        console.warn("TaskFlow: Duplicate task IDs were detected.");
      }

      setTasks(uniqueTasks);
    } catch (err) {
      if (mountedRef.current && requestId === requestIdRef.current) {
        setError(err.message || "Failed to load project tasks.");
      }

      throw err;
    }
  }, [projectId]);

  // =========================================
  // INITIAL LOAD
  // =========================================

  useEffect(() => {
    mountedRef.current = true;

    async function initialize() {
      try {
        await loadTasks();
      } catch (err) {
        console.error("TaskFlow load error:", err);
      } finally {
        if (mountedRef.current) {
          setLoading(false);
        }
      }
    }

    void initialize();

    return () => {
      mountedRef.current = false;
      requestIdRef.current += 1;
    };
  }, [loadTasks]);

  // =========================================
  // SUPABASE REALTIME
  // =========================================

  useProjectRealtime(projectId, () => {
    if (!mountedRef.current) return;

    loadTasks().catch(console.error);
  });

  // =========================================
  // REFRESH WHEN TAB BECOMES VISIBLE
  // =========================================

  useEffect(() => {
    function handleVisibility() {
      if (document.visibilityState === "visible" && mountedRef.current) {
        loadTasks().catch(console.error);
      }
    }

    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [loadTasks]);

  // =========================================
  // DATABASE ACTION HELPER
  // =========================================

  async function runAction(action, successMessage) {
    if (busy) return false;

    setBusy(true);
    setError("");
    setMessage("");

    try {
      await action();
      await loadTasks();

      if (mountedRef.current) {
        setMessage(successMessage);
      }

      return true;
    } catch (err) {
      if (mountedRef.current) {
        setError(err.message || "Task operation failed.");
      }

      return false;
    } finally {
      if (mountedRef.current) {
        setBusy(false);
      }
    }
  }

  // =========================================
  // CREATE TASK
  // =========================================

  async function handleCreate(values) {
    const success = await runAction(
      () => createTask(projectId, values),
      "Task created successfully.",
    );

    if (success) {
      setShowCreate(false);
    } else {
      throw new Error("Unable to create task.");
    }
  }

  // =========================================
  // EDIT TASK
  // =========================================

  async function handleEdit(values) {
    if (!editingTask) return;

    const success = await runAction(
      () => updateTask(projectId, editingTask.id, values),
      "Task updated successfully.",
    );

    if (success) {
      setEditingTask(null);
    } else {
      throw new Error("Unable to update task.");
    }
  }

  // =========================================
  // CHANGE TASK STATUS
  // =========================================

  async function handleStatusChange(taskId, status) {
    // Use the Phase 7 move RPC to maintain ordering.
    const destinationTasks = tasks.filter(
      (task) => task.status === status && task.id !== taskId,
    );

    await runAction(
      () => moveTask(projectId, taskId, status, destinationTasks.length),
      "Task status updated.",
    );
  }

  // =========================================
  // KANBAN DRAG AND DROP
  // =========================================

  async function handleTaskMove(taskId, status, index) {
    if (busy) return;
    // UI updates in the same render after drop; RPC remains authoritative.
    setOptimisticMove({ taskId, status, index });
    const success = await runAction(
      () => moveTask(projectId, taskId, status, index),
      "Task moved successfully.",
    );
    setOptimisticMove(null);
    if (!success) await loadTasks().catch(console.error);
  }

  // =========================================
  // DELETE TASK
  // =========================================

  async function handleDelete(task) {
    if (busy) return;

    const confirmed = window.confirm(`Permanently delete "${task.title}"?`);

    if (!confirmed) return;

    const success = await runAction(
      () => deleteTask(projectId, task.id),
      "Task deleted successfully.",
    );

    if (success && commentsTaskId === task.id) {
      setCommentsTaskId(null);
    }
  }

  // =========================================
  // MEMBER NAME
  // =========================================

  function getMemberName(userId) {
    if (!userId) return "Unassigned";

    const member = members.find((item) => item.user_id === userId);

    return member?.profile?.full_name || "Unknown Member";
  }

  // =========================================
  // STATUS AND PRIORITY LABELS
  // =========================================

  function getStatusLabel(value) {
    return TASK_STATUSES.find((item) => item.value === value)?.label || value;
  }

  function getPriorityLabel(value) {
    return TASK_PRIORITIES.find((item) => item.value === value)?.label || value;
  }

  // =========================================
  // UI
  // =========================================

  return (
    <section className="section-card task-section">
      {/* HEADER */}
      <div className="task-section-header">
        <div>
          <h2>Project Tasks</h2>
          <p>Manage assignments, deadlines, and progress.</p>
        </div>

        <button
          type="button"
          className="btn-primary"
          disabled={busy}
          onClick={() => {
            setEditingTask(null);
            setShowCreate(true);
          }}
        >
          <Plus size={18} />
          New Task
        </button>

        {/* VIEW SWITCHER */}
        <div className="task-view-switcher">
          <button
            type="button"
            className={view === "board" ? "view-active" : ""}
            onClick={() => setView("board")}
            aria-pressed={view === "board"}
          >
            Board
          </button>

          <button
            type="button"
            className={view === "list" ? "view-active" : ""}
            onClick={() => setView("list")}
            aria-pressed={view === "list"}
          >
            List
          </button>
        </div>
      </div>

      {/* ERROR */}
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      {/* SUCCESS */}
      {message && (
        <p className="form-success" role="status">
          {message}
        </p>
      )}

      {/* CREATE TASK FORM */}
      {showCreate && (
        <div className="task-form-container">
          <h3>Create New Task</h3>

          <TaskForm
            members={members}
            submitting={busy}
            onSubmit={handleCreate}
            onCancel={() => setShowCreate(false)}
          />
        </div>
      )}

      {/* EDIT TASK FORM */}
      {editingTask && (
        <div className="task-form-container">
          <h3>Edit Task</h3>

          <TaskForm
            key={editingTask.id}
            task={editingTask}
            members={members}
            submitting={busy}
            onSubmit={handleEdit}
            onCancel={() => setEditingTask(null)}
          />
        </div>
      )}

      {/* TASK CONTENT */}
      {loading ? (
        <p role="status">Loading tasks...</p>
      ) : tasks.length === 0 ? (
        <div className="task-empty">
          <ListTodo size={36} />
          <h3>No tasks yet</h3>
          <p>Create the first task for this project.</p>
        </div>
      ) : view === "board" ? (
        // KANBAN BOARD
        <KanbanBoard
          tasks={visibleTasks}
          members={members}
          onMove={handleTaskMove}
          disabled={busy}
        />
      ) : (
        // LIST VIEW
        <div className="task-records">
          {tasks.map((task) => (
            <article className="task-record" key={task.id}>
              <div className="task-record-main">
                <div className="task-record-title">
                  <h3>{task.title}</h3>

                  <span className={`task-priority priority-${task.priority}`}>
                    {getPriorityLabel(task.priority)}
                  </span>
                </div>

                {task.description && <p>{task.description}</p>}

                <div className="task-metadata">
                  <span>Assigned: {getMemberName(task.assignee_id)}</span>

                  <span>Due: {task.due_date || "No deadline"}</span>

                  <span>{getStatusLabel(task.status)}</span>
                </div>
              </div>

              {/* ACTIONS */}
              <div className="task-record-actions">
                {/* STATUS */}
                <select
                  aria-label={`Status for ${task.title}`}
                  value={task.status}
                  disabled={busy}
                  onChange={(event) =>
                    handleStatusChange(task.id, event.target.value)
                  }
                >
                  {TASK_STATUSES.map((status) => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>

                {/* EDIT */}
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={busy}
                  onClick={() => {
                    setShowCreate(false);
                    setEditingTask(task);
                  }}
                  title={`Edit task "${task.title}"`}
                >
                  <Pencil size={16} />
                </button>

                {/* DELETE */}
                <button
                  type="button"
                  className="btn-danger"
                  disabled={busy}
                  onClick={() => handleDelete(task)}
                  title={`Delete task "${task.title}"`}
                >
                  <Trash2 size={16} />
                </button>

                {/* COMMENTS */}
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setCommentsTaskId(
                      commentsTaskId === task.id ? null : task.id,
                    );
                  }}
                  title={`View comments for "${task.title}"`}
                >
                  <MessageCircle size={16} />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* TASK COMMENTS */}
      {commentsTaskId && (
        <div className="task-comments-container">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setCommentsTaskId(null)}
          >
            Close Discussion
          </button>

          <TaskComments key={commentsTaskId} taskId={commentsTaskId} />
        </div>
      )}
    </section>
  );
}

export default TasksSection;
