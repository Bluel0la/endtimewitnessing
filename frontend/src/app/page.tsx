import { IssueNote } from "@/components/issue-note";
import { SiteHeader } from "@/components/site-header";
import { TractCollection } from "@/components/tract-collection";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="home-content" id="latest">
        <section className="welcome" aria-labelledby="welcome-title">
          <div className="welcome-copy">
            <p className="eyebrow">A journal for the curious</p>
            <h1 id="welcome-title">
              Ideas worth
              <br />
              sitting with.
            </h1>
            <p className="welcome-description">
              Tracts are thoughtful publications for a more considered life. Read
              deeply, find a new perspective, and pass good ideas along.
            </p>
          </div>
          <IssueNote />
        </section>

        <TractCollection />
      </main>
    </>
  );
}
