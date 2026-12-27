"use client"

import * as React from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { Flame } from "lucide-react"

gsap.registerPlugin(ScrollTrigger)

type RitualChapter = {
  id: string
  number: string
  time: string
  titleLine1: string
  titleLine2: string
  shortLabel: string
  caption: string
  detail: string
  image: string
  alt: string
}

const RITUAL_CHAPTERS: RitualChapter[] = [
  {
    id: "first-embers",
    number: "01",
    time: "17:00",
    titleLine1: "First",
    titleLine2: "Embers.",
    shortLabel: "Embers",
    caption:
      "Seasoned white oak catches along the brick vault until the floor reaches 485 degrees and evening light settles into the room.",
    detail: "Hand-Laid Brick Dome · White Oak Fire",
    image: "/src/assets/images/ritual_first_embers_1798193549897.jpg",
    alt: "Glowing oak logs burning inside a hand-laid Italian brick dome pizza oven trimmed with brushed brass at dusk",
  },
  {
    id: "hand-stretched-dough",
    number: "02",
    time: "18:30",
    titleLine1: "Warm Marble,",
    titleLine2: "Cold Dough.",
    shortLabel: "Dough",
    caption:
      "After seventy-two hours of quiet rest, each dough ball opens gently by hand—preserving delicate air along the outer rim.",
    detail: "72-Hour Cold Rest · Tipo 00 Flour",
    image: "/src/assets/images/ritual_hand_stretch_1798193547970.jpg",
    alt: "Artisan pizzaiolo flour-dusted hands stretching Neapolitan pizza dough on dark honed marble in warm side light",
  },
  {
    id: "ninety-seconds",
    number: "03",
    time: "20:00",
    titleLine1: "Ninety",
    titleLine2: "Seconds.",
    shortLabel: "The Bake",
    caption:
      "One sure slide off the steel peel into living flame. Blistered leopard crust, molten fior di latte, sweet basil lifted by steam.",
    detail: "485°C Deck · Fior di Latte DOP",
    image: "/src/assets/images/ritual_oven_launch_1798193548364.jpg",
    alt: "Pizzaiolo launching a blistered wood-fired Margherita pizza on a steel peel into a roaring brick oven during evening service",
  },
  {
    id: "candlelit-pour",
    number: "04",
    time: "22:00",
    titleLine1: "The Candlelit",
    titleLine2: "Pour.",
    shortLabel: "Service",
    caption:
      "Natural Campanian reds meet warm stoneware as late service eases into low light, brass taper glow, and unhurried conversation.",
    detail: "Natural Wines · Late Dinner Service",
    image: "/src/assets/images/ritual_candle_pour_1798193549230.jpg",
    alt: "Natural Italian red wine poured into a crystal glass beside a blistered wood-fired pizza slice and a flickering brass taper candle",
  },
]

const CHAPTER_STOPS = [0, 0.333, 0.667, 0.99]

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const k = clamp((x - edge0) / (edge1 - edge0), 0, 1)
  return k * k * (3 - 2 * k)
}

