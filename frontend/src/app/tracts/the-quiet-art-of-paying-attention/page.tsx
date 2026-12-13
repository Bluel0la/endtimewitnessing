import Image from "next/image";
import { ArticleInteractions } from "@/components/article-interactions";
import { SiteHeader } from "@/components/site-header";

export default function ReadingPage() {
  return (
    <>
      <SiteHeader />
      <main className="reading-shell">
        <article>
          <header className="article-header">
            <p className="article-category">Field notes&nbsp; · &nbsp;8 min read</p>
            <h1 className="article-title">
              The quiet art of
              <br />
              paying attention
            </h1>
            <p className="article-dek">
              A small invitation to notice the ordinary, and to let it be enough.
            </p>

            <div className="article-byline-row">
              <div className="article-byline">
                <p className="article-author">Mara Ellis&nbsp; · &nbsp;May 18, 2025</p>
                <p className="publication-detail">Published in Tracts · Vol. 04</p>
              </div>
              <ArticleInteractions />
            </div>
          </header>

          <Image
            alt="A sunlit writing desk with an open notebook and a cup of tea"
            className="article-feature-image"
            height={644}
            priority
            src="/images/attention-desk.png"
            width={1520}
            sizes="(max-width: 800px) 100vw, 760px"
          />

          <div className="article-body">
            <p className="article-opening">
              Some mornings begin with a list. The small, insistent inventory of
              what needs doing before we have had the chance to ask how we are.
            </p>
            <h2>The practice of noticing</h2>
            <p>
              Attention is not a resource to be optimized. It is a way of being in
              relation to the world: patient, open, and willing to be surprised by
              what has been here all along.
            </p>
            <blockquote>
              “The ordinary is not a lesser thing. It is the place where our lives
              are actually happening.”
            </blockquote>
            <p>
              A window left open. The first sip of tea. A friend who remembers the
              detail you thought you had forgotten. These are not interruptions to
              the meaningful parts of a life; they are often the very material of
              it.
            </p>
            <footer className="article-closing">
              <span />
              <p>Take a moment. What did you notice today?</p>
            </footer>
          </div>
        </article>
      </main>
    </>
  );
}
