import { useState } from "react";
import { Link } from "react-router";
import { ArrowUpRight, Menu, X } from "lucide-react";

const sections = [
  { label: "Features", href: "#features" },
  { label: "Workflow", href: "#workflow" },
];

function MarketingHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header className="marketing-header">
      <div className="marketing-container marketing-header-inner">
        <Link
          to="/"
          className="marketing-brand"
          aria-label="Tasktervity home"
          onClick={closeMenu}
        >
          Tasktervity<span>.</span>
        </Link>

        <nav
          className={`marketing-header-nav ${menuOpen ? "marketing-nav-open" : ""}`}
          aria-label="Homepage navigation"
          id="marketing-navigation"
        >
          {sections.map((section) => (
            <a key={section.href} href={section.href} onClick={closeMenu}>
              {section.label}
            </a>
          ))}
          <Link to="/register" onClick={closeMenu}>
            Register
          </Link>
          <div className="marketing-mobile-actions">
            <Link
              className="marketing-button marketing-button-ghost"
              to="/login"
              onClick={closeMenu}
            >
              Log In
            </Link>
            <Link
              className="marketing-button marketing-button-primary"
              to="/register"
              onClick={closeMenu}
            >
              Get Started
            </Link>
          </div>
        </nav>

        <div className="marketing-header-actions">
          <Link to="/login" className="marketing-button marketing-button-ghost">
            Log In
          </Link>
          <Link
            to="/register"
            className="marketing-button marketing-button-primary"
          >
            Get Started
          </Link>
        </div>
        <button
          type="button"
          className="marketing-menu-toggle"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          aria-controls="marketing-navigation"
          onClick={() => setMenuOpen((value) => !value)}
        >
          {menuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>
      </div>
    </header>
  );
}

export default MarketingHeader;
