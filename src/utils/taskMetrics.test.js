import { describe, expect, it } from "vitest";
import { calculateTaskMetrics } from "./taskMetrics";

describe("TaskFlow task analytics", () => {
  const today = "2026-12-01";

  it("returns zero progress for empty projects", () => {
    const result = calculateTaskMetrics([], today);

    expect(result.total).toBe(0);
    expect(result.progress).toBe(0);
    expect(result.overdue).toBe(0);
  });

  it("calculates project completion correctly", () => {
    const tasks = [
      { status: "done", due_date: null },
      { status: "done", due_date: null },
      { status: "in_progress", due_date: null },
      { status: "todo", due_date: null },
    ];

    const result = calculateTaskMetrics(tasks, today);

    expect(result.total).toBe(4);
    expect(result.completed).toBe(2);
    expect(result.pending).toBe(2);
    expect(result.progress).toBe(50);
  });

  it("does not count completed tasks as overdue", () => {
    const tasks = [
      { status: "done", due_date: "2026-11-20" },
      { status: "todo", due_date: "2026-11-20" },
      { status: "in_progress", due_date: "2026-12-05" },
    ];

    const result = calculateTaskMetrics(tasks, today);

    expect(result.overdue).toBe(1);
  });

  it("does not count tasks due today as overdue", () => {
    const tasks = [{ status: "todo", due_date: "2026-12-01" }];

    const result = calculateTaskMetrics(tasks, today);

    expect(result.overdue).toBe(0);
  });
});
