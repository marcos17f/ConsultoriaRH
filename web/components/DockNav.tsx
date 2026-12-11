"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useRef, useState, type ReactNode } from "react"
import "./dock.css"

export type DockItem = { title: string; desc: string; href: string; img: string }
export type DockPanel =
  | { type: "split"; items: DockItem[] }
  | { type: "cards"; items: DockItem[] }
  | { type: "entries"; label: string; allHref: string; allLabel: string; items: DockItem[] }
export type DockTab = { label: string; href?: string; panel?: DockPanel }
export type DockCta = { label: string; href: string; external?: boolean }

const WIDTH = { split: 700, cards: 620, entries: 540 } as const

export default function DockNav({ brand, tabs, cta, extra }: { brand?: { label: string; href: string; img?: string }; tabs: DockTab[]; cta: DockCta; extra?: ReactNode }) {
  const [open, setOpen] = useState<number | null>(null)
  const [hover, setHover] = useState(0)
  const [mob, setMob] = useState(false)
  const [mt, setMt] = useState<number | null>(null)
  const ref = useRef<HTMLDivElement>(null)
  const tab = open !== null ? tabs[open] : null
  const panel = tab?.panel

  useEffect(() => {
    if (open === null && !mob) return
    const away = (e: Event) => ref.current && !ref.current.contains(e.target as Node) && (setOpen(null), setMob(false))
    const esc = (e: KeyboardEvent) => e.key === "Escape" && (setOpen(null), setMob(false))
    const close = () => !mob && setOpen(null)
    document.addEventListener("pointerdown", away)
    document.addEventListener("keydown", esc)
    window.addEventListener("scroll", close, { passive: true })
    return () => {
      document.removeEventListener("pointerdown", away)
      document.removeEventListener("keydown", esc)
      window.removeEventListener("scroll", close)
    }
  }, [open, mob])

  const go = () => { setOpen(null); setMob(false) }

  return (
    <header className="dk-wrap">
      <div ref={ref} className={`dk${panel ? " dk-open" : ""}${mob ? " dk-mob" : ""}${extra ? " dk-has-extra" : ""}`} style={{ ["--dk-w" as string]: panel ? `${WIDTH[panel.type]}px` : undefined }}>
        <nav className="dk-bar" aria-label="Principal">
          {brand && (
            <Link className={`dk-brand${brand.img ? " dk-brand-img" : ""}`} href={brand.href} onClick={go} aria-label={brand.label}>
              {brand.img ? <Image src={brand.img} alt={brand.label} width={1396} height={302} priority /> : brand.label}
            </Link>
          )}
          {tabs.map((t, i) =>
            t.panel ? (
              <button
                key={t.label}
                type="button"
                className={`dk-tab${open === i ? " on" : ""}`}
                aria-expanded={open === i}
                onClick={() => { setHover(0); setOpen(open === i ? null : i) }}
              >
                {t.label}
                <svg className="dk-chev" width="9" height="9" viewBox="0 0 10 10" aria-hidden="true"><path d="m2 3.5 3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
            ) : (
              <Link key={t.label} className="dk-tab" href={t.href ?? "/"} onClick={go}>{t.label}</Link>
            ),
          )}
          <button type="button" className="dk-menubtn" aria-expanded={mob} onClick={() => { setMob(!mob); setOpen(null); setMt(null) }}>
            {mob ? "Fechar" : "Menu"}
            <svg className="dk-chev" width="9" height="9" viewBox="0 0 10 10" aria-hidden="true"><path d="m2 3.5 3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          {extra}
          {cta.external ? (
            <a className="dk-cta" href={cta.href} onClick={go} target="_blank" rel="noopener noreferrer">{cta.label}</a>
          ) : (
            <Link className="dk-cta" href={cta.href} onClick={go}>{cta.label}</Link>
          )}
        </nav>

        <div className="dk-body" aria-hidden={!panel} inert={!panel}>
          <div className="dk-inner">
            {panel?.type === "split" && (
              <div key={`s${open}`} className="dk-split dk-in">
                <ul>
                  {panel.items.map((it, i) => (
                    <li key={it.href + it.title}>
                      <Link className={hover === i ? "on" : ""} href={it.href} onClick={go} onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)}>
                        <span><b>{it.title}</b><small>{it.desc}</small></span>
                        <i aria-hidden="true">→</i>
                      </Link>
                    </li>
                  ))}
                </ul>
                <div className="dk-prev">
                  {panel.items.map((it, i) => (
                    it.img
                      // eslint-disable-next-line @next/next/no-img-element
                      ? <img key={it.href + it.title} src={it.img} alt="" className={hover === i ? "on" : ""} />
                      : <div key={it.href + it.title} className={`dk-ph${hover === i ? " on" : ""}`}><b>{String(i + 1).padStart(2, "0")}</b><span>{it.title}</span></div>
                  ))}
                  <em className="dk-arrow" aria-hidden="true">↗</em>
                  <span className="dk-count">{String(hover + 1).padStart(2, "0")} / {String(panel.items.length).padStart(2, "0")}</span>
                </div>
              </div>
            )}

            {panel?.type === "cards" && (
              <div key={`c${open}`} className="dk-cards dk-in">
                {panel.items.map((it) => (
                  <Link key={it.href + it.title} href={it.href} onClick={go} style={it.img ? { backgroundImage: `url(${it.img})` } : undefined}>
                    <em className="dk-arrow" aria-hidden="true">↗</em>
                    <span><b>{it.title}</b><small>{it.desc}</small></span>
                  </Link>
                ))}
              </div>
            )}

            {panel?.type === "entries" && (
              <div key={`e${open}`} className="dk-entries dk-in">
                <header><span>{panel.label}</span><Link href={panel.allHref} onClick={go}>{panel.allLabel} ↗</Link></header>
                {panel.items.map((it) => (
                  <Link key={it.href + it.title} href={it.href} onClick={go}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {it.img ? <img src={it.img} alt="" /> : <u className="dk-ph-s" aria-hidden="true" />}
                    <span><b>{it.title}</b><small>{it.desc}</small></span>
                    <i aria-hidden="true">↗</i>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="dk-mbody" aria-hidden={!mob} inert={!mob}>
          <div className="dk-minner">
            {tabs.map((t, i) =>
              t.panel ? (
                <div key={t.label} className="dk-mgrp">
                  <button type="button" className={`dk-mrow${mt === i ? " on" : ""}`} aria-expanded={mt === i} onClick={() => setMt(mt === i ? null : i)}>
                    {t.label}
                    <svg className="dk-chev" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="m2 3.5 3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </button>
                  <div className={`dk-msub${mt === i ? " on" : ""}`} aria-hidden={mt !== i} inert={mt !== i}>
                    <div>
                      {t.panel.items.map((it) => (
                        <Link key={it.href + it.title} className="dk-mitem" href={it.href} onClick={go}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          {it.img ? <img src={it.img} alt="" loading="lazy" /> : <u className="dk-ph-s" aria-hidden="true" />}
                          <span><b>{it.title}</b><small>{it.desc}</small></span>
                          <i aria-hidden="true">↗</i>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <Link key={t.label} className="dk-mrow" href={t.href ?? "/"} onClick={go}>{t.label}<i aria-hidden="true">↗</i></Link>
              ),
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
