import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReadAloud from "@/components/ReadAloud";
import ShareButton from "@/components/ShareButton";
import References from "@/components/References";
import { getPharmaUpdate, issuesById } from "@/lib/queries";
import { byline, excerpt, issueLabel } from "@/lib/format";

export async function generateMetadata({ params }: PageProps<"/pharma-updates/[slug]">): Promise<Metadata> {
  const p = await getPharmaUpdate((await params).slug);
  return p ? { title: p.title, description: excerpt(p.summary, 160) } : { title: "Not found" };
}

export default async function PharmaDetail({ params }: PageProps<"/pharma-updates/[slug]">) {
  const p = await getPharmaUpdate((await params).slug);
  if (!p) notFound();
  const issue = p.issueId ? (await issuesById([p.issueId])).get(p.issueId) : null;
  return (
    <>
      <div className="page-head">
        <div className="container">
          <div className="crumbs"><Link href="/">Home</Link><span aria-hidden>|</span><Link href="/pharma-updates">Pharma Updates</Link></div>
          <span className="eyebrow">Pharma Update{issue ? ` · ${issueLabel(issue)}` : ""}</span>
          <h1 style={{ maxWidth: 900 }} data-speak>{p.title}</h1>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            <ReadAloud label="Listen" what="update" />
            <ShareButton path={`/pharma-updates/${p.slug}`} title={p.title} className="btn btn--ghost btn--sm" />
          </div>
        </div>
      </div>
      <div className="container section">
        <div className="prose">
          {p.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={p.imageUrl} alt="" style={{ borderRadius: 10, marginBottom: 24 }} />
          ) : null}
          {p.bodyHtml ? <div className="article-body" data-speak dangerouslySetInnerHTML={{ __html: p.bodyHtml }} /> : <p data-speak>{p.summary}</p>}
          {p.refs.length ? (
            <section>
              <h2 id="references">References</h2>
              <References refs={p.refs} />
            </section>
          ) : null}
          {issue?.pharmaContributors ? <p className="muted" style={{ fontSize: ".9rem" }}>Compiled by {byline(issue.pharmaContributors)}</p> : null}
          <p><Link href="/pharma-updates">← All pharma updates</Link></p>
        </div>
      </div>
    </>
  );
}
