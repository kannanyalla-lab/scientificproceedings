import type { Metadata } from "next";
import Link from "next/link";
import ReadAloud from "@/components/ReadAloud";
import { JOURNAL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Accessibility",
  description: `How ${JOURNAL} supports readers who are blind, have low vision or use assistive technology.`,
};

export default function AccessibilityPage() {
  return (
    <>
      <div className="page-head">
        <div className="container">
          <div className="crumbs"><Link href="/">Home</Link><span aria-hidden>|</span><span>Accessibility</span></div>
          <h1 data-speak>Accessibility</h1>
          <p data-speak>We want every reader, including people who are blind or have low vision, to be able to read {JOURNAL}.</p>
          <ReadAloud label="Listen to this page" what="page" />
        </div>
      </div>
      <div className="section"><div className="container">
        <div className="prose" data-speak>
          <h2>Listen to any article</h2>
          <p>
            Every article has a <strong>Listen to article</strong> button under its title. It reads the title, authors,
            abstract and full text aloud using your device&apos;s built-in voice. Nothing needs to be installed.
          </p>
          <ul className="a11y-list">
            <li>Use <strong>Pause</strong> and <strong>Play</strong> to stop and carry on, and the <strong>previous</strong> and <strong>next</strong> buttons to skip a paragraph.</li>
            <li>Choose a <strong>speed</strong> and a <strong>voice</strong> from the bar at the bottom of the screen. Your choice is remembered next time.</li>
            <li>The paragraph being read is highlighted and kept in view, so you can follow along.</li>
            <li>Pharma Updates and policy pages have the same Listen button.</li>
          </ul>

          <h2>Screen readers and keyboard</h2>
          <ul className="a11y-list">
            <li>The site works with screen readers such as NVDA, JAWS, VoiceOver and TalkBack.</li>
            <li>Press <strong>Tab</strong> on any page and choose <strong>Skip to content</strong> to jump past the menu.</li>
            <li>Pages use proper headings, so screen-reader users can jump from section to section.</li>
            <li>Figures have text descriptions, and every control can be reached and used with the keyboard. The focused item is shown with a clear outline.</li>
            <li>The main menu stays at the top of the screen while you scroll, so it is always one step away.</li>
          </ul>

          <h2>Seeing the page more clearly</h2>
          <ul className="a11y-list">
            <li>Text can be enlarged with your browser&apos;s zoom (Ctrl and + on Windows, Command and + on a Mac) without breaking the layout.</li>
            <li>Text colours meet the WCAG 2.1 AA contrast level.</li>
            <li>If your device is set to reduce motion, the site turns its animations off.</li>
          </ul>

          <h2>Need something else?</h2>
          <p>
            If any part of the site is hard to use, or you need an article in another format, please <Link href="/contact">contact the editorial office</Link> and we will help.
          </p>
        </div>
      </div></div>
    </>
  );
}