export default function EveningRitualSection() {
  const trackRef = React.useRef<HTMLDivElement | null>(null)
  const viewportRef = React.useRef<HTMLDivElement | null>(null)
  const curtainRefs = React.useRef<(HTMLDivElement | null)[]>([])
  const imgRefs = React.useRef<(HTMLImageElement | null)[]>([])
  const dimRefs = React.useRef<(HTMLDivElement | null)[]>([])
  const seamRefs = React.useRef<(HTMLDivElement | null)[]>([])
  const copyRefs = React.useRef<(HTMLDivElement | null)[]>([])
  const line1Refs = React.useRef<(HTMLSpanElement | null)[]>([])
  const line2Refs = React.useRef<(HTMLSpanElement | null)[]>([])
  const metaRefs = React.useRef<(HTMLDivElement | null)[]>([])
  const progressBarRef = React.useRef<HTMLDivElement | null>(null)
  const counterRef = React.useRef<HTMLSpanElement | null>(null)

  const activeIdxRef = React.useRef(0)
  const jumpTweenRef = React.useRef<gsap.core.Tween | null>(null)
  const isJumpingRef = React.useRef(false)
  const cachedVpHRef = React.useRef(900)

  const [activeIndex, setActiveIndex] = React.useState(0)
  const [failedImages, setFailedImages] = React.useState<Record<string, boolean>>({})
  const [isDesktopMotion, setIsDesktopMotion] = React.useState(false)

  React.useEffect(() => {
    const mqDesktop = window.matchMedia("(min-width: 768px)")
    const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)")
    const update = () => setIsDesktopMotion(mqDesktop.matches && !mqReduced.matches)
    update()
    mqDesktop.addEventListener("change", update)
    mqReduced.addEventListener("change", update)
    return () => {
      mqDesktop.removeEventListener("change", update)
      mqReduced.removeEventListener("change", update)
    }
  }, [])

  React.useEffect(() => {
    if (!isDesktopMotion) return
    const track = trackRef.current
    const viewport = viewportRef.current
    if (!track || !viewport) return

    const count = RITUAL_CHAPTERS.length
    const segments = count - 1

    const measure = () => {
      cachedVpHRef.current = viewport.clientHeight || window.innerHeight || 900
    }

    const applyProgress = (rawP: number) => {
      const p = clamp(rawP, 0, 1)
      const vpH = cachedVpHRef.current

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`
      }

      // Compute normalized curtain progress [0..1] for chapters 1..3
      const curtains = [1, 0, 0, 0]
      for (let i = 1; i < count; i++) {
        const u = clamp((p - (i - 1) / segments) * segments, 0, 1)
        curtains[i] = smoothstep(0.14, 0.86, u)
      }

      let dominant = 0
      for (let i = 1; i < count; i++) {
        if (curtains[i] >= 0.52) dominant = i
      }

      for (let i = 0; i < count; i++) {
        const enter = curtains[i]
        const nextEnter = i < count - 1 ? curtains[i + 1] : 0

        // Outer curtain clip-path (Chapter 00 remains full-bleed base layer)
        const curtainEl = curtainRefs.current[i]
        if (curtainEl) {
          if (i === 0) {
            curtainEl.style.clipPath = "inset(0% 0% 0% 0%)"
          } else {
            const topInset = ((1 - enter) * 100).toFixed(3)
            curtainEl.style.clipPath = `inset(${topInset}% 0% 0% 0%)`
            curtainEl.style.visibility = enter > 0.001 ? "visible" : "hidden"
          }
        }

        // Inner photograph scale settle + subtle outgoing retreat
        const imgEl = imgRefs.current[i]
        if (imgEl) {
          const introScale = i === 0 ? 1.04 - smoothstep(0, 0.25, p) * 0.03 : 1.09 - enter * 0.08
          const retreatScale = nextEnter * 0.045
          const scale = Math.max(0.95, introScale - retreatScale)
          const introShiftPct = i === 0 ? 0 : (1 - enter) * 3.8
          const retreatShiftPct = -nextEnter * 3.2
          imgEl.style.transform = `translate3d(0, ${(introShiftPct + retreatShiftPct).toFixed(2)}%, 0) scale(${scale.toFixed(4)})`
        }

        // Outgoing shadow depth dim as next curtain rises over this layer
        const dimEl = dimRefs.current[i]
        if (dimEl) {
          dimEl.style.opacity = (nextEnter * 0.62).toFixed(4)
        }

        // Razor-thin warm brass leading edge riding the rising curtain seam
        const seamEl = seamRefs.current[i]
        if (seamEl && i > 0) {
          const seamOp = enter > 0.008 && enter < 0.992 ? Math.sin(enter * Math.PI) : 0
          seamEl.style.opacity = seamOp.toFixed(4)
          seamEl.style.transform = `translate3d(0, ${((1 - enter) * vpH).toFixed(1)}px, 0)`
        }

        // Synchronized masked typography reveal (zero double-text collision)
        const copyEl = copyRefs.current[i]
        const l1 = line1Refs.current[i]
        const l2 = line2Refs.current[i]
        const meta = metaRefs.current[i]

        const inT = i === 0 ? 1 : smoothstep(0.46, 0.9, enter)
        const outT = i === count - 1 ? 0 : smoothstep(0.0, 0.34, nextEnter)
        const vis = clamp(inT * (1 - outT), 0, 1)

        if (copyEl) {
          copyEl.style.opacity = vis > 0.005 ? "1" : "0"
          copyEl.style.visibility = vis > 0.005 ? "visible" : "hidden"
        }

        const riseL1 = (1 - inT) * 108 - outT * 108
        const riseL2 = (1 - smoothstep(0.54, 0.96, enter)) * 108 - outT * 108
        if (l1) {
          l1.style.transform = `translate3d(0, ${riseL1.toFixed(1)}%, 0)`
        }
        if (l2) {
          l2.style.transform = `translate3d(0, ${(i === 0 ? -outT * 108 : riseL2).toFixed(1)}%, 0)`
        }
        if (meta) {
          const metaIn = i === 0 ? 1 : smoothstep(0.62, 0.98, enter)
          const metaVis = clamp(metaIn * (1 - outT), 0, 1)
          const metaY = (1 - metaIn) * 18 - outT * 14
          meta.style.opacity = metaVis.toFixed(3)
          meta.style.transform = `translate3d(0, ${metaY.toFixed(1)}px, 0)`
        }
      }

      if (activeIdxRef.current !== dominant) {
        activeIdxRef.current = dominant
        setActiveIndex(dominant)
        if (counterRef.current) {
          counterRef.current.textContent = RITUAL_CHAPTERS[dominant].number
        }
      }
    }

    const cancelJump = (e?: Event) => {
      if (e?.target instanceof Element && e.target.closest("[data-ritual-jump]")) {
        return
      }
      if (jumpTweenRef.current) {
        jumpTweenRef.current.kill()
        jumpTweenRef.current = null
      }
      isJumpingRef.current = false
    }

    measure()
    const ctx = gsap.context(() => {
      const st = ScrollTrigger.create({
        trigger: track,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.45,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          if (!isJumpingRef.current) applyProgress(self.progress)
        },
        onRefresh: (self) => {
          measure()
          applyProgress(self.progress)
        },
      })
      applyProgress(st.progress)
    }, track)

    const onResize = () => {
      measure()
      ScrollTrigger.refresh()
    }

    window.addEventListener("resize", onResize, { passive: true })
    window.addEventListener("wheel", cancelJump, { passive: true })
    window.addEventListener("touchstart", cancelJump, { passive: true })
    window.addEventListener("pointerdown", cancelJump, { passive: true })

    return () => {
      cancelJump()
      window.removeEventListener("resize", onResize)
      window.removeEventListener("wheel", cancelJump)
      window.removeEventListener("touchstart", cancelJump)
      window.removeEventListener("pointerdown", cancelJump)
      ctx.revert()
    }
  }, [isDesktopMotion])

  const jumpToChapter = React.useCallback((index: number) => {
    const track = trackRef.current
    const stop = CHAPTER_STOPS[index]
    if (!track || stop === undefined) return

    const rect = track.getBoundingClientRect()
    const trackTop = window.scrollY + rect.top
    const scrollable = Math.max(1, track.offsetHeight - window.innerHeight)
    const targetY = trackTop + scrollable * stop

    if (jumpTweenRef.current) {
      jumpTweenRef.current.kill()
      jumpTweenRef.current = null
    }

    const startY = window.scrollY
    const dist = Math.abs(targetY - startY) / scrollable
    const duration = Math.min(1.05, Math.max(0.45, 0.36 + dist * 0.7))

    isJumpingRef.current = true
    const proxy = { y: startY }
    jumpTweenRef.current = gsap.to(proxy, {
      y: targetY,
      duration,
      ease: "power3.inOut",
      onUpdate: () => {
        window.scrollTo(0, proxy.y)
      },
      onComplete: () => {
        window.scrollTo(0, targetY)
        jumpTweenRef.current = null
        isJumpingRef.current = false
        ScrollTrigger.update()
      },
    })
  }, [])

  return (
    <section
      id="evening-ritual"
      aria-labelledby="evening-ritual-heading"
      className="relative z-10 w-full bg-[#171110] text-[#f5efe6] overflow-x-clip"
    >
      {/* DESKTOP: Full-Bleed Pinned Scroll-Scrubbed Clip-Path Curtain Stage */}
      <div
        ref={trackRef}
        className={isDesktopMotion ? "relative w-full h-[420svh]" : "hidden"}
      >
        <div
          ref={viewportRef}
          className="sticky top-0 w-full h-[100svh] overflow-hidden bg-[#171110]"
        >
          <h2 id="evening-ritual-heading" className="sr-only">
            The Evening Ritual
          </h2>

          {/* Stacked Full-Bleed Curtain Photographs */}
          {RITUAL_CHAPTERS.map((chapter, idx) => {
            const isFailed = Boolean(failedImages[chapter.id])
            return (
              <div
                key={chapter.id}
                ref={(el) => {
                  curtainRefs.current[idx] = el
                }}
                className="absolute inset-0 overflow-hidden will-change-[clip-path]"
                style={{
                  zIndex: idx + 1,
                  clipPath: idx === 0 ? "inset(0% 0% 0% 0%)" : "inset(100% 0% 0% 0%)",
                }}
              >
                {isFailed ? (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-[#171110] text-[#f5efe6] px-8 text-center">
                    <Flame className="w-9 h-9 text-[#d4a36a] mb-3" />
                    <p className="font-display text-4xl font-black uppercase tracking-[0.04em]">
                      {chapter.titleLine1} {chapter.titleLine2}
                    </p>
                  </div>
                ) : (
                  <img
                    ref={(el) => {
                      imgRefs.current[idx] = el
                    }}
                    src={chapter.image}
                    alt={chapter.alt}
                    draggable={false}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [chapter.id]: true }))
                    }
                    className="w-full h-full object-cover select-none will-change-transform"
                    style={{
                      transform:
                        idx === 0
                          ? "translate3d(0, 0%, 0) scale(1.04)"
                          : "translate3d(0, 3.8%, 0) scale(1.09)",
                    }}
                  />
                )}

                {/* Measured espresso editorial scrim for WCAG AA legibility over flame and wine highlights */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(18,13,12,0.58) 0%, rgba(18,13,12,0.12) 42%, rgba(18,13,12,0.74) 84%, rgba(23,17,16,0.92) 100%)",
                  }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(90deg, rgba(18,13,12,0.82) 0%, rgba(18,13,12,0.34) 44%, rgba(18,13,12,0.06) 76%, rgba(18,13,12,0.22) 100%)",
                  }}
                />

                {/* Outgoing retreat shadow scrim */}
                <div
                  ref={(el) => {
                    dimRefs.current[idx] = el
                  }}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[#120d0c] will-change-[opacity]"
                  style={{ opacity: 0 }}
                />
              </div>
            )
          })}

          {/* Warm Brass Leading Seam Hairlines synchronized with each rising curtain */}
          {RITUAL_CHAPTERS.map((chapter, idx) =>
            idx === 0 ? null : (
              <div
                key={"edge-" + chapter.id}
                ref={(el) => {
                  seamRefs.current[idx] = el
                }}
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 right-0 h-[2px] z-[12] will-change-[transform,opacity]"
                style={{
                  opacity: 0,
                  background:
                    "linear-gradient(90deg, rgba(212,163,106,0) 0%, rgba(232,184,125,0.95) 28%, rgba(212,163,106,0.95) 72%, rgba(212,163,106,0) 100%)",
                }}
              />
            )
          )}

          {/* Quiet Top Editorial Header & Live Tabular Counter */}
          <div className="relative z-20 w-full max-w-[1440px] mx-auto px-8 lg:px-14 xl:px-20 pt-9 lg:pt-11 flex items-center justify-between gap-6 pointer-events-none">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="w-7 h-[1px] bg-[#d4a36a]" />
              <p className="font-sans text-[12px] font-semibold tracking-[0.16em] uppercase text-[#e8b87d]">
                The Evening Ritual · Naples &amp; Milan
              </p>
            </div>
            <p className="font-display text-[26px] lg:text-[32px] font-black leading-none tabular-nums">
              <span ref={counterRef} className="text-[#e8b87d]">
                {RITUAL_CHAPTERS[activeIndex].number}
              </span>
              <span className="text-[#f5efe6]/28 mx-1.5 font-light">/</span>
              <span className="text-[#f5efe6]/52 text-[19px]">04</span>
            </p>
          </div>

          {/* Bottom-Third Masked Editorial Copy Stack + Progress & Chapter Index */}
          <div className="absolute inset-x-0 bottom-0 z-20 w-full max-w-[1440px] mx-auto px-8 lg:px-14 xl:px-20 pb-9 lg:pb-12">
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] items-end gap-8">
              {/* Masked Copy Stack */}
              <div className="grid items-end">
                {RITUAL_CHAPTERS.map((chapter, idx) => (
                  <div
                    key={"copy-" + chapter.id}
                    ref={(el) => {
                      copyRefs.current[idx] = el
                    }}
                    className="col-start-1 row-start-1 pointer-events-none"
                    style={{
                      opacity: idx === 0 ? 1 : 0,
                      visibility: idx === 0 ? "visible" : "hidden",
                    }}
                  >
                    <div
                      ref={(el) => {
                        metaRefs.current[idx] = el
                      }}
                      className="flex items-center gap-2.5 mb-3 font-sans text-[12.5px] font-medium tracking-[0.14em] uppercase text-[#e8b87d] tabular-nums will-change-[transform,opacity]"
                    >
                      <span>{chapter.number}</span>
                      <span aria-hidden="true" className="text-[#f5efe6]/35">
                        ·
                      </span>
                      <span>{chapter.time}</span>
                      <span aria-hidden="true" className="text-[#f5efe6]/35">
                        ·
                      </span>
                      <span className="text-[#d7cab8] normal-case tracking-[0.02em] font-normal">
                        {chapter.detail}
                      </span>
                    </div>

                    <div className="font-display text-[clamp(3.2rem,6.4vw,5.8rem)] font-black uppercase leading-[0.84] tracking-[-0.025em] text-[#f5efe6] text-balance">
                      <span className="block overflow-hidden pb-1">
                        <span
                          ref={(el) => {
                            line1Refs.current[idx] = el
                          }}
                          className="block will-change-transform"
                        >
                          {chapter.titleLine1}
                        </span>
                      </span>
                      <span className="block overflow-hidden pb-1">
                        <span
                          ref={(el) => {
                            line2Refs.current[idx] = el
                          }}
                          className="block will-change-transform text-[#f5efe6]"
                        >
                          {chapter.titleLine2}
                        </span>
                      </span>
                    </div>

                    <p className="mt-4 font-sans text-[15px] lg:text-[16px] leading-[1.62] text-[#e6dbd0]/90 max-w-[44ch]">
                      {chapter.caption}
                    </p>
                  </div>
                ))}
              </div>

              {/* Right Quiet Chapter Jump Controls */}
              <nav
                aria-label="Evening ritual chapters"
                className="flex items-center lg:justify-end gap-5 lg:gap-7 pb-1"
              >
                {RITUAL_CHAPTERS.map((chapter, idx) => {
                  const isActive = activeIndex === idx
                  return (
                    <button
                      key={"jump-" + chapter.id}
                      type="button"
                      data-ritual-jump="true"
                      onClick={() => jumpToChapter(idx)}
                      aria-current={isActive ? "step" : undefined}
                      className={
                        "min-h-[40px] inline-flex items-baseline gap-1.5 font-sans text-[12.5px] whitespace-nowrap shrink-0 cursor-pointer border-b pb-1 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-[#e8b87d] focus-visible:outline-offset-4 " +
                        (isActive
                          ? "border-[#d4a36a] text-[#e8b87d] font-semibold"
                          : "border-transparent text-[#f5efe6]/56 hover:text-[#f5efe6] font-normal")
                      }
                    >
                      <span className="tabular-nums">{chapter.number}</span>
                      <span className="hidden xl:inline">{chapter.shortLabel}</span>
                    </button>
                  )
                })}
              </nav>
            </div>

            {/* Bottom Hairline Brass Progress Track */}
            <div
              className="mt-6 relative w-full h-[1.5px] bg-[#f5efe6]/16 overflow-hidden rounded-full"
              aria-hidden="true"
            >
              <div
                ref={progressBarRef}
                className="h-full w-full bg-[#d4a36a] origin-left will-change-transform"
                style={{ transform: "scaleX(0)" }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE / TABLET & REDUCED MOTION: Dignified Stacked Full-Bleed Story Chapters */}
      <div className={isDesktopMotion ? "hidden" : "relative z-10 w-full"}>
        {RITUAL_CHAPTERS.map((chapter, idx) => {
          const isFailed = Boolean(failedImages[chapter.id])
          return (
            <article
              key={"m-" + chapter.id}
              className="relative w-full min-h-[76svh] flex flex-col justify-between overflow-hidden bg-[#171110]"
            >
              {isFailed ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#171110] text-[#f5efe6] px-6 text-center">
                  <Flame className="w-8 h-8 text-[#d4a36a] mb-2" />
                  <span className="font-display text-3xl font-bold uppercase">
                    {chapter.titleLine1} {chapter.titleLine2}
                  </span>
                </div>
              ) : (
                <img
                  src={chapter.image}
                  alt={chapter.alt}
                  draggable={false}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setFailedImages((prev) => ({ ...prev, [chapter.id]: true }))
                  }
                  className="absolute inset-0 w-full h-full object-cover"
                />
              )}

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(18,13,12,0.58) 0%, rgba(18,13,12,0.18) 38%, rgba(18,13,12,0.88) 100%)",
                }}
              />

              <div className="relative z-10 px-6 sm:px-10 pt-8 flex items-center justify-between gap-4">
                {idx === 0 ? (
                  <p className="font-sans text-[11.5px] font-semibold tracking-[0.16em] uppercase text-[#e8b87d]">
                    The Evening Ritual
                  </p>
                ) : (
                  <span />
                )}
                <p className="font-display text-2xl font-black tabular-nums text-[#e8b87d]">
                  {chapter.number}
                  <span className="text-[#f5efe6]/30 mx-1 font-light">/</span>
                  <span className="text-[#f5efe6]/52 text-base">04</span>
                </p>
              </div>

              <div className="relative z-10 px-6 sm:px-10 pb-12 pt-24">
                <p className="font-sans text-[12px] font-medium tracking-[0.14em] uppercase text-[#e8b87d] tabular-nums mb-2">
                  {chapter.time}
                  <span aria-hidden="true" className="mx-2 text-[#f5efe6]/35">
                    ·
                  </span>
                  <span className="normal-case tracking-[0.02em] font-normal text-[#d7cab8]">
                    {chapter.detail}
                  </span>
                </p>
                <h3 className="font-display text-[clamp(2.6rem,11vw,4.4rem)] font-black uppercase leading-[0.86] tracking-[-0.025em] text-[#f5efe6] text-balance">
                  {chapter.titleLine1} {chapter.titleLine2}
                </h3>
                <p className="mt-3 font-sans text-[15px] leading-[1.6] text-[#e6dbd0]/90 max-w-[40ch]">
                  {chapter.caption}
                </p>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
