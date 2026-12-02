import { useCallback, useEffect, useMemo, useState } from "react";
import { AuthContext } from "./authContextInstance";
import { supabase } from "../lib/supabaseClient";
import { getMyProfile } from "../features/profile/profileService";

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const userId = session?.user?.id;

  useEffect(() => {
    let active = true;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      if (event === "INITIAL_SESSION" || event === "SIGNED_IN" ||
          event === "SIGNED_OUT" || event === "TOKEN_REFRESHED" ||
          event === "USER_UPDATED") {
        setLoading(false);
      }
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!userId) return null;
    const latest = await getMyProfile(userId);
    setProfile(latest);
    return latest;
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    let active = true;
    getMyProfile(userId).then((data) => {
      if (active) setProfile(data);
    }).catch((error) => console.error("Profile loading failed:", error));

    const channel = supabase.channel(`own-profile:${userId}`)
      .on("postgres_changes", {
        event: "UPDATE", schema: "public", table: "profiles", filter: `id=eq.${userId}`,
      }, () => { if (active) void refreshProfile().catch(console.error); })
      .subscribe();

    function onFocus() { if (active) void refreshProfile().catch(console.error); }
    window.addEventListener("focus", onFocus);
    return () => {
      active = false;
      window.removeEventListener("focus", onFocus);
      void supabase.removeChannel(channel);
    };
  }, [userId, refreshProfile]);

  async function signUp(email, password, fullName) {
    const { data, error } = await supabase.auth.signUp({
      email, password,
      options: { data: { full_name: fullName }, emailRedirectTo: `${window.location.origin}/dashboard` },
    });
    if (error) throw error;
    return data;
  }

  async function signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut({ scope: "local" });
    if (error) throw error;
    setProfile(null);
  }

  const value = useMemo(() => ({
    user: session?.user ?? null, session, profile, loading,
    signUp, signIn, signOut, refreshProfile,
  }), [session, profile, loading, refreshProfile]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
