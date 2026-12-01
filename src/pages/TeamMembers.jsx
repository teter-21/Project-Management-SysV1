import { useEffect, useState } from "react";
import { getMyTeamMembers } from "../features/members/teamService";

function TeamMembers() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    getMyTeamMembers()
      .then((data) => {
        if (active) setMembers(data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="page">
      <div className="page-heading">
        <h1>Team Members</h1>
        <p>People collaborating across your projects.</p>
      </div>

      {loading && <p role="status">Loading members...</p>}
      {error && <p className="form-error">{error}</p>}

      {!loading && !error && members.length === 0 && (
        <div className="section-card">No team members found.</div>
      )}

      <div className="member-grid">
        {members.map((member) => {
          const name = member.profile?.full_name || "Team Member";

          const initials = name
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((word) => word[0]?.toUpperCase() || "")
            .join("");

          return (
            <article className="member-card" key={member.user_id}>
              <div className="member-avatar">{initials}</div>
              <h3>{name}</h3>
              <p>{member.projectCount} shared project(s)</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default TeamMembers;
