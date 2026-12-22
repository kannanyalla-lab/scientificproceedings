import Link from "next/link";
import { DEFAULT_CONFIG, getJournalConfig, licenceOf, TERMS_PATH } from "@/lib/journal-config";

const CORPORATE_LOGOS = [
  { src: "/brand/aster.png", alt: "Aster DM Healthcare", w: 548 },
  { src: "/brand/care.png", alt: "CARE Hospitals", w: 194 },
  { src: "/brand/evercare.png", alt: "Evercare", w: 281 },
  { src: "/brand/kimshealth.png", alt: "KIMSHEALTH", w: 229 },
];

const GUIDELINES = "/policies/author-guidelines";

// Links to numbered sections of the author guidelines, as laid out by the editor (Dec 2026).
type SectionLink = [label: string, section: number];
const AUTHOR_INFO: SectionLink[] = [
  ["Scope of the journal", 2],
  ["Manuscripts", 5], // sections 5 to 8 follow one another
  ["Authorship & contributions", 10],
  ["Editorial assessment and review process", 3],
  ["Editorial decisions", 13],
  ["Submissions and correspondence", 18],
  ["Article processing charges", 17],
  ["Ethical and regulatory requirements", 4], // section 4 points on to section 9
];
const JOURNAL_POLICIES: SectionLink[] = [
  ["Use of AI-assisted technologies", 15],
  ["Plagiarism and originality", 12],
  ["Conflicts of interest and funding", 11],
  ["Copyright and open access policy", 14],
];
const sectionLink = ([label, n]: SectionLink) => <li key={n}><Link href={`${GUIDELINES}#section-${n}`}>{label}</Link></li>;

export default async function Footer() {
  const year = new Date().getFullYear();
  const cfg = await getJournalConfig();
  const lic = licenceOf(cfg);
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <span className="footer-brand__kicker">KIMSHEALTH</span>
            <span className="footer-brand__name">Scientific Proceedings</span>
            <p className="footer-brand__tag">A clinical and scientific research journal</p>
            <p className="footer-eic">
              <span>Editor-in-Chief</span>
              {cfg.editorInChief || DEFAULT_CONFIG.editorInChief}
            </p>
            {cfg.issnPrint || cfg.issnOnline ? (
              <p className="footer-issn">
                {cfg.issnPrint ? <span>ISSN {cfg.issnPrint} (Print)</span> : null}
                {cfg.issnOnline ? <span>e-ISSN {cfg.issnOnline} (Online)</span> : null}
              </p>
            ) : null}
            <p className="footer-licence">
              {lic ? (
                <>Articles are published under the <a href={lic.url} target="_blank" rel="license noopener">{lic.label}</a>.
                They are free to read and share under this licence.</>
              ) : (
                <>Articles are free to read, and may be downloaded and shared for non-commercial purposes with appropriate
                citation. See the <Link href={TERMS_PATH}>copyright and open access policy</Link>.</>
              )}
            </p>
          </div>
          <div>
            <h4>About</h4>
            <ul>
              <li><Link href="/about">About the journal</Link></li>
              <li><Link href="/editorial-board">Editorial Board</Link></li>
              <li><Link href="/policies/publisher">Publisher</Link></li>
              <li><Link href="/policies/publishing-operations">Publishing operations</Link></li>
              <li><Link href="/contact">Contact the editorial office</Link></li>
              <li><Link href="/accessibility">Accessibility</Link></li>
            </ul>
          </div>
          <div>
            <h4><Link href={GUIDELINES}>Author guidelines</Link></h4>
            <ul>
              <li><Link href="/submit">Submit an article</Link></li>
              <li><Link href="/policies/note-on-style">A note on style</Link></li>
            </ul>
            <h4 className="footer-sub">Info for authors</h4>
            <ul>{AUTHOR_INFO.map(sectionLink)}</ul>
          </div>
          <div>
            <h4>Journal policies</h4>
            <ul>
              {JOURNAL_POLICIES.map(sectionLink)}
              <li><Link href="/policies">Editorial policies</Link></li>
              <li>See the full <Link className="footer-inline" href={GUIDELINES}>author guidelines</Link></li>
            </ul>
          </div>
          <div>
            <h4>Other publications</h4>
            <ul>
              <li>
                <a href={cfg.expressionsUrl || DEFAULT_CONFIG.expressionsUrl} target="_blank" rel="noopener">KIMSHEALTH Expressions</a>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <div className="footer-logos">
        <div className="container footer-logos__row">
          {CORPORATE_LOGOS.map((l) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={l.src} src={l.src} alt={l.alt} width={l.w} height={160} loading="lazy" />
          ))}
        </div>
      </div>
      <div className="container">
        <div className="footer-bottom">
          <span>© {year} {cfg.publisher}. Articles © their authors{lic ? `, published under ${lic.short}` : ""}.</span>
          <span className="footer-feeds"><a href="/feed.xml">RSS</a> · <a href="/oai?verb=Identify">OAI-PMH</a> · <a href="/sitemap.xml">Sitemap</a></span>
          <Link href="/admin">Editor login</Link>
        </div>
      </div>
    </footer>
  );
}
