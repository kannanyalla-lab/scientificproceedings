// The journal policy pages that indexing services (DOAJ, Scopus, Index
// Copernicus, ICMJE, COPE) look for. These are templated drafts: editors
// review and edit them in Editor panel > Policy pages and mark each approved.
// Text uses a light markup (see renderPolicy) and {{placeholders}} that are
// filled from Journal settings (see fillPolicy in journal-config.ts).

import { AUTHOR_GUIDELINES } from "./author-guidelines";

export type PolicyDef = {
  slug: string;
  title: string;
  /** One line shown in lists. */
  summary: string;
  body: string;
  /** What the editors must check before approving. */
  checks: string[];
};

export const DEFAULT_POLICIES: PolicyDef[] = [
  {
    slug: "author-guidelines",
    title: "Author guidelines",
    summary: "How to prepare and submit a manuscript, and how the journal assesses and publishes it.",
    checks: ["Keep the section numbers: the links at the bottom of every page open these sections by number", "Update sections 1, 3 and 13 when the external peer-review framework starts", "Update section 14 when a Creative Commons licence is adopted, and choose the same licence in Journal settings"],
    body: AUTHOR_GUIDELINES,
  },
  {
    slug: "publication-ethics",
    title: "Publication ethics",
    summary: "Ethics, consent, authorship, conflicts of interest, misconduct and corrections.",
    checks: ["That the journal follows COPE and ICMJE (and whether it is a COPE member)", "The similarity-check tool used, if any"],
    body: `{{journal}} follows the guidance of the [Committee on Publication Ethics (COPE)](https://publicationethics.org/) and the [ICMJE Recommendations](https://www.icmje.org/recommendations/). Authors, reviewers and editors are expected to meet these standards.

## Ethics approval and consent
- Research involving human participants, their data or tissue must have been approved by an institutional ethics committee, and must conform to the Declaration of Helsinki. The approval reference should be stated in the manuscript.
- Informed consent must be obtained from participants. For case reports and images, written consent for publication must be obtained from the patient or their legal guardian.
- Research involving animals must follow institutional and national guidelines.
- Clinical trials should be registered in a public registry, such as the Clinical Trials Registry of India (CTRI), before the first participant is enrolled.

## Authorship
Authorship follows the ICMJE criteria. Every author must have contributed substantially to the work, taken part in drafting or revising it, approved the final version, and agreed to be accountable for it. Others who helped should be named in the acknowledgements. Changes to the author list after submission need the written agreement of all authors.

## Conflicts of interest and funding
All authors, reviewers and editors must declare any financial or personal relationships that could be seen to influence their work. All sources of funding must be declared in the manuscript.

## Plagiarism and duplicate publication
Submissions may be checked for similarity with published work. Plagiarism, duplicate or redundant publication, and data fabrication or falsification are not accepted.

## Use of AI tools
Generative AI tools cannot be listed as authors. Authors who use such tools for writing or analysis must say so in the manuscript and remain responsible for its content.

## Handling of misconduct
Concerns about possible misconduct in submitted or published work are investigated by the editors following the COPE flowcharts. Concerns can be raised in confidence with {{email}}.

## Corrections, retractions and expressions of concern
Errors found after publication are corrected by a published correction linked to the article. Articles found to be seriously flawed or the result of misconduct are retracted following the [COPE Retraction Guidelines](https://publicationethics.org/guidance/guideline/retraction-guidelines); the article stays online, clearly marked as retracted, with a notice giving the reason. Where an investigation is ongoing, the editors may publish an expression of concern.

## Advertising and sponsorship
Editorial decisions are independent of any advertising, sponsorship or commercial interest.`,
  },
  {
    slug: "archiving",
    title: "Archiving and preservation",
    summary: "How published content is preserved.",
    checks: ["Where print copies are kept", "Any digital preservation service the journal has joined (e.g. PKP PN, CLOCKSS, Portico), or remove that sentence"],
    body: `{{publisher}} is committed to keeping everything published in {{journal}} permanently available.

- Every published issue is kept as printed copies by {{publisher}} and is available on this website as full text and as page images of the printed issue.
- The website and its database are backed up regularly.
- Article metadata is openly available through the journal's [OAI-PMH interface](/oai?verb=Identify) so that libraries and aggregators can harvest it.
- Authors may also deposit their published articles in institutional and subject repositories (see [Copyright and open access policy](/policies/author-guidelines#section-14)).

The journal intends to join a recognised digital preservation service, such as CLOCKSS, Portico or the PKP Preservation Network, and will list it here once it has.`,
  },
  {
    slug: "publisher",
    title: "Publisher",
    summary: "Who publishes the journal.",
    checks: ["The publisher's name and address"],
    body: `KIMSHEALTH Scientific Proceedings is published by Dr. M.I. Sahadulla, Chairman and Managing Director, KIMSHEALTH, Post Box #1, Anayara P.O., Trivandrum 695 029.`,
  },
  {
    slug: "publishing-operations",
    title: "Publishing operations",
    summary: "The people who produce the journal.",
    checks: ["The names and titles (this list is also shown beside the Publisher page)"],
    body: `- **Jessy Ajith**, General Manager - CMD Office
- **Dr. Aashik Shamas**, Coordinator - Submissions & Publications
- **Mohamed Hilal S.**, Manager - Submissions & Publications
- **Ashok Kumar S.**, Assistant General Manager, Audiovisual & Event Management

## Design and layout
Audio-Visual Department, KIMSHEALTH, Trivandrum`,
  },
  {
    slug: "note-on-style",
    title: "A note on style",
    summary: "House style for spelling, numbers, abbreviations, and references.",
    checks: ["Any house rules the editors apply when copy-editing"],
    body: `These are the style rules the editors apply when preparing articles for publication. Following them makes review and copy-editing quicker.

## Language
- Write in clear, plain English. Prefer short sentences and the active voice.
- Use American spelling consistently (for example, *hemoglobin*, *pediatric*, *esophagus*).

## Numbers and units
- Use SI units. Give drug doses in mg, mcg or units, never with abbreviations that can be misread.
- Spell out numbers from one to nine, except with units (5 mg, 3 days) and in tables.

## Abbreviations
- Spell out every abbreviation at first use, followed by the abbreviation in brackets.
- Avoid abbreviations in the title and keep them to a minimum in the abstract.

## Drug names
- Use generic (non-proprietary) names. A brand name may follow in brackets when it matters.

## Figures and tables
- Number figures and tables in the order they are cited and give each a caption that makes sense on its own.
- Indicate the preferred placement of each figure within the manuscript.
- Remove anything that could identify a patient.

## References
- Use Vancouver style.
- All references are cited using superscript Arabic numerals.
- References are numbered in the order of first appearance.
- Repeated citations reuse the same reference number.
- Reference list is numbered and ordered sequentially.
- Author names are usually formatted as Surname Initials.
- No more than six authors listed; et al. used for seven or more.
- Titles are written in sentence case.
- Journal titles use standard NLM abbreviations.
- Journal references include year, volume, issue, and full page range.
- Page numbers are written in full (eg. 401-672) or as follows: 401–17
- DOIs are included and correctly formatted.
- Web references include cited dates.
- Check all references are accurate and complete before submitting.

See the full [author guidelines](/policies/author-guidelines).`,
  },
  {
    slug: "privacy",
    title: "Privacy statement",
    summary: "How personal information is used.",
    checks: ["That the website keeps no analytics or advertising cookies (update if any are added)"],
    body: `The names, affiliations and email addresses entered on this site or sent to the journal are used only for the journal's stated purposes, such as handling submissions and publishing articles. They are not sold or passed on to any other party.

## Authors
The names and affiliations of authors, and the email address of the corresponding author, are published with each article and shared with indexing services as part of the article's metadata.

## Patients
Manuscripts must not contain information that could identify a patient unless the patient has given written consent for publication.

## Cookies
This website uses a cookie only to keep editors signed in to the editor panel. It does not use advertising or tracking cookies.

## Contact
Questions about personal data can be sent to {{email}}.`,
  },
];

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function inlineMd(s: string) {
  let out = esc(s);
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_m, text: string, href: string) => {
    const safe = /^(https?:|mailto:|\/)/.test(href) ? href : "#";
    const ext = /^https?:/.test(safe);
    return `<a href="${safe}"${ext ? ' target="_blank" rel="noopener"' : ""}>${text}</a>`;
  });
  out = out.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])/g, "<em>$1</em>");
  out = out.replace(/\b([\w.+-]+@[\w-]+(?:\.[\w-]+)+)\b(?![^<]*<\/a>)/g, '<a href="mailto:$1">$1</a>');
  return out;
}

