import { useEffect, useState } from "react";

import { Link, useNavigate, useParams } from "react-router";

import {
  ArrowLeft,
  Pencil,
  Archive,
  ArchiveRestore,
  Trash2,
  Users,
} from "lucide-react";

import { useAuth } from "../hooks/useAuth";

import {
  getProjectById,
  updateProject,
  setProjectStatus,
  deleteProject,
} from "../features/projects/projectService";

import { getProjectMembers } from "../features/members/memberService";

import ProjectModal from "../components/projects/ProjectModal";
import MembersPanel from "../components/projects/MembersPanel";
import TasksSection from "../components/tasks/TasksSection";
import ActivityFeed from "../components/projects/ActivityFeed";

function ProjectDetails() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [project, setProject] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");

  const [reloadKey, setReloadKey] = useState(0);
  const [loadedProjectId, setLoadedProjectId] = useState(null);

  const isOwner = project?.owner_id === user?.id;

  useEffect(() => {
    let cancelled = false;

    getProjectById(projectId)
      .then(async (projectData) => {
        if (!projectData) {
          return {
            projectData: null,
            memberData: [],
          };
        }

        const memberData = await getProjectMembers(projectId);

        return {
          projectData,
          memberData,
        };
      })
      .then(({ projectData, memberData }) => {
        if (cancelled) return;

        setProject(projectData);
        setMembers(memberData);
        setError("");
      })
      .catch((err) => {
        if (cancelled) return;

        setProject(null);
        setMembers([]);
        setError(err.message || "Failed to load project.");
      })
      .finally(() => {
        if (cancelled) return;

        setLoadedProjectId(projectId);
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [projectId, reloadKey]);

  function refreshProject() {
    setReloadKey((previous) => previous + 1);
  }

  async function handleEdit(values) {
    setSaving(true);

    try {
      const updated = await updateProject(projectId, values);

      setProject(updated);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  }

  async function handleArchive() {
    if (saving) return;

    const nextStatus = project.status === "active" ? "archived" : "active";

    setSaving(true);
    setError("");

    try {
      const updated = await setProjectStatus(projectId, nextStatus);

      setProject(updated);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (saving) return;

    const confirmation = window.prompt(
      `Type "${project.name}" to permanently delete this project and its related tasks and memberships.`,
    );

    if (confirmation !== project.name) return;

    setSaving(true);
    setError("");

    try {
      await deleteProject(projectId);
      navigate("/projects", { replace: true });
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  if (loading || loadedProjectId !== projectId) {
    return (
      <section className="page" role="status">
        Loading project details...
      </section>
    );
  }

  if (!project) {
    return (
      <section className="page">
        <h1>Project unavailable</h1>

        <p>
          This project doesn't exist or you don't have permission to access it.
        </p>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <Link to="/projects" className="btn-secondary">
          Back to Projects
        </Link>
      </section>
    );
  }

  return (
    <section className="page">
      <Link to="/projects" className="back-link">
        <ArrowLeft size={17} />
        Back to Projects
      </Link>

      <div className="page-toolbar project-detail-heading">
        <div className="page-heading">
          <div className="project-title-row">
            <h1>{project.name}</h1>

            <span className="status-badge">{project.status}</span>
          </div>

          <p>{project.description || "No description"}</p>
        </div>

        {isOwner && (
          <div className="project-actions">
            <button
              className="btn-secondary"
              onClick={() => setEditing(true)}
              disabled={saving}
              title="Edit project details"
            >
              <Pencil size={16} />
            </button>

            <button
              className="btn-secondary"
              onClick={handleArchive}
              disabled={saving}
              title={
                project.status === "active"
                  ? "Archive this project"
                  : "Restore this project"
              }
            >
              {project.status === "active" ? (
                <Archive size={16} />
              ) : (
                <ArchiveRestore size={16} />
              )}
            </button>

            <button
              className="btn-danger"
              onClick={handleDelete}
              disabled={saving}
              title="Permanently delete this project"
            >
              <Trash2 size={16} />
            </button>
          </div>
        )}
      </div>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <div className="project-detail-grid">
        <div className="section-card">
          <h2>Project Overview</h2>

          <dl className="project-info">
            <div>
              <dt>Status</dt>
              <dd>{project.status}</dd>
            </div>

            <div>
              <dt>Created</dt>
              <dd>{new Date(project.created_at).toLocaleDateString()}</dd>
            </div>

            <div>
              <dt>Last Updated</dt>
              <dd>{new Date(project.updated_at).toLocaleDateString()}</dd>
            </div>

            <div>
              <dt>Team Size</dt>
              <dd>{members.length} members</dd>
            </div>
          </dl>
        </div>

        <div className="section-card">
          <div className="section-title-row">
            <Users size={20} />
            <h2>Team Members</h2>
          </div>

          <MembersPanel
            projectId={projectId}
            members={members}
            isOwner={isOwner}
            onChanged={refreshProject}
          />
        </div>
      </div>

      <TasksSection
        key={`tasks-${projectId}`}
        projectId={projectId}
        members={members}
      />

      {editing && (
        <ProjectModal
          project={project}
          submitting={saving}
          onClose={() => setEditing(false)}
          onSubmit={handleEdit}
        />
      )}

      <ActivityFeed key={`activity-${projectId}`} projectId={projectId} />
    </section>
  );
}

export default ProjectDetails;
