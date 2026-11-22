"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { CAMERA_PATH, scroll } from "@/lib/scroll";
import { SECTIONS, TOOLS } from "@/lib/nav";
import ScrambleText from "@/components/ui/ScrambleText";

/** A small line drawing for each tool, by its path. */
const GLYPH: Record<string, React.ReactNode> = {
  "/cosmoscope": (
    <>
      <circle cx="12" cy="12" r="2.6" />
      <ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(-20 12 12)" />
      <circle cx="19.6" cy="9.4" r="1.1" fill="currentColor" />
    </>
  ),
  "/orbit-watch": (
    <>
      <circle cx="12" cy="12" r="5" />
      <path d="M3 15.5c3-6 15-10.5 18-7" />
      <circle cx="20.2" cy="8" r="1.2" fill="currentColor" />
    </>
  ),
  "/asteroid-sentinel": (
    <>
      <path d="M8 6.5l4.5-1.5 4 2.5 1 4.5-2.5 4-4.5 1-3.5-3-1-4.5z" />
      <path d="M3 21l4-4M5.5 21L8 18.5" />
    </>
  ),
  "/sky-events": (
    <>
      <rect x="4" y="5.5" width="16" height="14" rx="2" />
      <path d="M4 9.5h16M8.5 3.5v4M15.5 3.5v4" />
      <path d="M12 12.2l.9 1.8 2 .3-1.45 1.4.35 2-1.8-.95-1.8.95.35-2-1.45-1.4 2-.3z" fill="currentColor" stroke="none" />
    </>
  ),
  "/space-weather": (
    <>
      <circle cx="8" cy="12" r="3.4" />
      <path d="M8 5v1.5M8 17.5V19M2.5 12H4M3.9 7.9l1 1M3.9 16.1l1-1" />
      <path d="M13.5 9c2.5 0 4 1 7 1M13.5 12h7.5M13.5 15c2.5 0 4-1 7-1" />
    </>
  ),
  "/exoplanet-lab": (
    <>
      <path d="M3 9.5h5l1.5 3 1.5-3h10" />
      <path d="M3 16h18" opacity="0.45" />
      <circle cx="9.5" cy="5" r="1.6" fill="currentColor" />
    </>
  ),
  "/wobble": (
    <>
      <path d="M3 13c2-5 4-5 6 0s4 5 6 0 4-5 6 0" />
      <circle cx="12" cy="6" r="1.4" fill="currentColor" />
    </>
  ),
};

/**
 * The landing page's header: the wordmark, a Tools menu reaching every tool, links to the
 * page's own sections, and the account. It stays on screen the whole way down, with a thin
 * line under it showing how far along the journey you are and which section you're in.
 */