/** Turns policy markup into HTML: ## heading, ### subheading, #### minor heading, - bullets, 1. numbered, **bold**, *italic*, [text](link). */
export function renderPolicy(md: string) {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const out: string[] = [];
  let para: string[] = [];
  const used = new Set<string>();
  // "7.1 Case reports" gets the id section-7-1, so links to a numbered section
  // keep working when its heading is reworded; other headings use their text.
  const headingId = (t: string) => {
    const num = t.match(/^(\d+(?:\.\d+)*)\.?\s/);
    const base = num ? `section-${num[1].replace(/\./g, "-")}` : t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    let id = base;
    for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
    used.add(id);
    return id;
  };
  const flush = () => { if (para.length) { out.push(`<p>${inlineMd(para.join(" "))}</p>`); para = []; } };
  for (let i = 0; i < lines.length; i++) {
    const ln = lines[i].trim();
    if (!ln) { flush(); continue; }
    let m: RegExpMatchArray | null;
    if ((m = ln.match(/^(#{2,4})\s+(.+)$/))) {
      flush();
      const tag = `h${m[1].length}`;
      out.push(`<${tag} id="${headingId(m[2])}">${inlineMd(m[2])}</${tag}>`);
    } else if (/^[-*]\s+/.test(ln) || /^\d+[.)]\s+/.test(ln)) {
      flush();
      const ordered = /^\d/.test(ln);
      const items: string[] = [];
      while (i < lines.length && (ordered ? /^\d+[.)]\s+/ : /^[-*]\s+/).test(lines[i].trim())) {
        items.push(`<li>${inlineMd(lines[i].trim().replace(/^([-*]|\d+[.)])\s+/, ""))}</li>`);
        i++;
      }
      i--;
      out.push(ordered ? `<ol>${items.join("")}</ol>` : `<ul>${items.join("")}</ul>`);
    } else {
      para.push(ln);
    }
  }
  flush();
  return out.join("\n");
}

/** Plain text of policy markup (for meta descriptions). */
export function policyText(md: string) {
  return md.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[#*]/g, "").replace(/\s+/g, " ").trim();
}
