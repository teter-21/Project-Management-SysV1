import { useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  GripVertical,
  UserRound,
} from "lucide-react";

const steps = [
  {
    id: "todo",
    label: "To-Do",
    eyebrow: "01 / PLAN IT",
    title: "Give the task a clear owner.",
    copy: "Add a task, set the deadline, and assign it to a teammate. Everyone knows what comes next before work begins.",
    detail: "Assigned to Mia · Due Dec 12",
    badge: "To-Do",
  },
  {
    id: "in_progress",
    label: "In Progress",
    eyebrow: "02 / KEEP MOVING",
    title: "Show the team what's underway.",
    copy: "Move work forward with one simple update. The whole team can see what's actively in motion.",
    detail: "Mia started the draft",
    badge: "In Progress",
  },
  {
    id: "done",
    label: "Done",
    eyebrow: "03 / SHIP IT",
    title: "Close the loop.",
    copy: "Mark the work complete when it's approved. Progress is reflected back in the project's dashboard.",
    detail: "Marked complete by Mia",
    badge: "Done",
  },
];

function WorkflowDemo() {
  const [stage, setStage] = useState("todo");
  const [hovered, setHovered] = useState(null);
  const active = steps.find((step) => step.id === stage);

  function handleDrop(event, targetId) {
    event.preventDefault();
    if (event.dataTransfer.getData("text/plain") === "tasktervity-demo-task") {
      setStage(targetId);
    }
    setHovered(null);
  }

  return (
    <section
      className="marketing-section marketing-workflow"
      id="workflow"
      aria-labelledby="workflow-title"
    >
      <div className="marketing-container">
        <div className="marketing-section-heading">
          <span className="marketing-eyebrow">FROM FIRST STEP TO FINISHED</span>
          <h2 id="workflow-title">
            Follow a task from <em>To-Do to Done.</em>
          </h2>
          <p>
            Try the board below. Drag the sample card between columns, or use
            the stage buttons to move it.
          </p>
        </div>

        <div className="marketing-workflow-card">
          <div
            className="marketing-stage-switch"
            aria-label="Select task status"
          >
            {steps.map((step) => (
              <button
                type="button"
                key={step.id}
                className={stage === step.id ? "is-active" : ""}
                aria-pressed={stage === step.id}
                onClick={() => setStage(step.id)}
              >
                <span
                  className={`marketing-stage-indicator marketing-status-${step.id}`}
                />
                {step.label}
              </button>
            ))}
          </div>

          <div className="marketing-workflow-content">
            <div
              className="marketing-workflow-description"
              key={stage}
              aria-live="polite"
              aria-atomic="true"
            >
              <span className="marketing-eyebrow">{active.eyebrow}</span>
              <h3>{active.title}</h3>
              <p>{active.copy}</p>
              <div className="marketing-workflow-detail">
                <ArrowRight size={16} aria-hidden="true" /> {active.detail}
              </div>
            </div>

            <div
              className="marketing-mini-board"
              aria-label="Interactive three-column task board"
            >
              {steps.map((step) => (
                <div
                  key={step.id}
                  className={`marketing-mini-column ${hovered === step.id ? "is-over" : ""}`}
                  onDragOver={(event) => {
                    event.preventDefault();
                    event.dataTransfer.dropEffect = "move";
                  }}
                  onDragEnter={() => setHovered(step.id)}
                  onDragLeave={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget))
                      setHovered(null);
                  }}
                  onDrop={(event) => handleDrop(event, step.id)}
                >
                  <div className="marketing-mini-column-head">
                    <span
                      className={`marketing-stage-indicator marketing-status-${step.id}`}
                    />
                    <span>{step.label}</span>
                    <span className="marketing-mini-count">
                      {stage === step.id ? 1 : 0}
                    </span>
                  </div>
                  <div className="marketing-mini-column-body">
                    {stage === step.id ? (
                      <div
                        key={stage}
                        className={`marketing-mini-task marketing-task-${stage}`}
                        draggable
                        onDragStart={(event) => {
                          event.dataTransfer.setData(
                            "text/plain",
                            "tasktervity-demo-task",
                          );
                          event.dataTransfer.effectAllowed = "move";
                        }}
                        onDragEnd={() => setHovered(null)}
                        aria-label={`Draft key visual task, ${step.label}; use stage buttons to move`}
                      >
                        <div className="marketing-mini-task-title">
                          Draft key visual{" "}
                          <GripVertical size={14} aria-hidden="true" />
                        </div>
                        <span
                          className={`marketing-mini-status marketing-status-${stage}`}
                        >
                          {active.badge}
                        </span>
                        <div className="marketing-mini-task-meta">
                          <span>
                            <UserRound size={12} /> Mia
                          </span>
                          <span>
                            <CalendarDays size={12} /> Dec 12
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="marketing-mini-empty" aria-hidden="true">
                        Drop here
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="marketing-workflow-note">
            DEMO ONLY <span aria-hidden="true">·</span> Your actions here do not
            change real project data.
          </div>
        </div>
      </div>
    </section>
  );
}

export default WorkflowDemo;
