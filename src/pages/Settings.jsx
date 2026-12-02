import { useEffect, useRef, useState } from "react";
import { Camera, Save, ShieldCheck } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { supabase } from "../lib/supabaseClient";
import ProfileAvatar from "../components/profile/ProfileAvatar";
import {
  getMyProfile,
  saveMyProfile,
  uploadAvatar,
  validateAvatar,
} from "../features/profile/profileService";

function SettingsForm({ initial, user, refreshProfile }) {
  const [form, setForm] = useState({
    full_name: initial?.full_name || user?.user_metadata?.full_name || "",
    email: user?.email || "",
    display_role: initial?.display_role || "Team Member",
    bio_quote: initial?.bio_quote || "",
    password: "",
    confirmPassword: "",
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const previewUrlRef = useRef(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(
    () => () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    },
    [],
  );

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  function handleFileChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setError("");
    setMessage("");
    try {
      validateAvatar(file);
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
      const newPreview = URL.createObjectURL(file);
      previewUrlRef.current = newPreview;
      setImageFile(file);
      setImagePreview(newPreview);
    } catch (err) {
      event.target.value = "";
      setError(err.message);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;
    setError("");
    setMessage("");

    const full_name = form.full_name.trim();
    const display_role = form.display_role.trim();
    const bio_quote = form.bio_quote.trim();
    const email = form.email.trim().toLowerCase();

    if (full_name.length < 2 || full_name.length > 100) {
      setError("Name must contain 2–100 characters.");
      return;
    }
    if (!display_role || display_role.length > 60) {
      setError("Profile title must contain 1–60 characters.");
      return;
    }
    if (bio_quote.length > 240) {
      setError("Your quote must be 240 characters or fewer.");
      return;
    }
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      setError("Enter a valid email address.");
      return;
    }
    if (form.password && form.password.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    setSaving(true);
    let profileSaved = false;
    try {
      let avatar_url = initial?.avatar_url || null;
      if (imageFile) avatar_url = await uploadAvatar(user.id, imageFile);
      await saveMyProfile(user.id, {
        full_name,
        display_role,
        bio_quote,
        avatar_url,
      });
      profileSaved = true;
      await refreshProfile();
      // Supabase Auth stores and hashes passwords on the server. Never store them in profiles.
      if (form.password) {
        const { error: passwordError } = await supabase.auth.updateUser({
          password: form.password,
        });
        if (passwordError) throw passwordError;
      }
      const emailChangeRequested = email !== (user.email || "").toLowerCase();
      if (emailChangeRequested) {
        const { error: emailError } = await supabase.auth.updateUser({
          email,
          options: { emailRedirectTo: `${window.location.origin}/settings` },
        });
        if (emailError) throw emailError;
      }
      setForm((old) => ({ ...old, password: "", confirmPassword: "" }));
      setImageFile(null);
      setMessage(
        emailChangeRequested
          ? "Profile saved. Confirm the email change using the message(s) from Supabase; the directory email updates after verification."
          : "Your profile changes were saved successfully.",
      );
    } catch (err) {
      setError(
        profileSaved
          ? `Profile saved, but an account update failed: ${err.message}`
          : `Unable to save profile: ${err.message}`,
      );
    } finally {
      setSaving(false);
    }
  }

  const name = form.full_name || "TaskFlow User";
  const avatar = imagePreview || initial?.avatar_url;
  return (
    <form className="settings-form" onSubmit={handleSubmit}>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      {message && (
        <p className="form-success settings-success" role="status">
          {message}
        </p>
      )}
      <div className="settings-avatar-row">
        <ProfileAvatar src={avatar} name={name} size={88} />
        <div className="settings-avatar-controls">
          <strong>Profile image</strong>
          <label
            htmlFor="settings-avatar"
            className="btn-secondary settings-upload-label"
          >
            <Camera size={16} aria-hidden="true" /> Choose a photo
          </label>
          <input
            id="settings-avatar"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            disabled={saving}
          />
          <span>
            JPG, PNG, or WebP — up to 2 MB. Preview appears before saving.
          </span>
        </div>
      </div>
      <div className="settings-form-grid">
        <div className="form-field">
          <label htmlFor="settings-name">Name</label>
          <input
            id="settings-name"
            name="full_name"
            autoComplete="name"
            value={form.full_name}
            onChange={handleChange}
            maxLength={100}
            required
            disabled={saving}
          />
        </div>
        <div className="form-field">
          <label htmlFor="settings-email">Email address</label>
          <input
            id="settings-email"
            type="email"
            name="email"
            autoComplete="email"
            value={form.email}
            onChange={handleChange}
            required
            disabled={saving}
          />
          <small>
            Changing email may require confirmation before taking effect.
          </small>
        </div>
        <div className="form-field">
          <label htmlFor="settings-role">Role / Profile title</label>
          <input
            id="settings-role"
            name="display_role"
            value={form.display_role}
            onChange={handleChange}
            maxLength={60}
            required
            disabled={saving}
            placeholder="e.g. UI/UX Designer"
          />
          <small>
            <ShieldCheck size={13} aria-hidden="true" /> This is a display
            title, not a project permission.
          </small>
        </div>
        <div className="form-field">
          <label htmlFor="settings-quote">Quote / Short bio</label>
          <textarea
            id="settings-quote"
            name="bio_quote"
            value={form.bio_quote}
            onChange={handleChange}
            maxLength={240}
            rows={3}
            disabled={saving}
            placeholder="A quote that inspires your work..."
          />
          <small>{form.bio_quote.length}/240 characters</small>
        </div>
        <div className="form-field">
          <label htmlFor="settings-password">New password (optional)</label>
          <input
            id="settings-password"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            autoComplete="new-password"
            minLength={8}
            disabled={saving}
            placeholder="Leave blank to keep current password"
          />
        </div>
        <div className="form-field">
          <label htmlFor="settings-confirm">Confirm new password</label>
          <input
            id="settings-confirm"
            name="confirmPassword"
            type="password"
            value={form.confirmPassword}
            onChange={handleChange}
            autoComplete="new-password"
            disabled={saving}
            placeholder="Repeat new password (if changing)"
          />
        </div>
      </div>
      <div className="settings-actions">
        <button type="submit" className="btn-primary" disabled={saving}>
          <Save size={17} aria-hidden="true" />{" "}
          {saving ? "Saving changes..." : "Save changes"}
        </button>
      </div>
    </form>
  );
}

function Settings() {
  const { user, profile, refreshProfile } = useAuth();
  const [loaded, setLoaded] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) return;
    let active = true;
    getMyProfile(user.id)
      .then((data) => {
        if (active) setLoaded(data);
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
  }, [user?.id]);

  return (
    <section className="page settings-page">
      <div className="page-heading">
        <h1>Account Settings</h1>
        <p>Manage your profile, login email, and password.</p>
      </div>
      <section className="section-card settings-card">
        {loading ? (
          <p role="status">Loading your profile...</p>
        ) : error ? (
          <p className="form-error" role="alert">
            {error}. Apply the profile migration if it is pending.
          </p>
        ) : (
          <SettingsForm
            initial={profile || loaded}
            user={user}
            refreshProfile={refreshProfile}
          />
        )}
      </section>
    </section>
  );
}

export default Settings;
