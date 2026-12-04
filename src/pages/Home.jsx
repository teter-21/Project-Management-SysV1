import { CalendarClock, ChartNoAxesCombined, Columns3 } from "lucide-react";
import { Link } from "react-router";
import MarketingHeader from "../components/marketing/MarketingHeader";
import AppPreviewCarousel from "../components/marketing/AppPreviewCarousel";
import ClientLogoMarquee from "../components/marketing/ClientLogoMarquee";
import WorkflowDemo from "../components/marketing/WorkflowDemo";
import MarketingFooter from "../components/marketing/MarketingFooter";

const features = [
  {
    icon: Columns3,
    title: "Kanban boards",
    index: "01",
    description:
      "Move tasks across the board so the whole team knows what's next, underway, and done.",
  },
  {
    icon: CalendarClock,
    title: "Deadline tracking",
    index: "02",
    description:
      "Give work a due date and spot what needs attention before it becomes overdue.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Project progress",
    index: "03",
    description:
      "See completion at a glance and make decisions with real project data.",
  },
];

function Home() {
  return (
    <div className="marketing-page">
      <MarketingHeader />
      <main id="main-content">
        <section
          className="marketing-hero"
          aria-labelledby="marketing-hero-title"
        >
          <div className="marketing-container marketing-hero-grid">
            <div className="marketing-hero-copy">
              <div className="marketing-kicker">ONE SPACE FOR BETTER WORK</div>
              <h1 id="marketing-hero-title">
                Get creative work <span>over the finish line.</span>
              </h1>
              <p>
                Plan projects, assign tasks, and keep the whole team in sync.
                Less busywork, more of the work you're proud to put your name
                on.
              </p>
              <div className="marketing-hero-actions">
                <Link
                  className="marketing-button marketing-button-primary marketing-hero-primary"
                  to="/register"
                >
                  Get Started
                </Link>
                <Link
                  className="marketing-button marketing-button-outline"
                  to="/login"
                >
                  Log In
                </Link>
              </div>
              <div className="marketing-hero-footnote">
                <span aria-hidden="true" /> Projects. People. Progress. All
                connected.
              </div>
            </div>
            <AppPreviewCarousel />
          </div>
        </section>

        <ClientLogoMarquee />

        <section
          className="marketing-section marketing-features"
          id="features"
          aria-labelledby="marketing-features-title"
        >
          <div className="marketing-container">
            <div className="marketing-section-heading">
              <span className="marketing-eyebrow">
                BUILT AROUND THE WAY YOU WORK
              </span>
              <h2 id="marketing-features-title">
                Keep the whole project <em>in view.</em>
              </h2>
              <p>
                See what's moving, what's due, and what still needs your team's
                attention.
              </p>
            </div>
            <div className="marketing-feature-grid">
              {features.map(({ icon: Icon, title, description, index }) => (
                <article className="marketing-feature-card" key={title}>
                  <div className="marketing-feature-head">
                    <span className="marketing-feature-icon">
                      <Icon size={23} strokeWidth={1.8} />
                    </span>
                    <span>{index} / 03</span>
                  </div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <WorkflowDemo />

        <section
          className="marketing-closing"
          aria-labelledby="marketing-closing-title"
        >
          <div className="marketing-container marketing-closing-inner">
            <div>
              <span className="marketing-eyebrow">LET'S MAKE PROGRESS</span>
              <h2 id="marketing-closing-title">
                Your best work starts with a clearer plan.
              </h2>
            </div>
            <Link
              className="marketing-button marketing-button-primary"
              to="/login"
            >
              Enter the workspace
            </Link>
          </div>
        </section>
      </main>
      <MarketingFooter />
    </div>
  );
}

export default Home;
