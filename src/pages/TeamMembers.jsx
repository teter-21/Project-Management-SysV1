import { useCallback, useEffect, useState } from "react";
import { Mail, Users } from "lucide-react";
import ProfileAvatar from "../components/profile/ProfileAvatar";
import { supabase } from "../lib/supabaseClient";
import { getMyTeamMembers } from "../features/members/teamService";

function TeamMembers() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    const rows = await getMyTeamMembers();
    setMembers(rows);
    setError("");
  }, []);

  useEffect(() => {
    let active = true;
    getMyTeamMembers().then((rows) => { if (active) setMembers(rows); })
      .catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    function handleFocus() {
      if (active) void reload().catch((err) => { if (active) setError(err.message); });
    }
    window.addEventListener("focus", handleFocus);
    // An update from another logged-in teammate refreshes the directory automatically.
    const channel = supabase.channel("team-directory-profile-changes")
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "profiles" },
        () => { if (active) void reload().catch(console.error); })
      .subscribe();
    return () => {
      active = false;
      window.removeEventListener("focus", handleFocus);
      void supabase.removeChannel(channel);
    };
  }, [reload]);

  return (
    <section className="page">
      <div className="page-heading"><h1>Team Members</h1><p>People collaborating across your projects.</p></div>
      {loading && <p role="status">Loading team members...</p>}
      {error && <p role="alert" className="form-error">{error}</p>}
      {!loading && !error && members.length === 0 && (
        <div className="section-card team-empty"><Users size={32} /><p>No shared team members found.</p></div>
      )}
      <div className="member-grid team-directory-grid">
        {members.map((member) => {
          const name = member.profile?.full_name || "Team Member";
          const email = member.profile?.contact_email;
          return (
            <article className="member-card team-profile-card" key={member.user_id}>
              <ProfileAvatar src={member.profile?.avatar_url} name={name} size={76} />
              <h2 title={name}>{name}</h2>
              <span className="team-role-badge">{member.profile?.display_role || "Team Member"}</span>
              <p className="team-email" title={email || "Email not available"}>
                <Mail size={14} aria-hidden="true" /> {email || "Email not available"}
              </p>
              <blockquote className="team-quote">{member.profile?.bio_quote || "No quote added yet."}</blockquote>
              <span className="team-shared-count">{member.projectCount} shared project{member.projectCount === 1 ? "" : "s"}</span>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default TeamMembers;
