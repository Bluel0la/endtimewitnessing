import { Suspense } from "react";
import { IssueNote } from "@/components/issue-note";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { TractCollection } from "@/components/tract-collection";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="home-content" id="latest">
        <section className="welcome" aria-labelledby="welcome-title">
          <div className="welcome-copy">
            <p className="eyebrow">GideonWrites · Tracts &amp; reflections</p>
            <h1 id="welcome-title">
              Words worth
              <br />
              sitting with.
            </h1>
            <p className="welcome-description">
              Thoughtful tracts and short writeups for a steady walk of faith.
              Read slowly, explore by topic, and pass encouragement along.
            </p>
          </div>
          <IssueNote />
        </section>

        <Suspense
          fallback={
            <section className="latest-section" aria-busy="true">
              <div className="section-heading">
                <h2>Latest tracts</h2>
              </div>
            </section>
          }
        >
          <TractCollection />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
