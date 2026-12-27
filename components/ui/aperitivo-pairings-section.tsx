"use client"

import * as React from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { Flame } from "lucide-react"

gsap.registerPlugin(ScrollTrigger)

type PairingItem = {
  id: string
  number: string
  category: string
  shortLabel: string
  titleLine1: string
  titleLine2: string
  description: string
  pizzaMatch: string
  servingNote: string
  image: string
  alt: string
}

const PAIRINGS: PairingItem[] = [
  {
    id: "negroni-sbagliato",
    number: "01",
    category: "Aperitivo",
    shortLabel: "Negroni",
    titleLine1: "Negroni",
    titleLine2: "Sbagliato.",
    description:
      "Bitter red aperitivo softened by dry sparkling prosecco and a bright oil-expressed orange twist—built to wake the palate before the first pie lands.",
    pizzaMatch: "Pairs best with Classic Margherita",
    servingNote: "Chilled · Bitter Orange & Prosecco",
    image: "/src/assets/images/pairing_negroni_sbagliato_1798195626240.jpg",
    alt: "Crystal glass of sparkling ruby Negroni Sbagliato with fresh orange twist and brass bar spoon on dark green marble",
  },
  {
    id: "campanian-reds",
    number: "02",
    category: "Cellar",
    shortLabel: "Wine",
    titleLine1: "Campanian",
    titleLine2: "Natural Reds.",
    description:
      "Unfiltered volcanic reds from small southern hillsides—wild cherry, smoky mineral lift, and brisk acidity that cut cleanly through blistered crust and melted mozzarella.",
    pizzaMatch: "Pairs best with Spicy Diavola",
    servingNote: "Cellar Temp · Low-Intervention Pour",
    image: "/src/assets/images/pairing_campanian_wine_1798195626783.jpg",
    alt: "Unlabeled natural Italian red wine bottle and crystal glass of deep garnet wine on aged walnut against dark olive plaster",
  },
  {
    id: "espresso-tiramisu",
    number: "03",
    category: "Dolci",
    shortLabel: "Tiramisu",
    titleLine1: "Espresso",
    titleLine2: "Tiramisu.",
    description:
      "Ladyfingers soaked in hot dark roast, folded between airy mascarpone cream and bitter cocoa—set cold each morning and cut to order at the table.",
    pizzaMatch: "Served with a short ristretto pull",
    servingNote: "Made Daily · Dark Cocoa & Mascarpone",
    image: "/src/assets/images/pairing_espresso_tiramisu_1798195628012.jpg",
    alt: "Square slice of classic Italian tiramisu dusted with dark cocoa on cream stoneware beside brass spoon and espresso glass",
  },
  {
    id: "limoncello-spritz",
    number: "04",
    category: "Digestivo",
    shortLabel: "Spritz",
    titleLine1: "Amalfi",
    titleLine2: "Limoncello.",
    description:
      "Sun-ripened coastal lemon peel steeped slow and lifted with sparkling soda and fresh basil—a crisp, aromatic finish that lingers long after the last slice.",
    pizzaMatch: "Pairs best with Basil Pesto & Truffle",
    servingNote: "Over Ice · Lemon Zest & Garden Basil",
    image: "/src/assets/images/pairing_limoncello_spritz_1798195626956.jpg",
    alt: "Tall stemmed glass of pale-gold Amalfi limoncello spritz garnished with lemon peel and fresh basil on dark green marble",
  },
]

const REVERSED_PAIRINGS = [...PAIRINGS].reverse()
const PAIRING_STOPS = [0, 1 / 3, 2 / 3, 1]

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v
}

