import Image from "next/image";
import Link from "next/link";

export type Tract = {
  slug: string;
  href?: string;
  category: string;
  readingTime: string;
  title: string;
  summary: string;
  date: string;
  image: string;
  imageAlt: string;
};

export function TractCard({ tract }: { tract: Tract }) {
  const content = (
    <>
      <div className="tract-image-wrap">
        <Image
          className="tract-image"
          src={tract.image}
          alt={tract.imageAlt}
          width={680}
          height={352}
          sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 340px"
        />
      </div>
      <div className="tract-card-details">
        <p className="tract-meta">
          {tract.category}&nbsp; · &nbsp;{tract.readingTime}
        </p>
        <h3>{tract.title}</h3>
        <p className="tract-summary">{tract.summary}</p>
        <time className="tract-date">{tract.date}</time>
      </div>
    </>
  );

  return (
    <article className={`tract-card${tract.href ? "" : " is-static"}`}>
      {tract.href ? (
        <Link
          className="tract-card-link"
          href={tract.href}
          aria-label={`Read ${tract.title}`}
        >
          {content}
        </Link>
      ) : (
        <div className="tract-card-link">{content}</div>
      )}
    </article>
  );
}