export default function Header() {
  const [labels, setLabels] = useState<string[]>([]);
  const [current, setCurrent] = useState(0);
  const [menu, setMenu] = useState(false);
  const [mobile, setMobile] = useState(false);
  const bar = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  // The intro shows the big lockup itself; the header's wordmark appears once we leave it.
  const pastIntro = current > 0;

  useEffect(() => {
    const found = Array.from(document.querySelectorAll<HTMLElement>("[data-scene]")).map((el) => el.dataset.label ?? "");
    // Section labels live in the DOM, which only exists after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLabels(found);
    let last = -1;
    const max = Math.max(1, CAMERA_PATH.length - 1);
    const tick = () => {
      if (bar.current) bar.current.style.transform = `scaleX(${Math.min(1, scroll.journey / max)})`;
      const i = Math.round(scroll.journey);
      if (i !== last) {
        last = i;
        setCurrent(i);
      }
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, []);

  /** The signed-in account, if any; the header shows its picture. */
  const [me, setMe] = useState<{ name: string; picture: string } | null>(null);
  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((d: { user: { name: string; picture: string } | null } | null) => setMe(d?.user ?? null))
      .catch(() => {});
  }, []);

  // The Tools menu closes on a click outside it or on Esc.
  useEffect(() => {
    if (!menu && !mobile) return;
    const close = (e: PointerEvent) => {
      if (menu && !menuRef.current?.contains(e.target as Node)) setMenu(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenu(false);
        setMobile(false);
      }
    };
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("pointerdown", close);
      window.removeEventListener("keydown", key);
    };
  }, [menu, mobile]);

  const label = labels[current] ?? "";
  const live = TOOLS.filter((t) => t.group === "live");
  const research = TOOLS.filter((t) => t.group === "research");

  const ToolLink = ({ t, onPick, big = false }: { t: (typeof TOOLS)[number]; onPick?: () => void; big?: boolean }) => (
    <a
      href={t.href}
      onClick={onPick}
      className={`group relative flex gap-3.5 rounded-xl border border-transparent transition-colors hover:border-ink/10 hover:bg-ink/[0.05] ${big ? "items-start p-4" : "items-center p-3"}`}
    >
      <span
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
        style={{ color: t.color, borderColor: `${t.color}40`, background: `radial-gradient(circle at 30% 25%, ${t.color}33, ${t.color}0d 70%)` }}
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          {GLYPH[t.href]}
        </svg>
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2 text-[14px] font-medium text-ink">
          {t.name}
          {t.note && <span className="rounded-full border border-ink/20 px-1.5 py-px font-mono text-[8px] tracking-[0.16em] text-ink/50">{t.note.toUpperCase()}</span>}
          <span className="ml-auto -translate-x-1 text-ink/0 transition-all group-hover:translate-x-0 group-hover:text-ink/60">→</span>
        </span>
        <span className="mt-0.5 block text-[12px] leading-snug text-ink/50 group-hover:text-ink/65">{t.line}</span>
      </span>
    </a>
  );

  return (
    <header className="fixed inset-x-0 top-0 z-40">
      {/* Over the intro, a soft fade; past it, a solid frosted bar so the page never shows through the links. */}
      <div className={`header-scrim pointer-events-none absolute inset-0 h-[140%] transition-opacity duration-500 ${pastIntro ? "opacity-0" : "opacity-100"}`} />
      <div className={`pointer-events-none absolute inset-0 bg-[#050608]/85 backdrop-blur-xl transition-opacity duration-500 ${pastIntro ? "opacity-100" : "opacity-0"}`} />
      <div className="relative flex items-center justify-between gap-4 px-4 py-3.5 sm:px-8">
        {/* Wordmark, and where you are on the journey. */}
        <div className="flex min-w-0 items-center gap-4">
          <a href="#top" aria-label="Stellr, back to top" className="flex items-center gap-3 text-ink">
            <span className="block h-[7px] w-[7px] bg-gold" />
            <span className={`font-sans text-[15px] font-semibold tracking-[0.42em] transition-opacity duration-700 ${pastIntro ? "opacity-100" : "opacity-0"}`}>STELLR</span>
          </a>
          <span className={`hidden items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-ink/45 transition-opacity duration-700 xl:flex ${pastIntro ? "opacity-100" : "opacity-0"}`}>
            <span className="h-4 w-px bg-ink/20" />
            <span className="tabular-nums">{String(current).padStart(2, "0")}</span>
            <span key={label} className="text-ink/60">
              <ScrambleText text={label} />
            </span>
          </span>
        </div>

        {/* Navigation, on wide screens. */}
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          <div ref={menuRef} className="relative">
            <button
              type="button"
              aria-expanded={menu}
              onClick={() => setMenu(!menu)}
              className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] transition-colors ${menu ? "bg-ink/10 text-ink" : "text-ink/75 hover:text-ink"}`}
            >
              Tools
              <svg viewBox="0 0 16 16" className={`h-3 w-3 transition-transform ${menu ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden>
                <path d="M4 6l4 4 4-4" />
              </svg>
            </button>
            {menu && (
              <div className="fixed left-1/2 top-[64px] w-[min(820px,calc(100vw-32px))] -translate-x-1/2 overflow-hidden rounded-2xl border border-ink/10 bg-[#07080b]/95 shadow-[0_30px_90px_rgba(0,0,0,0.7)] backdrop-blur-2xl">
                <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent" />
                <div className="grid grid-cols-[1fr_270px]">
                  <div className="p-3">
                    <p className="px-3 pb-2 pt-2 font-mono text-[9px] tracking-[0.24em] text-ink/40">LIVE TOOLS · FREE, NO SIGN-UP</p>
                    {/* Cosmoscope, the flagship, across the top; the other four beneath it. */}
                    <a
                      href={live[0].href}
                      onClick={() => setMenu(false)}
                      className="group relative mb-1 flex items-center gap-4 overflow-hidden rounded-xl border border-ink/10 p-4 transition-colors hover:border-gold/40"
                      style={{ background: "radial-gradient(120% 140% at 100% 0%, rgba(201,164,106,0.16), rgba(201,164,106,0.02) 55%, transparent)" }}
                    >
                      <span aria-hidden className="pointer-events-none absolute -right-6 top-1/2 h-24 w-24 -translate-y-1/2 rounded-full border border-gold/20" />
                      <span aria-hidden className="pointer-events-none absolute -right-14 top-1/2 h-40 w-40 -translate-y-1/2 rounded-full border border-gold/10" />
                      <span aria-hidden className="pointer-events-none absolute right-12 top-[30%] block h-2 w-2 rounded-full bg-gold shadow-[0_0_12px_#c9a46a]" />
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-gold/40 bg-gold/10 text-gold">
                        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                          {GLYPH[live[0].href]}
                        </svg>
                      </span>
                      <span className="relative min-w-0 pr-16">
                        <span className="flex items-center gap-2 text-[15px] font-medium text-ink">
                          {live[0].name}
                          <span className="rounded-full bg-gold/15 px-1.5 py-px font-mono text-[8px] tracking-[0.16em] text-gold">FLAGSHIP</span>
                        </span>
                        <span className="mt-0.5 block text-[12px] text-ink/55">{live[0].line}: fly between them in 3D, at any moment.</span>
                      </span>
                      <span className="relative ml-auto pr-2 text-ink/40 transition-transform group-hover:translate-x-1 group-hover:text-gold">→</span>
                    </a>
                    <div className="grid grid-cols-2 gap-1">
                      {live.slice(1).map((t) => (
                        <ToolLink key={t.href} t={t} onPick={() => setMenu(false)} />
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-col border-l border-ink/[0.08] bg-ink/[0.025] p-3">
                    <p className="px-3 pb-2 pt-2 font-mono text-[9px] tracking-[0.24em] text-ink/40">RESEARCH</p>
                    {research.map((t) => (
                      <ToolLink key={t.href} t={t} big onPick={() => setMenu(false)} />
                    ))}
                    <p className="mx-3 mb-2 mt-auto border-t border-ink/[0.08] pt-3 text-[11px] leading-relaxed text-ink/40">
                      Real TESS light curves, real methods. A signal found here is a lead to follow up, never a confirmed planet.
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-4 border-t border-ink/[0.08] px-6 py-3">
                  <p className="flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-ink/45">
                    <span className="live-dot block h-1.5 w-1.5 rounded-full bg-gold" />
                    LIVE DATA FROM NASA, NOAA AND TESS
                  </p>
                  <a href="#tools" onClick={() => setMenu(false)} className="font-mono text-[10px] tracking-[0.18em] text-ink/55 transition-colors hover:text-gold">
                    TOUR THEM ON THIS PAGE ↓
                  </a>
                </div>
              </div>
            )}
          </div>
          <a href="/cosmoscope" className="rounded-full px-3.5 py-2 text-[13px] text-ink/75 transition-colors hover:text-ink">
            Cosmoscope
          </a>
          <a href="/exoplanet-lab" className="rounded-full px-3.5 py-2 text-[13px] text-ink/75 transition-colors hover:text-ink">
            Exoplanet Lab
          </a>
          {SECTIONS.filter(([, h]) => h !== "#tools").map(([name, href]) => (
            <a key={href} href={href} className="rounded-full px-3.5 py-2 text-[13px] text-ink/75 transition-colors hover:text-ink">
              {name}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href="/account"
            aria-label={me ? `Your account, ${me.name}` : "Sign in"}
            className="flex items-center gap-2 whitespace-nowrap rounded-full border border-ink/20 p-1 text-[12px] text-ink/85 transition-colors hover:border-ink/60 sm:pr-3.5"
          >
            {me?.picture ? (
              // Google's avatar host; a plain img keeps it out of the image optimiser.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={me.picture} alt="" referrerPolicy="no-referrer" className="h-7 w-7 rounded-full" />
            ) : (
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-ink/20 font-mono text-[11px] text-gold">{me ? me.name.slice(0, 1).toUpperCase() : "→"}</span>
            )}
            <span className="hidden sm:inline">{me ? "Account" : "Sign in"}</span>
          </a>
          <a href="/cosmoscope" className="hidden rounded-full bg-ink px-4 py-2 text-[12px] font-semibold text-void transition-colors hover:bg-gold md:block">
            Launch
          </a>
          <button
            type="button"
            aria-label={mobile ? "Close menu" : "Open menu"}
            aria-expanded={mobile}
            onClick={() => setMobile(!mobile)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/20 text-ink lg:hidden"
          >
            <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden>
              {mobile ? <path d="M4 4l8 8M12 4l-8 8" /> : <path d="M2.5 5h11M2.5 8h11M2.5 11h11" />}
            </svg>
          </button>
        </div>
      </div>

      {/* Journey progress. */}
      <div className="relative h-px bg-ink/[0.06]">
        <div ref={bar} className="h-px origin-left scale-x-0 bg-gradient-to-r from-gold/40 via-gold to-gold/40" />
      </div>

      {/* Phones and tablets: the whole menu. */}
      {mobile && (
        <div className="cosmo-scroll relative max-h-[calc(100svh-4rem)] overflow-y-auto border-b border-ink/10 bg-[#050608]/97 px-4 pb-6 pt-2 backdrop-blur-xl lg:hidden">
          <p className="px-3 pb-1 pt-3 font-mono text-[9px] tracking-[0.24em] text-ink/40">LIVE TOOLS</p>
          {live.map((t) => (
            <ToolLink key={t.href} t={t} onPick={() => setMobile(false)} />
          ))}
          <p className="px-3 pb-1 pt-4 font-mono text-[9px] tracking-[0.24em] text-ink/40">RESEARCH</p>
          {research.map((t) => (
            <ToolLink key={t.href} t={t} onPick={() => setMobile(false)} />
          ))}
          <p className="px-3 pb-1 pt-4 font-mono text-[9px] tracking-[0.24em] text-ink/40">ON THIS PAGE</p>
          <div className="flex flex-wrap gap-2 px-3 pt-1">
            {SECTIONS.map(([name, href]) => (
              <a key={href} href={href} onClick={() => setMobile(false)} className="rounded-full border border-ink/15 px-3 py-1.5 text-[13px] text-ink/80">
                {name}
              </a>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
