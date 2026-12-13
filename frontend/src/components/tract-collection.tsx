import { TractCard, type Tract } from "@/components/tract-card";

const latestTracts: Tract[] = [
  {
    slug: "the-quiet-art-of-paying-attention",
    href: "/tracts/the-quiet-art-of-paying-attention",
    category: "Essay",
    readingTime: "6 min read",
    title: "The quiet art of paying attention",
    summary: "On noticing what is already here, before the day asks for more.",
    date: "May 18, 2025",
    image: "/images/attention-desk.png",
    imageAlt: "A sunlit writing desk with an open notebook and a cup of tea",
  },
  {
    slug: "a-room-of-ones-own-time",
    category: "Essay",
    readingTime: "6 min read",
    title: "A room of one’s own time",
    summary: "Small rituals for making space to think, read, and begin again.",
    date: "May 11, 2025",
    image: "/images/quiet-room.png",
    imageAlt: "A quiet morning still life with folded linen, a cup, and flowers",
  },
  {
    slug: "where-the-path-turns",
    category: "Essay",
    readingTime: "6 min read",
    title: "Where the path turns",
    summary: "A walk along the edge of certainty—and what we find there.",
    date: "May 04, 2025",
    image: "/images/coastal-path.png",
    imageAlt: "A narrow path along a misty green coastline above the sea",
  },
];

function Pagination() {
  return (
    <nav className="pagination" aria-label="Tract pages">
      <button className="pagination-wide" type="button" disabled>
        <span aria-hidden="true">←</span> Previous
      </button>
      <button className="pagination-page is-current" type="button" aria-current="page">
        1
      </button>
      <button className="pagination-page" type="button" disabled>
        2
      </button>
      <button className="pagination-page" type="button" disabled>
        3
      </button>
      <button className="pagination-wide" type="button" disabled>
        Next <span aria-hidden="true">→</span>
      </button>
    </nav>
  );
}

export function TractCollection() {
  return (
    <section className="latest-section" aria-labelledby="latest-title">
      <div className="section-heading">
        <h2 id="latest-title">Latest tracts</h2>
        <p className="sort-label">Newest first&nbsp; ↗</p>
      </div>
      <div className="tract-grid">
        {latestTracts.map((tract) => (
          <TractCard key={tract.slug} tract={tract} />
        ))}
      </div>
      <Pagination />
    </section>
  );
}
