import { supabase } from "../../lib/supabaseClient";

const IMAGE_TYPES = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
export const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

export async function getMyProfile(userId) {
  if (!userId) return null;
  const { data, error } = await supabase.from("profiles")
    .select("id,full_name,avatar_url,display_role,bio_quote,contact_email")
    .eq("id", userId).maybeSingle();
  if (error) throw error;
  return data;
}

export function validateAvatar(file) {
  if (!Object.hasOwn(IMAGE_TYPES, file.type)) {
    throw new Error("Choose a JPG, PNG, or WebP image.");
  }
  if (file.size > MAX_AVATAR_BYTES) {
    throw new Error("Profile images must be 2 MB or smaller.");
  }
}

export async function uploadAvatar(userId, file) {
  validateAvatar(file);
  const extension = IMAGE_TYPES[file.type];
  const path = `${userId}/${crypto.randomUUID()}.${extension}`;
  const { error } = await supabase.storage.from("profile-avatars")
    .upload(path, file, { contentType: file.type, upsert: false, cacheControl: "3600" });
  if (error) throw error;
  const { data } = supabase.storage.from("profile-avatars").getPublicUrl(path);
  return data.publicUrl;
}

export async function saveMyProfile(userId, { full_name, display_role, bio_quote, avatar_url }) {
  const { data, error } = await supabase.from("profiles")
    .update({ full_name, display_role, bio_quote, avatar_url })
    .eq("id", userId)
    .select("id,full_name,avatar_url,display_role,bio_quote,contact_email")
    .single();
  if (error) throw error;
  return data;
}
