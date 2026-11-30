import type { Article, Issue } from "@/db/schema";
import { ARTICLE_TYPES, JOURNAL_ABBR } from "./site";

export function slugify(s: string) {
  return String(s || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

export const pad2 = (n: number) => String(n).padStart(2, "0");

type IssueLike = Pick<Issue, "volume" | "number" | "month" | "year">;

export function issueLabel(i?: IssueLike | null) {
  if (!i) return "";
  return `Volume ${i.volume} · Issue ${pad2(i.number)} · ${i.month} ${i.year}`;
}

export function issueShort(i?: IssueLike | null) {
  if (!i) return "";
  return `Vol ${i.volume}, Issue ${pad2(i.number)}`;
}

export function pagesOf(a: Pick<Article, "pageStart" | "pageEnd">) {
  if (a.pageStart && a.pageEnd) return `${a.pageStart}–${a.pageEnd}`;
  return a.pageStart || "";
}

/** Short journal reference, e.g. "KIMSHEALTH Sci Proc. 12(1):77–84, March 2026" */
export function journalRef(a: Pick<Article, "pageStart" | "pageEnd">, i?: IssueLike | null) {
  if (!i) return JOURNAL_ABBR;
  const pages = pagesOf(a);
  return `${i.volume}(${i.number})${pages ? ":" + pages : ""}, ${i.month} ${i.year}`;
}

/** Vancouver-style citation built from the article's real issue. */
export function citation(a: Pick<Article, "authors" | "title" | "pageStart" | "pageEnd" | "doi">, i?: IssueLike | null) {
  const names = (a.authors || []).map((x) => x.name);
  const auth = names.length > 6 ? names.slice(0, 6).join(", ") + ", et al" : names.join(", ");
  const title = String(a.title || "").replace(/\.$/, "");
  let c = `${auth ? auth + ". " : ""}${title}. ${JOURNAL_ABBR}.`;
  if (i) c += ` ${i.year} ${i.month.slice(0, 3)};${i.volume}(${i.number})`;
  const pages = pagesOf(a);
  if (pages) c += `:${pages}`;
  c += ".";
  if (a.doi) c += ` doi:${a.doi}`;
  return c;
}

export function excerpt(text: string | null | undefined, n = 200) {
  const t = String(text || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  return t.length > n ? t.slice(0, n).replace(/\s+\S*$/, "") + "…" : t;
}

export function typePlural(t: string) {
  const map: Record<string, string> = {
    "Case Report": "Case Reports",
    "Review Article": "Review Articles",
    "Clinical Review": "Clinical Reviews",
    Editorial: "Editorials",
    "Letter to the Editor": "Letters to the Editor",
    "Short Communication": "Short Communications",
  };
  return map[t] || t;
}

export function typeOrder(t: string) {
  const i = (ARTICLE_TYPES as readonly string[]).indexOf(t);
  return i < 0 ? 99 : i;
}

export function groupByType<T extends Pick<Article, "articleType" | "sortOrder" | "id">>(list: T[]) {
  const sorted = [...list].sort(
    (x, y) => typeOrder(x.articleType) - typeOrder(y.articleType) || x.sortOrder - y.sortOrder || x.id - y.id,
  );
  const groups = new Map<string, T[]>();
  for (const a of sorted) {
    if (!groups.has(a.articleType)) groups.set(a.articleType, []);
    groups.get(a.articleType)!.push(a);
  }
  return [...groups.entries()];
}

export function anchorId(s: string) {
  return slugify(s) || "section";
}

/** Where to get an article's PDF: an uploaded file, or pages cut from the printed issue. */
export function articlePdfHref(a: Pick<Article, "slug" | "pdfUrl" | "pageStart">, issue?: Pick<Issue, "pageImages"> | null) {
  if (a.pdfUrl) return a.pdfUrl;
  if (a.pageStart && issue?.pageImages?.length) return `/article/${a.slug}/pdf`;
  return null;
}

/**
 * Contributor credit for Pharma Updates, Spotters and Scramble, as one tidy line:
 * drops the old "Pharma Updates are brought to you by ..." sentence and joins the
 * names to the department with a comma ("Hilal SM, Department of ...").
 */
export function byline(text: string | null | undefined) {
  if (!text) return "";
  return text
    .replace(/\s*Pharma Updates are brought to you by[^.]*(\.[^.]*?)*?\.\s*$/i, "")
    .replace(/^\s*(compiled by|contributed by|by)\s+/i, "")
    .replace(/\.\s+(Department|Dept\.?)\b/g, ", $1")
    .trim()
    .replace(/[^.]$/, (c) => c + ".");
}

const HL_STOP = new Set(["with", "from", "into", "following", "presenting", "and", "the", "for", "of", "in", "a", "an", "an:", "as", "on", "to", "its"]);
const hlWords = (s: string) => s.toLowerCase().replace(/<[^>]+>/g, " ").split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !HL_STOP.has(w));

/**
 * Finds the article an issue highlight refers to. Highlights are shortened titles
 * ("Postpartum RCVS presenting as stroke without headache"), so this picks the
 * article sharing the most words with it, if at least half the words match.
 */
export function matchHighlight<T extends { title: string }>(highlight: string, list: T[]): T | undefined {
  const words = hlWords(highlight);
  if (!words.length) return undefined;
  let best: T | undefined;
  let bestScore = 0;
  for (const a of list) {
    const t = new Set(hlWords(a.title));
    const score = words.filter((w) => t.has(w)).length / words.length;
    if (score > bestScore) { best = a; bestScore = score; }
  }
  return bestScore >= 0.5 ? best : undefined;
}
