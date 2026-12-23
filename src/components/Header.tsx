"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { JOURNAL, LOGO_URL } from "@/lib/site";
import HeaderSearch from "./search/HeaderSearch";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/issue/current", label: "Current issue", match: "/issue/" },
  { href: "/issues", label: "Archives" },
  { href: "/about", label: "About" },
  { href: "/editorial-board", label: "Editorial Board" },
  { href: "/contact", label: "Contact" },
];

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  // The menu bar stays at the top of the screen while scrolling; once it is
  // "stuck" it gets a soft shadow so it reads as floating over the page.
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  // Escape closes the mobile menu (keyboard users).
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);
  const isActive = (href: string, match?: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(match || href);

  return (
    <>
      <div className="topbar">
        <div className="container">
          <span className="topbar__tag">A KIMSHEALTH Publication</span>
          <div className="topbar__right">
            <HeaderSearch />
            <Link href="/submit">Submit a manuscript</Link>
          </div>
        </div>
      </div>
      <header className={`site-header ${stuck ? "is-stuck" : ""}`}>
        <div className="container site-header__row" style={{ position: "relative" }}>
          <Link href="/" className="brand" aria-label={`${JOURNAL} home`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={LOGO_URL} alt="" />
          </Link>
          <button type="button" className="menu-toggle" aria-expanded={open} aria-controls="site-nav" aria-label={open ? "Close main menu" : "Open main menu"} onClick={() => setOpen(!open)}>
            {open ? "Close" : "Menu"}
          </button>
          <nav id="site-nav" className={`nav ${open ? "is-open" : ""}`} aria-label="Main" onClick={() => setOpen(false)}>
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} aria-current={isActive(n.href, n.match) ? "page" : undefined}>
                {n.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
    </>
  );
}
