"use client";

import Link from "next/link";
import { resolveMediaUrl } from "@/lib/api";
import {
  type TractSummary,
  formatReadTime,
  formatTractDate,
  formatViewCount,
} from "@/lib/tracts";

export function TractCard({
  tract,
  onTagClick,
}: {
  tract: TractSummary;
  onTagClick?: (tag: string) => void;
}) {
  const imageUrl = resolveMediaUrl(tract.cover_image);
  const href = `/tracts/${tract.slug}`;

  return (
    <article className={`tract-card${imageUrl ? "" : " tract-card-text-only"}`}>
      {imageUrl ? (
        <Link
          className="tract-image-link"
          href={href}
          aria-label={`Read ${tract.title}`}
        >
          <div className="tract-image-wrap">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="tract-image"
              src={imageUrl}
              alt={tract.cover_image_alt || tract.title}
              loading="lazy"
            />
          </div>
        </Link>
      ) : (
        <div className="tract-text-accent" aria-hidden="true" />
      )}

      <div className="tract-card-details">
        <p className="tract-meta">
          <span>{formatReadTime(tract.reading_minutes)}</span>
          <span aria-hidden="true">·</span>
          <span>{formatViewCount(tract.views)}</span>
        </p>

        <Link className="tract-title-link" href={href}>
          <h3>{tract.title}</h3>
        </Link>

        <p className="tract-summary">{tract.excerpt}</p>

        {tract.tags.length > 0 && (
          <div className="tract-card-tags" aria-label="Tags">
            {tract.tags.slice(0, 4).map((tag) =>
              onTagClick ? (
                <button
                  className="tag-pill"
                  key={tag}
                  onClick={() => onTagClick(tag)}
                  type="button"
                >
                  #{tag}
                </button>
              ) : (
                <Link
                  className="tag-pill"
                  href={`/?tag=${encodeURIComponent(tag)}#latest`}
                  key={tag}
                >
                  #{tag}
                </Link>
              ),
            )}
          </div>
        )}

        <div className="tract-card-footer">
          <time className="tract-date" dateTime={tract.date}>
            {formatTractDate(tract.date)}
          </time>
          <Link className="tract-read-cue" href={href}>
            Read <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
