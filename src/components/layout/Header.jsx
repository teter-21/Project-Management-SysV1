import { useEffect, useRef, useState } from "react";
import { NavLink, useNavigate } from "react-router";
import {
  LayoutDashboard,
  FolderKanban,
  ListTodo,
  Users,
  Settings,
  Menu,
  X,
  ChevronDown,
  LogOut,
} from "lucide-react";
import NotificationBell from "../notifications/NotificationBell";
import ProfileAvatar from "../profile/ProfileAvatar";
import { useAuth } from "../../hooks/useAuth";

const links = [
  { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { name: "Projects", path: "/projects", icon: FolderKanban },
  { name: "My Tasks", path: "/my-tasks", icon: ListTodo },
  { name: "Team Members", path: "/team", icon: Users },
  { name: "Settings", path: "/settings", icon: Settings },
];

function Header() {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const headerRef = useRef(null);
  const profileRef = useRef(null);
  const mobileButtonRef = useRef(null);

  const name =
    profile?.full_name || user?.user_metadata?.full_name || "TaskFlow User";
  const avatar = profile?.avatar_url || user?.user_metadata?.avatar_url;

  useEffect(() => {
    function onPointerDown(event) {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
      if (
        mobileOpen &&
        headerRef.current &&
        !headerRef.current.contains(event.target)
      ) {
        setMobileOpen(false);
      }
    }
    function onKeyDown(event) {
      if (event.key === "Escape") {
        setProfileOpen(false);
        setMobileOpen(false);
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  async function handleSignOut() {
    if (loggingOut) return;
    setLoggingOut(true);
    setLogoutError("");
    try {
      await signOut();
      setProfileOpen(false);
      navigate("/login", { replace: true });
    } catch (err) {
      setLogoutError(err.message || "Unable to sign out.");
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header ref={headerRef} className="top-header">
      <div className="top-header-inner">
        <NavLink
          to="/dashboard"
          className="top-brand"
          aria-label="TaskFlow home"
          onClick={() => setMobileOpen(false)}
        >
          <span>Tasktervity.</span>
        </NavLink>

        <nav className="top-nav" aria-label="Main navigation">
          {links.map(({ name: label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path !== "/projects" ? true : false}
              title={label}
              className={({ isActive }) =>
                `top-nav-link ${isActive ? "top-nav-active" : ""}`
              }
            >
              <Icon size={17} aria-hidden="true" />
            </NavLink>
          ))}
        </nav>

        <div className="top-actions">
          <NotificationBell />
          <div className="profile-menu" ref={profileRef}>
            <button
              type="button"
              className="profile-trigger"
              onClick={() => {
                setProfileOpen((prev) => !prev);
                setMobileOpen(false);
              }}
              aria-haspopup="menu"
              aria-expanded={profileOpen}
              aria-label="Open profile menu"
            >
              <ProfileAvatar src={avatar} name={name} size={34} />
              <ChevronDown
                size={15}
                className={profileOpen ? "chevron-open" : ""}
              />
            </button>
            {profileOpen && (
              <div
                className="profile-dropdown"
                role="menu"
                aria-label="Profile menu"
              >
                <div className="profile-dropdown-user">
                  <ProfileAvatar src={avatar} name={name} size={48} />
                  <div>
                    <strong>{name}</strong>
                    <span title={user?.email}>{user?.email}</span>
                  </div>
                </div>
                <NavLink
                  role="menuitem"
                  to="/settings"
                  className="profile-dropdown-link"
                  onClick={() => setProfileOpen(false)}
                >
                  <Settings size={16} /> Profile settings
                </NavLink>
                {logoutError && (
                  <p className="form-error" role="alert">
                    {logoutError}
                  </p>
                )}
                <button
                  role="menuitem"
                  className="profile-sign-out"
                  type="button"
                  disabled={loggingOut}
                  onClick={handleSignOut}
                >
                  <LogOut size={16} />{" "}
                  {loggingOut ? "Signing out..." : "Sign Out"}
                </button>
              </div>
            )}
          </div>
          <button
            ref={mobileButtonRef}
            type="button"
            className="top-menu-toggle"
            aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
            aria-controls="mobile-navigation"
            aria-expanded={mobileOpen}
            onClick={() => {
              setMobileOpen((prev) => !prev);
              setProfileOpen(false);
            }}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
      {mobileOpen && (
        <nav
          id="mobile-navigation"
          className="mobile-nav"
          aria-label="Mobile navigation"
        >
          {links.map(({ name: label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) =>
                `mobile-nav-link ${isActive ? "top-nav-active" : ""}`
              }
              onClick={() => {
                setMobileOpen(false);
                mobileButtonRef.current?.focus();
              }}
            >
              <Icon size={19} aria-hidden="true" /> {label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}

export default Header;
