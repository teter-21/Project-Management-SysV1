export function calculateTaskMetrics(tasks, today) {
  const completed = tasks.filter((task) => task.status === "done").length;

  const overdue = tasks.filter(
    (task) =>
      task.status !== "done" && task.due_date != null && task.due_date < today,
  ).length;

  const total = tasks.length;

  return {
    total,
    completed,
    pending: total - completed,
    overdue,
    progress: total === 0 ? 0 : Math.round((completed / total) * 100),
  };
}
