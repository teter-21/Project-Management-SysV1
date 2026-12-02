// Change the visible status and ordering immediately after dropping a Kanban card.
// The database RPC remains the source of truth; caller reloads on completion or failure.
export function applyOptimisticMove(tasks, taskId, destinationStatus, targetIndex) {
  const moving = tasks.find((task) => task.id === taskId);
  if (!moving) return tasks;
  const others = tasks.filter((task) => task.id !== taskId);
  const destination = others.filter((task) => task.status === destinationStatus)
    .sort((a, b) => a.position - b.position || a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id));
  const safeIndex = Math.max(0, Math.min(targetIndex, destination.length));
  destination.splice(safeIndex, 0, { ...moving, status: destinationStatus });
  const affected = new Map(destination.map((task, position) => [task.id, { ...task, position }]));
  if (moving.status !== destinationStatus) {
    const origin = others.filter((task) => task.status === moving.status)
      .sort((a, b) => a.position - b.position || a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id));
    origin.forEach((task, position) => affected.set(task.id, { ...task, position }));
  }
  return tasks.map((task) => affected.get(task.id) || task);
}
