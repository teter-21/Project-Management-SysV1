import { describe, expect, it } from "vitest";
import { applyOptimisticMove } from "./optimisticMove";

const tasks = [
  { id: "a", title: "A", status: "todo", position: 0, created_at: "2026-12-01T00:00:00Z" },
  { id: "b", title: "B", status: "todo", position: 1, created_at: "2026-12-01T00:00:01Z" },
  { id: "c", title: "C", status: "in_progress", position: 0, created_at: "2026-12-01T00:00:02Z" },
];

describe("optimistic Kanban move", () => {
  it("updates status and border-driving state immediately", () => {
    const result = applyOptimisticMove(tasks, "a", "in_progress", 0);
    expect(result.find((task) => task.id === "a")).toMatchObject({ status: "in_progress", position: 0 });
    expect(result.find((task) => task.id === "c").position).toBe(1);
    expect(result.find((task) => task.id === "b").position).toBe(0);
  });
  it("reorders within a column without duplicate IDs", () => {
    const result = applyOptimisticMove(tasks, "b", "todo", 0);
    expect(result.find((task) => task.id === "b").position).toBe(0);
    expect(result.find((task) => task.id === "a").position).toBe(1);
    expect(new Set(result.map((task) => task.id)).size).toBe(tasks.length);
  });
  it("does not mutate the database-sourced array", () => {
    applyOptimisticMove(tasks, "a", "done", 0);
    expect(tasks[0].status).toBe("todo");
  });
});
