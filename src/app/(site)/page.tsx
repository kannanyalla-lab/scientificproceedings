import Link from "next/link";
import { TypeBadge } from "@/components/ArticleCard";
import {
  getCurrentIssue, getIssueArticles, getScramble, getSpotters, issuesById, listPharmaUpdates, mostRead,
} from "@/lib/queries";
import { anchorId, articlePdfHref, excerpt, groupByType, issueLabel, journalRef, matchHighlight, pagesOf, typePlural } from "@/lib/format";
import { JOURNAL_ABBR } from "@/lib/site";

function shortAuthors(names: string[], max: number) {
  return names.length > max ? `${names.slice(0, max).join(", ")} et al.` : names.join(", ");
}
import { baseUrl, getJournalConfig, issns, licenceOf } from "@/lib/journal-config";

export default async function HomePage() {
  const [issue, cfg] = await Promise.all([getCurrentIssue(), getJournalConfig()]);
  const [articles, pharma, issuePharma] = await Promise.all([
    issue ? getIssueArticles(issue.id) : Promise.resolve([]),
    listPharmaUpdates(),
    issue ? listPharmaUpdates(issue.id) : Promise.resolve([]),
  ]);
  // Newest first: this issue's updates, then the rest.
  const latestPharma = [...issuePharma, ...pharma.filter((p) => !issuePharma.some((q) => q.id === p.id))].slice(0, 4);

  const [popular, spots, scramble] = await Promise.all([
    mostRead(5),
    issue ? getSpotters(issue.id) : Promise.resolve([]),
    issue ? getScramble(issue.id) : Promise.resolve([]),
  ]);
  const popularIssues = await issuesById(popular.map((a) => a.issueId));
  const spot = spots.find((c) => c.imageUrl) ?? spots[0];
  const scr = [...scramble].sort((a, b) => a.scrambled.length - b.scrambled.length)[0];

  // Editor's picks: the articles the editor ticked as "Editor's pick" (first one leads, up to 4 more below).
  // Until the editor has picked any, fall back to original research first, then articles with a picture.
  const chosen = articles.filter((a) => a.featured);
  const rank = (a: (typeof articles)[number]) => (a.articleType === "Original Research" ? 0 : a.imageUrl ? 1 : 2);
  const ordered = chosen.length ? chosen : [...articles].sort((a, b) => rank(a) - rank(b));
  const lead = ordered[0];
  const picks = (chosen.length ? ordered.slice(1) : ordered.slice(1).filter((a) => a.imageUrl)).slice(0, 4);
  const leadAbstract = lead ? excerpt(lead.abstract.map((s) => s.text).join(" "), 320) : "";

  const periodical = {
    "@context": "https://schema.org",
    "@type": "Periodical",
    "@id": `${baseUrl(cfg)}/#journal`,
    name: cfg.title,
    alternateName: cfg.abbrevTitle,
    issn: issns(cfg).map((x) => x.issn),
    url: baseUrl(cfg) + "/",
    publisher: { "@type": "Organization", name: cfg.publisher, address: cfg.publisherAddress, email: cfg.contactEmail },
    inLanguage: cfg.language,
    license: licenceOf(cfg).url,
    isAccessibleForFree: true,
    publishingPrinciples: `${baseUrl(cfg)}/policies/publication-ethics`,
    hasPart: issue ? { "@type": "PublicationIssue", issueNumber: issue.number, url: `${baseUrl(cfg)}/issue/${issue.slug}` } : undefined,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(periodical).replace(/</g, "\\u003c") }} />
      <section className="hero">
        <div className="container">
          <div className="hero__intro">
            <span className="hero__kicker">KIMSHEALTH</span>
            <h1>Scientific Proceedings</h1>
            <p className="lead">
              A {cfg.frequency.toLowerCase()} clinical and scientific research journal to promote medical knowledge, improve
              clinical practice, encourage innovation, and communicate research findings.
            </p>
            {issue ? (
              <p className="hero__issue">
                Volume {issue.volume} <span aria-hidden>|</span> Issue {String(issue.number).padStart(2, "0")} <span aria-hidden>|</span> {issue.month} {issue.year}
              </p>
            ) : null}
            <div className="hero__actions">
              <Link className="btn btn--light" href="/issue/current">Read the current issue</Link>
            </div>
          </div>
          {issue ? (
            <div className="cover-card">
              {issue.coverUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={issue.coverUrl} alt={`Cover of ${issueLabel(issue)}`} />
              ) : <div className="issue-tile"><div className="ph">{issue.volume}</div></div>}
              <div>
                <span className="eyebrow">Current issue</span>
                <h2>{issue.month} {issue.year}</h2>
                <p>Volume {issue.volume} · Issue {String(issue.number).padStart(2, "0")}</p>
                {issue.highlights.length ? (
                  <ul className="hero-highlights">
                    {issue.highlights.slice(0, 5).map((h) => {
                      const art = matchHighlight(h, articles);
                      return <li key={h}>{art ? <Link href={`/article/${art.slug}`}>{h}</Link> : h}</li>;
                    })}
                  </ul>
                ) : issue.description ? <p style={{ fontSize: ".92rem", color: "#c6d6e2" }}>{excerpt(issue.description, 140)}</p> : null}
                <p className="cover-card__links">
                  <Link href={`/issue/${issue.slug}`}>Table of contents</Link>
                  {issue.pageImages.length ? <Link href={`/issue/${issue.slug}/read`}>Print issue</Link> : null}
                </p>
              </div>
            </div>
          ) : null}
        </div>
      </section>

      {articles.length && issue ? (
        <section className="section home-main">
          <div className="container home-layout">
            <div className="home-col">
              {lead ? (
                <div className="home-block">
                  <div className="home-block__head">
                    <div><span className="eyebrow">Featured in this issue</span><h2>Editor&apos;s picks</h2></div>
                  </div>
                  <article className="card lead-card">
                    {lead.imageUrl ? (
                      <Link className="lead-card__img" href={`/article/${lead.slug}`} tabIndex={-1} aria-hidden="true">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={lead.imageUrl} alt="" />
                      </Link>
                    ) : null}
                    <div className="card__body">
                      <div><TypeBadge type={lead.articleType} /></div>
                      <h3 className="lead-card__title"><Link href={`/article/${lead.slug}`}>{lead.title}</Link></h3>
                      <p className="card__authors">{shortAuthors(lead.authors.map((x) => x.name), 4)}</p>
                      {leadAbstract ? <p className="lead-card__abs">{leadAbstract}</p> : null}
                      <p className="card__meta"><em>{JOURNAL_ABBR}.</em> {journalRef(lead, issue)}</p>
                      <div className="card__actions">
                        <Link href={`/article/${lead.slug}`}>Read the article →</Link>
                        {articlePdfHref(lead, issue) ? <a href={articlePdfHref(lead, issue)!} target="_blank" rel="noopener">PDF</a> : null}
                      </div>
                    </div>
                  </article>
                  {picks.length ? (
                    <div className={`pick-grid pick-grid--${picks.length}`}>
                      {picks.map((a) => (
                        <Link key={a.id} className="pick" href={`/article/${a.slug}`}>
                          <span className="pick__img">
                            {a.imageUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img loading="lazy" src={a.imageUrl} alt="" />
                            ) : <span className="pick__ph" aria-hidden>{a.articleType}</span>}
                          </span>
                          <span className="pick__type">{a.articleType}</span>
                          <strong>{a.title}</strong>
                          <small>{shortAuthors(a.authors.map((x) => x.name), 2)}</small>
                        </Link>
                      ))}
                    </div>
                  ) : null}
                </div>
              ) : null}

              <div className="home-block">
                <div className="home-block__head">
                  <div><span className="eyebrow">{issue.month} {issue.year} · Volume {issue.volume}, Issue {String(issue.number).padStart(2, "0")}</span><h2>In this issue</h2></div>
                  <Link href={`/issue/${issue.slug}`}>Table of contents →</Link>
                </div>
                <div className="home-toc">
                  {groupByType(articles).map(([type, list]) => (
                    <div key={type} className="home-toc__group">
                      <h3>
                        <Link href={`/issue/${issue.slug}#${anchorId(type)}`}>{typePlural(type)}</Link>
                        <span>{list.length}</span>
                      </h3>
                      <ul>
                        {list.map((a) => {
                          const pdf = articlePdfHref(a, issue);
                          return (
                            <li key={a.id}>
                              <Link className="home-toc__title" href={`/article/${a.slug}`}>{a.title}</Link>
                              <span className="home-toc__meta">
                                {shortAuthors(a.authors.map((x) => x.name), 3)}
                                {pagesOf(a) ? <> · pp. {pagesOf(a)}</> : null}
                              </span>
                              <span className="home-toc__links">
                                <Link href={`/article/${a.slug}?view=abstract`}>Abstract</Link>
                                {pdf ? <a href={pdf} target="_blank" rel="noopener">PDF</a> : null}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <aside className="home-side">
              <div className="side-box">
                <h3>Journal at a glance</h3>
                <dl className="journal-facts">
                  <dt>Frequency</dt><dd>{cfg.frequency}</dd>
                  {cfg.issnPrint ? <><dt>ISSN</dt><dd>{cfg.issnPrint}</dd></> : null}
                  {cfg.issnOnline ? <><dt>e-ISSN</dt><dd>{cfg.issnOnline}</dd></> : null}
                  <dt>Access</dt><dd>Free, open access</dd>
                  <dt>Review</dt><dd><Link href="/policies/peer-review">Peer reviewed</Link></dd>
                  <dt>Licence</dt><dd><a href={licenceOf(cfg).url} target="_blank" rel="license noopener">{licenceOf(cfg).short}</a></dd>
                  <dt>Publisher</dt><dd>{cfg.publisher}, {cfg.country}</dd>
                </dl>
                <p className="side-more"><Link href="/about">About the journal →</Link> · <Link href="/editorial-board">Editorial Board →</Link></p>
              </div>

              <form className="side-box home-search" action="/search" role="search">
                <h3>Search the journal</h3>
                <div>
                  <input type="search" name="q" placeholder="Title, author, keyword…" aria-label="Search the journal" />
                  <button className="btn btn--primary btn--sm" type="submit">Search</button>
                </div>
                <p>Try: <Link href="/search?q=sepsis">sepsis</Link>, <Link href="/search?q=stroke">stroke</Link>, <Link href="/search?q=paediatric">paediatric</Link></p>
              </form>

              <div className="side-box cta-box">
                <h3>Call for papers</h3>
                <p className="cta-box__big">Publish your research with us</p>
                <p>We welcome original research, case reports, reviews and clinical audits. {cfg.feesStatement}</p>
                <div className="cta-box__actions">
                  <Link className="btn btn--primary btn--sm" href="/submit">Submit a manuscript</Link>
                  <Link href="/policies/author-guidelines">Author guidelines →</Link>
                </div>
              </div>

              {popular.length ? (
                <div className="side-box">
                  <h3>{popular[0].views > 0 ? "Most read" : "Recently published"}</h3>
                  <ol className="rank-list">
                    {popular.map((a) => (
                      <li key={a.id}>
                        <Link href={`/article/${a.slug}`}>{a.title}</Link>
                        <small>{a.articleType}{popularIssues.get(a.issueId ?? -1) ? ` · ${popularIssues.get(a.issueId!)!.month} ${popularIssues.get(a.issueId!)!.year}` : ""}</small>
                      </li>
                    ))}
                  </ol>
                </div>
              ) : null}

              <div className="side-sticky">
              <Link className="side-box side-link" href="/pharma-updates">
                <h3>Pharma Updates</h3>
                <p>The latest in medicines, treatment guidelines, and safety alerts.</p>
              </Link>

              <Link className="side-box side-link" href="/scramble">
                <h3>Scramble</h3>
                <p>Reveal the correct medical term using the clues provided.</p>
              </Link>
              </div>
            </aside>
          </div>
        </section>
      ) : (
        <section className="section"><div className="container"><p className="notice">No articles have been published yet. Editors can add them from the admin panel.</p></div></section>
      )}

      <section className="section section--tint">
        <div className="container">
          <div className="section__head">
            <div><h2><Link href="/pharma-updates">Pharma Updates</Link></h2></div>
            <Link href="/pharma-updates">All {pharma.length} updates →</Link>
          </div>
          <p className="beyond__blurb">The latest in medicines, treatment guidelines, and safety alerts.</p>
          <div className="pharma-strip">
            {latestPharma.map((p) => (
              <Link key={p.id} className={`pick${p.imageUrl ? "" : " pick--text"}`} href={`/pharma-updates/${p.slug}`}>
                {p.imageUrl ? (
                  <span className="pick__img">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img loading="lazy" src={p.imageUrl} alt="" />
                  </span>
                ) : <span className="pick__type">Pharma Update</span>}
                <strong>{p.title}</strong>
                {!p.imageUrl && p.summary ? <small>{excerpt(p.summary, 150)}</small> : null}
                {!p.imageUrl ? <span className="pick__more">Read update →</span> : null}
              </Link>
            ))}
          </div>

          <div className="section__head learning-head">
            <div><h2>Learning</h2></div>
          </div>
          <div className="learning">
            <Link className="tile learning__tile" href="/radiology-spotters">
              {spot?.imageUrl ? (
                <span className="beyond__img">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img loading="lazy" src={spot.imageUrl} alt="" />
                </span>
              ) : null}
              <h3>Spotters</h3>
              <p className="beyond__blurb">A case-based quiz on diagnostic imaging.</p>
              <span className="tile__go">Take the quiz →</span>
            </Link>
            <Link className="tile learning__tile" href="/scramble">
              {scr ? (
                <span className="beyond__scr" aria-hidden>
                  <span className="beyond__letters">
                    {scr.scrambled.toUpperCase().split(/\s+/).map((w, j) => (
                      <span key={j}>{w.split("").map((ch, k) => <b key={k}>{ch}</b>)}</span>
                    ))}
                  </span>
                </span>
              ) : null}
              <h3>Scramble</h3>
              <p className="beyond__blurb">Reveal the correct medical term using the clues provided.</p>
              <span className="tile__go">Play now →</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
