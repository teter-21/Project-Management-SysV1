import { useEffect, useState } from "react";

const slides = [
  {
    name: "Dashboard",
    image: "/previews/dashboard.png",
    caption: "See every project at a glance",
    tag: "01 / Dashboard",
  },

  {
    name: "Projects",
    image: "/previews/projects.png",
    caption: "Organize work into projects",
    tag: "02 / Projects",
  },

  {
    name: "My Tasks",
    image: "/previews/tasks.png",
    caption: "Know what needs to happen next",
    tag: "03 / Tasks",
  },
  {
    name: "Break Room",
    image: "/previews/snake.png",
    caption: "Make room for a break",
    tag: "04 / Break room",
  },
  {
    name: "Team",
    image: "/previews/member.png",
    caption: "Put people at the center",
    tag: "05 / People",
  },

  {
    name: "Settings",
    image: "/previews/settings.png",
    caption: "Make the workspace yours",
    tag: "06 / Settings",
  },
];

function AppPreviewCarousel() {
  const [slide, setSlide] = useState({
    active: 0,
    previous: null,
    revision: 0,
  });
  const [paused, setPaused] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const active = slides[slide.active];

  function goToSlide(index) {
    setSlide((current) =>
      index === current.active
        ? current
        : {
            active: index,
            previous: current.active,
            revision: current.revision + 1,
          },
    );
  }

  useEffect(() => {
    function onVisibilityChange() {
      setPageVisible(!document.hidden);
    }
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  useEffect(() => {
    if (paused || !pageVisible) return undefined;
    const interval = window.setInterval(() => {
      setSlide((current) => ({
        active: (current.active + 1) % slides.length,
        previous: current.active,
        revision: current.revision + 1,
      }));
    }, 3500);
    return () => window.clearInterval(interval);
  }, [paused, pageVisible, slide.active]);

  return (
    <div
      className="marketing-preview"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setPaused(false);
      }}
      aria-label="Tasktervity application screenshots"
    >
      <div className="marketing-preview-topline">
        <span className="marketing-window-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span>WORKSPACE / TASKTERVITY</span>
      </div>
      <div className="marketing-preview-viewport">
        {slide.previous !== null && (
          <img
            key={`outgoing-${slide.revision}`}
            src={slides[slide.previous].image}
            alt=""
            aria-hidden="true"
            className="marketing-preview-image marketing-preview-outgoing"
            decoding="async"
          />
        )}
        <img
          key={`incoming-${slide.revision}`}
          src={active.image}
          alt={`Tasktervity ${active.name} interface screenshot`}
          className="marketing-preview-image marketing-preview-incoming"
          fetchPriority={slide.active === 0 ? "high" : undefined}
          decoding="async"
        />
      </div>
      <div className="marketing-preview-footer">
        <div
          className="marketing-preview-description"
          aria-live="polite"
          aria-atomic="true"
        >
          <span>{active.tag}</span>
          <strong>{active.caption}</strong>
        </div>
        <div
          className="marketing-preview-controls"
          aria-label="Select application preview"
        >
          {slides.map((item, index) => (
            <button
              type="button"
              key={item.image}
              className={
                index === slide.active
                  ? "marketing-preview-dot is-selected"
                  : "marketing-preview-dot"
              }
              aria-label={`Show ${item.name} screenshot`}
              aria-pressed={index === slide.active}
              onClick={() => goToSlide(index)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default AppPreviewCarousel;
