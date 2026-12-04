// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import WorkflowDemo from "./WorkflowDemo";

describe("public workflow demo", () => {
  it("updates the description, task status badge, and border when stages change", () => {
    const { container } = render(<WorkflowDemo />);
    expect(screen.getByText("Give the task a clear owner.")).toBeTruthy();
    expect(container.querySelector(".marketing-task-todo")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /in progress/i }));
    expect(screen.getByText("Show the team what's underway.")).toBeTruthy();
    expect(container.querySelector(".marketing-task-in_progress")).toBeTruthy();
    expect(
      container.querySelector(
        ".marketing-mini-status.marketing-status-in_progress",
      ),
    ).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /^done$/i }));
    expect(screen.getByText("Close the loop.")).toBeTruthy();
    expect(container.querySelector(".marketing-task-done")).toBeTruthy();
  });
});
