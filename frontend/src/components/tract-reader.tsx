"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArticleInteractions } from "@/components/article-interactions";
import { ReadingProgress } from "@/components/reading-progress";
import { TractBody } from "@/components/tract-body";
import { TractCard } from "@/components/tract-card";
import { resolveMediaUrl } from "@/lib/api";
import {
  type TractDetail,
  fetchTractBySlug,
  formatReadTime,
  formatTractDate,
  formatViewCount,
  recordTractView,
} from "@/lib/tracts";

export function TractReader({ slug }: { slug: string }) {
  const [tract, setTract] = useState<TractDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotFound(false);
    setError(null);

    fetchTractBySlug(slug)
      .then((data) => {
        if (!active) return;
        if (!data) {
          setNotFound(true);
          return;
        }
        setTract(data);

        // Deduplicate view increments per browser session
        const storageKey = `gw-viewed:${slug}`;
        try {
          if (!sessionStorage.getItem(storageKey)) {
            sessionStorage.setItem(storageKey, "1");
            recordTractView(slug).then((updatedViews) => {
              if (!active || updatedViews === null) return;
              setTract((prev) => (prev ? { ...prev, views: updatedViews } : prev));
            });
          }
        } catch {
          recordTractView(slug).then((updatedViews) => {
            if (!active || updatedViews === null) return;
            setTract((prev) => (prev ? { ...prev, views: updatedViews } : prev));
          });
        }
      })
      .catch(() => {
        if (!active) return;
        setError("Could not load this tract right now. Please try again.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <main className="reading-shell" aria-busy="true">
        <div className="reading-back-row">
          <Link className="reading-back-link" href="/">
            <span aria-hidden="true">←</span> All tracts
          </Link>
        </div>
        <div className="article-skeleton">
          <div className="skeleton-block skeleton-meta" />
          <div className="skeleton-block skeleton-article-title" />
          <div className="skeleton-block skeleton-line" />
          <div className="skeleton-block skeleton-article-image" />
        </div>
      </main>
    );
  }

  if (notFound) {
    return (
      <main className="reading-shell">
        <div className="tract-empty-state">
          <p className="tract-empty-title">Tract not found</p>
          <p className="tract-empty-copy">
            This writeup may have been moved or is still being prepared.
          </p>
          <Link className="empty-reset-button" href="/">
            Back to all tracts
          </Link>
        </div>
      </main>
    );
  }

  if (error || !tract) {
    return (
      <main className="reading-shell">
        <div className="tract-empty-state" role="alert">
          <p className="tract-empty-title">Unable to open tract</p>
          <p className="tract-empty-copy">{error || "Something went wrong."}</p>
          <Link className="empty-reset-button" href="/">
            Back to all tracts
          </Link>
        </div>
      </main>
    );
  }

  const imageUrl = resolveMediaUrl(tract.cover_image);
  const suggested = tract.suggested ?? [];

  return (
    <>
      <ReadingProgress />
      <main className="reading-shell">
        <div className="reading-back-row">
          <Link className="reading-back-link" href="/">
            <span aria-hidden="true">←</span> All tracts
          </Link>
        </div>

        <article>
          <header className="article-header">
            <div className="article-meta-bar">
              <span>{formatReadTime(tract.reading_minutes)}</span>
              <span aria-hidden="true">·</span>
              <span className="article-view-count">
                <svg
                  aria-hidden="true"
                  fill="none"
                  height="13"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.75"
                  viewBox="0 0 24 24"
                  width="13"
                >
                  <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
                {formatViewCount(tract.views)}
              </span>
            </div>

            <h1 className="article-title">{tract.title}</h1>
            <p className="article-dek">{tract.excerpt}</p>

            {tract.tags.length > 0 && (
              <div className="article-tags" aria-label="Topics">
                {tract.tags.map((tag) => (
                  <Link
                    className="tag-pill tag-pill-article"
                    href={`/?tag=${encodeURIComponent(tag)}#latest`}
                    key={tag}
                    title={`Filter tracts by #${tag}`}
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            )}

            <div className="article-byline-row">
              <div className="article-byline">
                <p className="article-author">
                  {tract.author}&nbsp; · &nbsp;{formatTractDate(tract.date)}
                </p>
                <p className="publication-detail">Published in GideonWrites</p>
              </div>
              <ArticleInteractions slug={tract.slug} title={tract.title} />
            </div>
          </header>

          {imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              alt={tract.cover_image_alt || tract.title}
              className="article-feature-image"
              src={imageUrl}
            />
          )}

          <TractBody blocks={tract.blocks} closingNote={tract.closing_note} />
        </article>

        {suggested.length > 0 && (
          <section
            aria-labelledby="continue-reading-title"
            className="continue-reading"
          >
            <div className="continue-reading-header">
              <div>
                <p className="eyebrow continue-eyebrow">Continue reading</p>
                <h2 id="continue-reading-title">More tracts to sit with</h2>
              </div>
              <Link className="continue-all-link" href="/#latest">
                View all <span aria-hidden="true">→</span>
              </Link>
            </div>
            <div className="continue-grid">
              {suggested.map((item) => (
                <TractCard key={item.slug} tract={item} />
              ))}
            </div>
          </section>
        )}
      </main>
    </>
  );
}
