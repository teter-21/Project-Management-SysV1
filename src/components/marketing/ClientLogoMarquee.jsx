const brands = [
  { name: "Folio Finch", mark: "finch" },
  { name: "Paper Harbor", mark: "harbor" },
  { name: "Hush & Hue", mark: "hue" },
  { name: "Juniper Frame", mark: "frame" },
  { name: "Offset Orchard", mark: "orchard" },
  { name: "Morrow Labs", mark: "morrow" },
  { name: "Pixel & Pine", mark: "pine" },
  { name: "Studio Atlas", mark: "atlas" },
];

function LogoMark({ variant }) {
  const paths = {
    finch: (
      <>
        <path d="M3 14 12 4l9 10-9 7z" />
        <path d="M8 14h10M12 5v15" />
      </>
    ),
    harbor: (
      <>
        <path d="M4 4h16v16H4z" />
        <path d="m4 14 8-7 8 7M12 7v13" />
      </>
    ),
    hue: (
      <>
        <circle cx="9" cy="9" r="5" />
        <circle cx="15" cy="15" r="5" />
        <path d="m5 19 14-14" />
      </>
    ),
    frame: (
      <>
        <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" />
        <path d="m7 15 8-8" />
      </>
    ),
    orchard: (
      <>
        <circle cx="12" cy="9" r="6" />
        <path d="M12 15v6m0-12 5-5M7 18h10" />
      </>
    ),
    morrow: (
      <>
        <path d="M3 19V5l9 10 9-10v14" />
        <path d="M8 19h8" />
      </>
    ),
    pine: (
      <>
        <path d="m12 3 8 11h-4l4 6H4l4-6H4z" />
        <path d="M12 20v2" />
      </>
    ),
    atlas: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c-5 5-5 13 0 18 5-5 5-13 0-18" />
      </>
    ),
  };

  return (
    <svg
      viewBox="0 0 24 24"
      width="29"
      height="29"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[variant]}
    </svg>
  );
}

function ClientLogoMarquee() {
  return (
    <section
      className="marketing-clients"
      aria-label="Illustrative client logos"
    >
      <div className="marketing-container marketing-clients-header">
        <p>TRUSTED BY TEAMS AT</p>
        <span>Illustrative companies, shown for demonstration</span>
      </div>
      <div
        className="marketing-marquee"
        aria-label="Fictional creative companies"
      >
        <div className="marketing-marquee-track">
          {[0, 1].map((copy) => (
            <div
              className="marketing-marquee-group"
              key={copy}
              aria-hidden={copy === 1}
            >
              {brands.map((brand) => (
                <div className="marketing-client-brand" key={brand.name}>
                  <LogoMark variant={brand.mark} />
                  <span>{brand.name}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default ClientLogoMarquee;
