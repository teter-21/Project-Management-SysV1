import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router";
import {
  LayoutDashboard,
  FolderKanban,
  ListTodo,
  Gamepad2,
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
  { name: "Break Room", path: "/snake", icon: Gamepad2 },
  { name: "Team Members", path: "/team", icon: Users },
  { name: "Settings", path: "/settings", icon: Settings },
];

function Header() {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const headerRef = useRef(null);
  const profileRef = useRef(null);
  const mobileButtonRef = useRef(null);
  const drawerRef = useRef(null);
  const closeButtonRef = useRef(null);
  const [openedAtPath, setOpenedAtPath] = useState(location.pathname);

  const name =
    profile?.full_name || user?.user_metadata?.full_name || "TaskFlow User";
  const avatar = profile?.avatar_url || user?.user_metadata?.avatar_url;

  const drawerOpen = mobileOpen && openedAtPath === location.pathname;

  function toggleMobile() {
    setOpenedAtPath(location.pathname);
    setMobileOpen(!drawerOpen);
    setProfileOpen(false);
  }
  function closeMobile({ restoreFocus = false } = {}) {
    setMobileOpen(false);
    if (restoreFocus) mobileButtonRef.current?.focus();
  }

  useEffect(() => {
    function onPointerDown(event) {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    }
    function onKeyDown(event) {
      if (event.key === "Escape") {
        setProfileOpen(false);
        setMobileOpen(false);
        if (drawerOpen) mobileButtonRef.current?.focus();
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [drawerOpen]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1041px)");
    function onBreakpointChange(event) {
      if (event.matches) setMobileOpen(false);
    }
    desktop.addEventListener("change", onBreakpointChange);
    return () => desktop.removeEventListener("change", onBreakpointChange);
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    function trapFocus(event) {
      if (event.key !== "Tab") return;
      const candidates = drawerRef.current?.querySelectorAll(
        'button:not([disabled]), a[href]:not([tabindex="-1"])',
      );
      if (!candidates?.length) return;
      const first = candidates[0];
      const last = candidates[candidates.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", trapFocus);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", trapFocus);
    };
  }, [drawerOpen]);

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
          onClick={() => closeMobile()}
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
              aria-label={label}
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
            aria-label={drawerOpen ? "Close navigation" : "Open navigation"}
            aria-controls="mobile-navigation"
            aria-expanded={drawerOpen}
            onClick={toggleMobile}
          >
            {drawerOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
      <div
        className={`mobile-drawer-layer ${drawerOpen ? "is-open" : ""}`}
        aria-hidden={!drawerOpen}
      >
        <button
          type="button"
          className="mobile-drawer-backdrop"
          aria-label="Close navigation backdrop"
          tabIndex={drawerOpen ? 0 : -1}
          onClick={() => closeMobile({ restoreFocus: true })}
        />
        <aside
          id="mobile-navigation"
          ref={drawerRef}
          className="mobile-nav-drawer"
          role="dialog"
          aria-modal={drawerOpen ? "true" : undefined}
          aria-label="Mobile navigation"
          inert={!drawerOpen}
        >
          <div className="mobile-drawer-heading">
            <strong>Tasktervity.</strong>
            <button
              type="button"
              ref={closeButtonRef}
              className="mobile-drawer-close"
              aria-label="Close navigation"
              onClick={() => closeMobile({ restoreFocus: true })}
            >
              <X size={22} aria-hidden="true" />
            </button>
          </div>
          <nav className="mobile-nav" aria-label="Mobile navigation links">
            {links.map(({ name: label, path, icon: Icon }) => (
              <NavLink
                key={path}
                to={path}
                end={path !== "/projects"}
                className={({ isActive }) =>
                  `mobile-nav-link ${isActive ? "top-nav-active" : ""}`
                }
                onClick={() => closeMobile()}
              >
                <Icon size={19} aria-hidden="true" /> {label}
              </NavLink>
            ))}
          </nav>
        </aside>
      </div>
    </header>
  );
}

export default Header;
