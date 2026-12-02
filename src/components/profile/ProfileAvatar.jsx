import { useState } from "react";

function getInitials(name = "") {
  return (name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() || "").join("") || "U");
}

function ProfileAvatar({ src, name = "User", className = "", size }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const validSrc = src && failedSrc !== src;

  return (
    <span
      className={`profile-avatar ${className}`.trim()}
      style={size ? { width: size, height: size } : undefined}
      aria-label={`${name}'s avatar`}
    >
      {validSrc ? (
        <img src={src} alt="" loading="lazy" onError={() => setFailedSrc(src)} />
      ) : (
        <span aria-hidden="true">{getInitials(name)}</span>
      )}
    </span>
  );
}

export default ProfileAvatar;
