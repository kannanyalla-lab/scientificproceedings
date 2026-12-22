import type { Metadata } from "next";
import Link from "next/link";
import { editorsOnly } from "@/lib/board";
import { getCurrentIssue } from "@/lib/queries";
import { JOURNAL } from "@/lib/site";
import { issueLabel } from "@/lib/format";
import { getJournalConfig } from "@/lib/journal-config";

export const metadata: Metadata = { title: "About the journal" };

export default async function AboutPage() {
  const [issue, cfg] = await Promise.all([getCurrentIssue(), getJournalConfig()]);
  const board = editorsOnly(issue?.editorialBoard ?? []);
  const issnLine = [cfg.issnPrint && `ISSN ${cfg.issnPrint} (Print)`, cfg.issnOnline && `e-ISSN ${cfg.issnOnline} (Online)`].filter(Boolean).join(" · ");
  return (
    <>
      <div className="page-head">
        <div className="container">
          <div className="crumbs"><Link href="/">Home</Link><span aria-hidden>|</span><span>About</span></div>
          <h1>About the journal</h1>
          {issnLine ? <p>{issnLine}</p> : null}
        </div>
      </div>
      <div className="section"><div className="container about-layout">
        <div className="prose">
          <p>
            KIMSHEALTH Scientific Proceedings is an open-access clinical and scientific journal published
            quarterly by KIMSHEALTH, part of Aster DM Quality Care Limited. For more than a decade, the journal
            has provided a platform for sharing clinical insights, research findings, and professional
            experiences, reflecting the institution&apos;s commitment to clinical excellence, ethical practice,
            and the advancement of medical knowledge. Since December 2024, it has been published regularly on a
            quarterly basis.
          </p>
          <h2 id="aims-and-scope">Aims and scope</h2>
          <p>
            Scientific Proceedings aims to promote medical knowledge, advance clinical practice, encourage
            innovation, and disseminate research findings and professional experiences to a broad clinical and
            academic audience.
          </p>
          <p>
            The journal publishes original research articles, case reports and case series, systematic reviews,
            clinical audits, quality improvement studies, and expert commentary across a wide range of medical
            and allied health specialties. It also features occasional special &apos;FOCUS&apos; sections
            dedicated to individual medical specialties, highlighting advances, best practices and
            specialty-specific perspectives.
          </p>
          <p>
            It is published by KIMSHEALTH, Trivandrum, part of Aster DM Quality Care Limited, one of
            India&apos;s leading hospital networks and provides a professional platform for clinicians and
            researchers across the KIMSHEALTH network and other member hospitals of Aster DM Quality Care
            Limited. It also welcomes contributions from professionals and researchers at other institutions.
          </p>
          <p>
            Scientific Proceedings maintains rigorous editorial oversight and adheres to established standards
            of publication ethics. Manuscripts undergo a structured editorial review process, and the journal is
            progressively strengthening its peer-review framework in keeping with its commitment to scientific
            rigour and publication integrity.
          </p>
          <p>
            The launch of the journal&apos;s website marks an important milestone in its development, extending
            the reach and accessibility of its published content and providing greater opportunities for
            academic engagement and knowledge sharing. The online platform also broadens the journal&apos;s
            engagement with the wider medical and research community beyond its institutional network.
          </p>
          <p>
            Through its commitment to scientific integrity, editorial quality, and the dissemination of
            clinically relevant knowledge, Scientific Proceedings aspires to be a trusted academic resource for
            clinicians, researchers, educators and healthcare leaders.
          </p>
          <h2 id="contact">Contact</h2>
          <p>
            {cfg.publisherAddress}<br />
            Email: <a href={`mailto:${cfg.contactEmail}`}>{cfg.contactEmail}</a> · Web: <a href="https://www.kimshealth.org" target="_blank" rel="noopener">www.kimshealth.org</a>
          </p>
        </div>
        {issue && board.length ? (
          <aside id="board" className="board">
            <h2>Editorial Board</h2>
            <p className="muted" style={{ fontSize: ".85rem" }}>As printed in {issueLabel(issue)}</p>
            {board.map((g) => (
              <div key={g.role} className="board__group">
                <h3>{g.role}</h3>
                {g.members.map((m) => (
                  <p key={m.name}><strong>{m.name}</strong>{m.title ? <span>{m.title}</span> : null}</p>
                ))}
              </div>
            ))}
            <p className="muted" style={{ fontSize: ".82rem" }}>{JOURNAL} is published by Dr. M.I. Sahadulla, Chairman and Managing Director, KIMSHEALTH, Post Box #1, Anayara P.O., Trivandrum 695 029.</p>
          </aside>
        ) : null}
      </div></div>
    </>
  );
}
