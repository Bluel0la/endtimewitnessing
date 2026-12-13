import Link from "next/link";

// const navigation = [
//   { label: "Latest", href: "/#latest" },
//   { label: "About", href: "/#about" },
//   // { label: "Submit a tract", href: "/submit" },
// ];
//  start here 
export function SiteHeader() {
  return (
    <header className="site-header">
      <Link className="wordmark" href="/" aria-label="Tracts home">
        <span className="wordmark-mark" aria-hidden="true">•</span>
        <span>Tracts</span>
      </Link>

      <nav className="primary-navigation" aria-label="Main navigation">
        {/* {navigation.map((item) => (
          <Link className="navigation-link" href={item.href} key={item.label}>
            {item.label}
          </Link>
        ))} */}
        <Link className="subscribe-button" href="/#subscribe">
          Subscribe
        </Link>
      </nav>
    </header>
  );
}
// ----------------------------------------------------here ----------------------