export default function AperitivoPairingsSection() {
  const trackRef = React.useRef<HTMLDivElement | null>(null)
  const viewportRef = React.useRef<HTMLDivElement | null>(null)
  const leftTrackRef = React.useRef<HTMLDivElement | null>(null)
  const rightTrackRef = React.useRef<HTMLDivElement | null>(null)
  const imgRefs = React.useRef<(HTMLImageElement | null)[]>([])
  const progressBarRef = React.useRef<HTMLDivElement | null>(null)
  const counterRef = React.useRef<HTMLSpanElement | null>(null)

  const cachedVpHRef = React.useRef(900)
  const activeIdxRef = React.useRef(0)
  const jumpTweenRef = React.useRef<gsap.core.Tween | null>(null)
  const isJumpingRef = React.useRef(false)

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
    const leftCol = leftTrackRef.current
    const rightCol = rightTrackRef.current
    if (!track || !viewport || !leftCol || !rightCol) return

    const maxIdx = PAIRINGS.length - 1

    const measure = () => {
      cachedVpHRef.current = viewport.clientHeight || window.innerHeight || 900
    }

    const applyProgress = (rawP: number) => {
      const p = clamp(rawP, 0, 1)
      const vpH = cachedVpHRef.current
      const maxShift = vpH * maxIdx

      // Opposing-elevator split-screen motion: left glides UP, reversed right glides DOWN
      const leftY = -p * maxShift
      const rightY = -(1 - p) * maxShift

      leftCol.style.transform = `translate3d(0, ${leftY.toFixed(2)}px, 0)`
      rightCol.style.transform = `translate3d(0, ${rightY.toFixed(2)}px, 0)`

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`
      }

      // Subtle inner vertical counter-parallax inside each clipped pairing frame
      const floatIdx = p * maxIdx
      for (let i = 0; i < PAIRINGS.length; i++) {
        const img = imgRefs.current[i]
        if (!img) continue
        const delta = clamp(i - floatIdx, -1.6, 1.6)
        const driftPct = delta * -5.2
        const scale = 1.11 + Math.min(0.04, Math.abs(delta) * 0.025)
        img.style.transform = `translate3d(0, ${driftPct.toFixed(2)}%, 0) scale(${scale.toFixed(4)})`
      }

      const closest = clamp(Math.round(floatIdx), 0, maxIdx)
      if (activeIdxRef.current !== closest) {
        activeIdxRef.current = closest
        setActiveIndex(closest)
        if (counterRef.current) {
          counterRef.current.textContent = PAIRINGS[closest].number
        }
      }
    }

    const cancelJump = (e?: Event) => {
      if (e?.target instanceof Element && e.target.closest("[data-pairing-jump]")) {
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
        scrub: 0.42,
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

  const jumpToPairing = React.useCallback((index: number) => {
    const track = trackRef.current
    const stop = PAIRING_STOPS[index]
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
    const duration = Math.min(1.0, Math.max(0.45, 0.34 + dist * 0.65))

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
      id="aperitivo-pairings"
      aria-labelledby="aperitivo-pairings-heading"
      className="relative z-10 w-full bg-[#0f2419] text-[#f4eee4] overflow-x-clip"
    >
      {/* DESKTOP: Pinned Opposing Split-Screen Parallax Stage */}
      <div
        ref={trackRef}
        className={isDesktopMotion ? "relative w-full h-[340svh]" : "hidden"}
      >
        <div
          ref={viewportRef}
          className="sticky top-0 w-full h-[100svh] grid grid-cols-2 overflow-hidden bg-[#0f2419]"
        >
          <h2 id="aperitivo-pairings-heading" className="sr-only">
            Aperitivo &amp; After Pairings
          </h2>

          {/* Subtle center vertical warm-brass seam */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[1px] z-20"
            style={{
              background:
                "linear-gradient(180deg, rgba(212,163,106,0) 0%, rgba(212,163,106,0.38) 18%, rgba(212,163,106,0.38) 82%, rgba(212,163,106,0) 100%)",
            }}
          />

          {/* LEFT HALF: Upward-Scrolling Full-Bleed Photography Column [01 -> 04] */}
          <div className="relative w-full h-[100svh] overflow-hidden bg-[#0a1a12]">
            <div ref={leftTrackRef} className="w-full will-change-transform">
              {PAIRINGS.map((item, idx) => {
                const isFailed = Boolean(failedImages[item.id])
                return (
                  <div
                    key={"photo-" + item.id}
                    className="relative w-full h-[100svh] overflow-hidden bg-[#0a1a12]"
                  >
                    {isFailed ? (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-[#0f2419] text-[#f4eee4] px-8 text-center">
                        <Flame className="w-9 h-9 text-[#d4a36a] mb-3" />
                        <p className="font-display text-4xl font-black uppercase tracking-[0.04em]">
                          {item.titleLine1} {item.titleLine2}
                        </p>
                      </div>
                    ) : (
                      <img
                        ref={(el) => {
                          imgRefs.current[idx] = el
                        }}
                        src={item.image}
                        alt={item.alt}
                        draggable={false}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className="w-full h-full object-cover select-none will-change-transform"
                        style={{
                          transform: "translate3d(0, 0%, 0) scale(1.11)",
                        }}
                      />
                    )}
                    {/* Subtle measured vignette keeping brass and glass highlights grounded */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          "linear-gradient(180deg, rgba(10,26,18,0.28) 0%, rgba(10,26,18,0) 24%, rgba(10,26,18,0) 76%, rgba(10,26,18,0.42) 100%)",
                      }}
                    />
                  </div>
                )
              })}
            </div>
          </div>

          {/* RIGHT HALF: Downward-Scrolling Reversed Editorial Column [04 -> 01] */}
          <div className="relative w-full h-[100svh] overflow-hidden bg-[#0f2419]">
            {/* Ambient dark olive-to-hearth radial warmth */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(80% 70% at 72% 48%, rgba(28,64,43,0.48) 0%, rgba(15,36,25,0) 70%), linear-gradient(180deg, #0d1f16 0%, #0f2419 50%, #0a1a12 100%)",
              }}
            />

            {/* Pinned Quiet Top Bar inside Right Half */}
            <div className="absolute top-0 inset-x-0 z-20 px-10 lg:px-14 xl:px-20 pt-9 lg:pt-11 flex items-center justify-between gap-4 pointer-events-none">
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="w-7 h-[1px] bg-[#d4a36a]" />
                <p className="font-sans text-[12px] font-semibold tracking-[0.16em] uppercase text-[#e8b87d]">
                  Aperitivo &amp; After · Bar &amp; Pastry
                </p>
              </div>
              <p className="font-display text-[26px] lg:text-[32px] font-black leading-none tabular-nums">
                <span ref={counterRef} className="text-[#e8b87d]">
                  {PAIRINGS[activeIndex].number}
                </span>
                <span className="text-[#f4eee4]/28 mx-1.5 font-light">/</span>
                <span className="text-[#f4eee4]/50 text-[19px]">04</span>
              </p>
            </div>

            {/* Opposing Vertical Story Track (initialized to -3 * vpH) */}
            <div
              ref={rightTrackRef}
              className="relative z-10 w-full will-change-transform"
              style={{ transform: "translate3d(0, -75%, 0)" }}
            >
              {REVERSED_PAIRINGS.map((item) => (
                <article
                  key={"story-" + item.id}
                  className="w-full h-[100svh] flex flex-col justify-center px-10 lg:px-14 xl:px-20"
                >
                  <div className="max-w-[460px]">
                    <p className="font-sans text-[12.5px] font-medium tracking-[0.14em] uppercase text-[#e8b87d] tabular-nums mb-4">
                      <span>{item.number}</span>
                      <span aria-hidden="true" className="mx-2 text-[#f4eee4]/30">
                        ·
                      </span>
                      <span>{item.category}</span>
                    </p>

                    <h3 className="font-display text-[clamp(3.1rem,5.4vw,5.2rem)] font-black uppercase leading-[0.84] tracking-[-0.025em] text-[#f4eee4] text-balance">
                      <span className="block">{item.titleLine1}</span>
                      <span className="block">{item.titleLine2}</span>
                    </h3>

                    <p className="mt-6 font-sans text-[15.5px] lg:text-[16px] leading-[1.68] text-[#ced6cc] max-w-[40ch]">
                      {item.description}
                    </p>

                    <div className="mt-8 pt-5 border-t border-[#d4a36a]/24 flex flex-col gap-1.5">
                      <p className="font-sans text-[13.5px] font-semibold text-[#f4eee4]">
                        {item.pizzaMatch}
                      </p>
                      <p className="font-sans text-[12.5px] text-[#e8b87d]/85">
                        {item.servingNote}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* Pinned Bottom Progress Track & Clickable 01–04 Index */}
            <div className="absolute bottom-0 inset-x-0 z-20 px-10 lg:px-14 xl:px-20 pb-9 lg:pb-11">
              <nav
                aria-label="Aperitivo and dessert pairing index"
                className="flex items-center justify-between gap-4 mb-4"
              >
                {PAIRINGS.map((item, idx) => {
                  const isActive = activeIndex === idx
                  return (
                    <button
                      key={"jump-" + item.id}
                      type="button"
                      data-pairing-jump="true"
                      onClick={() => jumpToPairing(idx)}
                      aria-current={isActive ? "step" : undefined}
                      className={
                        "min-h-[38px] inline-flex items-baseline gap-1.5 font-sans text-[12.5px] whitespace-nowrap shrink-0 cursor-pointer border-b pb-1 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-[#e8b87d] focus-visible:outline-offset-4 " +
                        (isActive
                          ? "border-[#d4a36a] text-[#e8b87d] font-semibold"
                          : "border-transparent text-[#ced6cc]/62 hover:text-[#f4eee4] font-normal")
                      }
                    >
                      <span className="tabular-nums">{item.number}</span>
                      <span className="hidden xl:inline">{item.shortLabel}</span>
                    </button>
                  )
                })}
              </nav>

              <div
                className="relative w-full h-[1.5px] bg-[#f4eee4]/16 overflow-hidden rounded-full"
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
      </div>

      {/* MOBILE / TABLET & REDUCED MOTION: Clean Vertically Stacked Pairings */}
      <div className={isDesktopMotion ? "hidden" : "relative z-10 w-full py-16 sm:py-20"}>
        <div className="px-6 sm:px-10 mb-10">
          <div className="flex items-center gap-3 mb-2">
            <span aria-hidden="true" className="w-7 h-[1px] bg-[#d4a36a]" />
            <p className="font-sans text-[12px] font-semibold tracking-[0.16em] uppercase text-[#e8b87d]">
              Aperitivo &amp; After · Bar &amp; Pastry
            </p>
          </div>
          <h2 className="font-display text-[clamp(2.5rem,9vw,4rem)] font-black uppercase leading-[0.86] tracking-[-0.025em] text-[#f4eee4] text-balance">
            Before The Fire, And After.
          </h2>
        </div>

        <div className="flex flex-col divide-y divide-[#d4a36a]/18">
          {PAIRINGS.map((item) => {
            const isFailed = Boolean(failedImages[item.id])
            return (
              <article key={"m-" + item.id} className="px-6 sm:px-10 py-10">
                <div className="relative w-full aspect-[3/4] max-w-[440px] mx-auto overflow-hidden rounded-[2px] bg-[#0a1a12] shadow-[0_22px_50px_-18px_rgba(0,0,0,0.58)]">
                  {isFailed ? (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-[#0f2419] text-[#f4eee4] px-6 text-center">
                      <Flame className="w-8 h-8 text-[#d4a36a] mb-2" />
                      <span className="font-display text-2xl font-bold uppercase">
                        {item.titleLine1} {item.titleLine2}
                      </span>
                    </div>
                  ) : (
                    <img
                      src={item.image}
                      alt={item.alt}
                      draggable={false}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                      }
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>

                <div className="mt-6 max-w-[440px] mx-auto">
                  <p className="font-sans text-[12px] font-medium tracking-[0.14em] uppercase text-[#e8b87d] tabular-nums mb-2">
                    {item.number}
                    <span aria-hidden="true" className="mx-2 text-[#f4eee4]/30">
                      ·
                    </span>
                    {item.category}
                  </p>
                  <h3 className="font-display text-[clamp(2.2rem,9vw,3.4rem)] font-black uppercase leading-[0.86] tracking-[-0.02em] text-[#f4eee4]">
                    {item.titleLine1} {item.titleLine2}
                  </h3>
                  <p className="mt-3 font-sans text-[15px] leading-[1.64] text-[#ced6cc]">
                    {item.description}
                  </p>
                  <div className="mt-5 pt-4 border-t border-[#d4a36a]/22 flex flex-col gap-1">
                    <p className="font-sans text-[13.5px] font-semibold text-[#f4eee4]">
                      {item.pizzaMatch}
                    </p>
                    <p className="font-sans text-[12px] text-[#e8b87d]/85">
                      {item.servingNote}
                    </p>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
