import { Suspense } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { TractReader } from "@/components/tract-reader";

async function TractReaderShell({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <TractReader slug={slug} />;
}

export default function TractPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <>
      <SiteHeader />
      <Suspense
        fallback={
          <main className="reading-shell" aria-busy="true">
            <div className="article-skeleton">
              <div className="skeleton-block skeleton-meta" />
              <div className="skeleton-block skeleton-article-title" />
              <div className="skeleton-block skeleton-line" />
            </div>
          </main>
        }
      >
        <TractReaderShell params={params} />
      </Suspense>
      <SiteFooter />
    </>
  );
}
