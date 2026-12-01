import Link from "next/link";
import { DEFAULT_CONFIG, getJournalConfig, licenceOf } from "@/lib/journal-config";

const CORPORATE_LOGOS = [
  { src: "/brand/aster.png", alt: "Aster DM Healthcare", w: 548 },
  { src: "/brand/care.png", alt: "CARE Hospitals", w: 194 },
  { src: "/brand/evercare.png", alt: "Evercare", w: 281 },
  { src: "/brand/kimshealth.png", alt: "KIMSHEALTH", w: 229 },
];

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
              Articles are published under the <a href={lic.url} target="_blank" rel="license noopener">{lic.label}</a>.
              They are free to read and share under this licence.
            </p>
          </div>
          <div>
            <h4>Journal</h4>
            <ul>
              <li><Link href="/about">About the journal</Link></li>
              <li><Link href="/editorial-board">Editorial Board</Link></li>
              <li><Link href="/about#aims-and-scope">Scope of the journal</Link></li>
              <li><Link href="/policies/publisher">Publisher</Link></li>
              <li><Link href="/policies/publishing-operations">Publishing operations</Link></li>
              <li><Link href="/accessibility">Accessibility</Link></li>
            </ul>
          </div>
          <div>
            <h4>Authors</h4>
            <ul>
              <li><Link href="/policies/author-guidelines">Author guidelines</Link></li>
              <li><Link href="/submit">Submit an article</Link></li>
              <li><Link href="/policies/note-on-style">A note on style</Link></li>
              <li><Link href="/policies/open-access">Open access</Link></li>
              <li><Link href="/policies">Editorial policies</Link></li>
            </ul>
          </div>
          <div>
            <h4>Other publications</h4>
            <ul>
              <li>
                <a href={cfg.expressionsUrl || DEFAULT_CONFIG.expressionsUrl} target="_blank" rel="noopener">KIMSHEALTH Expressions</a>
              </li>
            </ul>
            <h4 className="footer-contact"><Link href="/contact">Contact us</Link></h4>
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
          <span>© {year} {cfg.publisher}. Articles © their authors, published under {lic.short}.</span>
          <span className="footer-feeds"><a href="/feed.xml">RSS</a> · <a href="/oai?verb=Identify">OAI-PMH</a> · <a href="/sitemap.xml">Sitemap</a></span>
          <Link href="/admin">Editor login</Link>
        </div>
      </div>
    </footer>
  );
}
