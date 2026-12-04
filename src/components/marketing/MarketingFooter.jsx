import { Link } from "react-router";

function MarketingFooter() {
  return (
    <footer className="marketing-footer">
      <div className="marketing-container marketing-footer-grid">
        <div className="marketing-footer-about">
          <Link to="/" className="marketing-brand">
            Tasktervity<span>.</span>
          </Link>
          <p>
            Less chasing. More making. Task management for teams that like to
            get things done.
          </p>
        </div>
        <div>
          <h3>Explore</h3>
          <a href="#features">Features</a>
          <a href="#workflow">Workflow</a>
          <Link to="/register">Register</Link>
          <Link to="/login">Log In</Link>
        </div>
        <div>
          <h3>The workspace</h3>
          <p>Projects, people, and progress — all in one place.</p>
        </div>
        <div>
          <h3>Ready to get organized?</h3>
          <Link to="/login" className="marketing-footer-cta">
            Open Tasktervity
          </Link>
        </div>
      </div>
      <div className="marketing-container marketing-footer-bottom">
        <span>© {new Date().getFullYear()} Tasktervity</span>
        <span>Made for real work, and the people behind it.</span>
      </div>
    </footer>
  );
}

export default MarketingFooter;
