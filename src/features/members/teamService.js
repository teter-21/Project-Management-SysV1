import { supabase } from "../../lib/supabaseClient";

export async function getMyTeamMembers() {
  const { data, error } = await supabase.from("project_members").select(`
      project_id,
      user_id,
      role,
      profile:profiles!project_members_user_id_fkey (
        full_name,
        avatar_url,
        display_role,
        bio_quote,
        contact_email
      )
    `);

  if (error) throw error;

  const unique = new Map();

  for (const member of data ?? []) {
    const existing = unique.get(member.user_id);

    if (existing) {
      existing.projectCount += 1;
    } else {
      unique.set(member.user_id, {
        ...member,
        projectCount: 1,
      });
    }
  }

  return [...unique.values()].sort((a, b) =>
    (a.profile?.full_name ?? "").localeCompare(b.profile?.full_name ?? ""),
  );
}
