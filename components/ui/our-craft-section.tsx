"use client"

import * as React from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { ArrowUp, ChevronDown, ChevronUp, Flame } from "lucide-react"
import Pizza3DScene, { type PizzaViewPreset } from "./pizza-3d-scene"

gsap.registerPlugin(ScrollTrigger)

export type CraftChapter = {
  id: string
  number: string
  label: string
  title: string
  description: string
  spec: string
  image: string
  alt: string
  preset: Exclude<PizzaViewPreset, "scroll">
}

const CRAFT_CHAPTERS: CraftChapter[] = [
  {
    id: "dough",
    number: "01",
    label: "Fermentation",
    title: "72-Hour Dough",
    description:
      "Finely milled Caputo Tipo 00 flour hydrated with cool spring water and sea salt, rested slowly until airy bubbles form through every hand-stretched cornicione.",
    spec: "72h Cold Rest · 68% Hydration",
    image: "/src/assets/images/craft_dough_ferment_1797875561993.jpg",
    alt: "Artisan Neapolitan pizza dough balls slow-fermenting in a flour-dusted wooden proofing box",
    preset: "dough",
  },
  {
    id: "sauce",
    number: "02",
    label: "Volcanic Soil",
    title: "San Marzano Sauce",
    description:
      "Sun-ripened DOP plum tomatoes grown beside Mount Vesuvius, hand-crushed raw with torn sweet basil, flaky sea salt, and first-press Sicilian olive oil.",
    spec: "DOP Tomatoes · Crushed Raw",
    image: "/src/assets/images/craft_san_marzano_1797875562761.jpg",
    alt: "Hand-crushed San Marzano DOP tomatoes drizzled with olive oil and topped with fresh basil leaves",
    preset: "sauce",
  },
  {
    id: "fire",
    number: "03",
    label: "Brick Dome",
    title: "485°C Wood Fire",
    description:
      "Aged oak embers curl across our hand-laid brick dome, searing each layered pie directly on glowing stone for ninety seconds to lock in leopard-spotted char.",
    spec: "485°C Hearth · 90s Bake",
    image: "/src/assets/images/craft_wood_oven_1797875562225.jpg",
    alt: "Blistered Neapolitan Margherita pizza lifted on a steel peel inside a roaring wood-fired brick oven",
    preset: "exploded",
  },
]

const PRESET_CONTROLS: { id: Exclude<PizzaViewPreset, "scroll">; label: string }[] = [
  { id: "assembled", label: "Assembled" },
  { id: "dough", label: "Dough" },
  { id: "sauce", label: "Sauce" },
  { id: "exploded", label: "Exploded" },
]

export type OurCraftSectionProps = {
  brand?: string
  totalItems?: number
  onOrder: () => void
  onBackToTop: () => void
}

export default function OurCraftSection({
  brand = "NAPOLI FUOCO",
  totalItems = 0,
  onOrder,
  onBackToTop,
}: OurCraftSectionProps) {
  const sectionRef = React.useRef<HTMLElement | null>(null)
  const headingRef = React.useRef<HTMLDivElement | null>(null)
  const chapterRefs = React.useRef<(HTMLElement | null)[]>([])
  const imgRefs = React.useRef<(HTMLImageElement | null)[]>([])
  const statsRef = React.useRef<HTMLDivElement | null>(null)

  const scrollProgressRef = React.useRef(0)
  const manualOverrideRef = React.useRef<{ active: boolean; scrollY: number; at: number }>({
    active: false,
    scrollY: 0,
    at: 0,
  })

  const [activeChapter, setActiveChapter] = React.useState(0)
  const [viewPreset, setViewPreset] = React.useState<PizzaViewPreset>("scroll")
  const [controlsOpen, setControlsOpen] = React.useState(true)

  const selectPreset = React.useCallback((next: Exclude<PizzaViewPreset, "scroll">) => {
    manualOverrideRef.current = {
      active: true,
      scrollY: window.scrollY,
      at: performance.now(),
    }
    setViewPreset(next)
  }, [])

  React.useEffect(() => {
    const root = sectionRef.current
    if (!root) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches

    // Compute exact normalized timeline (0 -> 0.25 -> 0.50 -> 0.75 -> 1.00)
    // anchored directly to real DOM centers of Header, Ch.01, Ch.02, Ch.03, and Closing CTA
    const updateLiveTimeline = () => {
      const anchors = [
        headingRef.current,
        chapterRefs.current[0],
        chapterRefs.current[1],
        chapterRefs.current[2],
        statsRef.current,
      ]
      if (anchors.some((el) => !el)) return

      const focusY = window.innerHeight * 0.50
      const centers = anchors.map((el) => {
        const rect = el!.getBoundingClientRect()
        return rect.top + rect.height * 0.5
      })

      let p = 0
      if (focusY <= centers[0]) {
        p = 0
      } else if (focusY >= centers[4]) {
        p = 1
      } else {
        for (let i = 0; i < 4; i++) {
          const y0 = centers[i]
          const y1 = centers[i + 1]
          if (focusY >= y0 && focusY <= y1) {
            const local = (focusY - y0) / Math.max(1, y1 - y0)
            p = (i + local) * 0.25
            break
          }
        }
      }

      scrollProgressRef.current = p

      const nextChapter = p < 0.375 ? 0 : p < 0.625 ? 1 : 2
      setActiveChapter((prev) => (prev === nextChapter ? prev : nextChapter))

      const override = manualOverrideRef.current
      if (
        override.active &&
        performance.now() - override.at > 300 &&
        Math.abs(window.scrollY - override.scrollY) > 32
      ) {
        override.active = false
        setViewPreset("scroll")
      }
    }

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: root,
        start: "top bottom",
        end: "bottom top",
        onUpdate: updateLiveTimeline,
        onRefresh: updateLiveTimeline,
      })

      updateLiveTimeline()

      if (reduced) return

      if (headingRef.current) {
        gsap.fromTo(
          headingRef.current,
          { opacity: 0, y: 34 },
          {
            opacity: 1,
            y: 0,
            duration: 0.85,
            ease: "power3.out",
            scrollTrigger: {
              trigger: headingRef.current,
              start: "top 86%",
              toggleActions: "play none none reverse",
            },
          }
        )
      }

      chapterRefs.current.forEach((chapter, i) => {
        if (!chapter) return
        gsap.fromTo(
          chapter,
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: {
              trigger: chapter,
              start: "top 88%",
              toggleActions: "play none none reverse",
            },
          }
        )

        const img = imgRefs.current[i]
        if (img) {
          gsap.fromTo(
            img,
            { yPercent: -5, scale: 1.1 },
            {
              yPercent: 5,
              scale: 1.1,
              ease: "none",
              scrollTrigger: {
                trigger: chapter,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            }
          )
        }
      })

      if (statsRef.current) {
        gsap.fromTo(
          statsRef.current,
          { opacity: 0, y: 26 },
          {
            opacity: 1,
            y: 0,
            duration: 0.72,
            ease: "power2.out",
            scrollTrigger: {
              trigger: statsRef.current,
              start: "top 90%",
              toggleActions: "play none none reverse",
            },
          }
        )
      }
    }, root)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="our-craft"
      ref={sectionRef}
      className="relative z-10 w-full text-white overflow-x-clip"
      style={{ backgroundColor: "#d10824" }}
      aria-labelledby="our-craft-heading"
    >
      {/* FULL-BLEED STICKY 3D STAGE — direct child of section so it stays pinned the entire scroll */}
      <div className="sticky top-0 z-20 lg:z-0 h-[46svh] sm:h-[52svh] lg:h-[100svh] w-full flex flex-col justify-end pointer-events-none">
        <Pizza3DScene
          scrollProgressRef={scrollProgressRef}
          preset={viewPreset}
          fallbackImage="/src/assets/images/pizza_margherita_topdown_1797847361751.jpg"
          basilImage="/src/assets/images/garnish_basil_leaf.png"
          className="absolute inset-0 w-full h-full"
        />

        {/* Subtle mobile-only bottom fade into the pure crimson chapter text */}
        <div
          className="lg:hidden pointer-events-none absolute inset-x-0 bottom-0 h-14"
          style={{
            background: "linear-gradient(180deg, rgba(209,8,36,0) 0%, #d10824 100%)",
          }}
          aria-hidden="true"
        />

        {/* Single collapsible bottom-center view dock (no backdrop-filter over WebGL) */}
        <div className="relative z-10 flex justify-center lg:justify-end lg:pr-[10vw] pb-3 sm:pb-5 lg:pb-8 px-3 pointer-events-none">
          <div className="pointer-events-auto inline-flex items-center gap-1 p-1 rounded-full bg-[#220408]/90 border border-white/22 shadow-[0_14px_34px_rgba(0,0,0,0.42)]">
            {controlsOpen && (
              <div
                className="flex items-center gap-1 pr-1 border-r border-white/15"
                role="group"
                aria-label="3D pizza layer view presets"
              >
                {PRESET_CONTROLS.map((ctrl) => {
                  const isActive =
                    viewPreset === ctrl.id ||
                    (viewPreset === "scroll" &&
                      ((ctrl.id === "dough" && activeChapter === 0) ||
                        (ctrl.id === "sauce" && activeChapter === 1) ||
                        (ctrl.id === "exploded" && activeChapter === 2)))
                  return (
                    <button
                      key={ctrl.id}
                      type="button"
                      onClick={() => selectPreset(ctrl.id)}
                      aria-pressed={viewPreset === ctrl.id}
                      className={
                        "px-3 sm:px-3.5 py-1.5 rounded-full font-display text-xs sm:text-[13px] font-bold uppercase tracking-[0.1em] whitespace-nowrap cursor-pointer transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2 " +
                        (isActive
                          ? "bg-[#f7f1e8] text-[#1d0e0b]"
                          : "text-white/85 hover:text-white hover:bg-white/12")
                      }
                    >
                      {ctrl.label}
                    </button>
                  )
                })}
              </div>
            )}

            <button
              type="button"
              onClick={() => setControlsOpen((open) => !open)}
              aria-expanded={controlsOpen}
              aria-label={controlsOpen ? "Hide controls" : "Show controls"}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-display text-xs font-bold uppercase tracking-[0.1em] text-white/80 hover:text-white hover:bg-white/10 whitespace-nowrap cursor-pointer transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
            >
              <span>{controlsOpen ? "Hide" : "Controls"}</span>
              {controlsOpen ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronUp className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* LEFT EDITORIAL SCROLLING RAIL — pulled onto full-bleed sticky stage on desktop */}
      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 xl:px-20 lg:-mt-[100svh] pointer-events-none">
        <div className="w-full lg:w-[44%] lg:max-w-[540px] pt-10 sm:pt-14 lg:pt-28 pb-16 sm:pb-24 space-y-20 sm:space-y-28 lg:space-y-44">
          {/* Editorial Section Header */}
          <div
            ref={headingRef}
            className="pb-10 sm:pb-12 border-b border-white/22 pointer-events-auto"
          >
            <p className="font-display text-sm sm:text-[15px] font-bold tracking-[0.2em] uppercase text-white/85">
              Fire, Flour &amp; Time
            </p>
            <h2
              id="our-craft-heading"
              className="mt-2 font-display text-6xl sm:text-7xl xl:text-[94px] font-black uppercase leading-[0.86] tracking-[-0.02em] text-[#f7f1e8]"
            >
              Our Craft
            </h2>
            <p className="mt-5 font-sans text-[15px] sm:text-base leading-relaxed text-white/90 max-w-[42ch]">
              Scroll to separate every layer of our classic Margherita—from
              blistered 72-hour dough and raw San Marzano tomatoes to roaring
              oak embers.
            </p>
          </div>

          {/* 3 Side-Scrolling Craft Chapters */}
          {CRAFT_CHAPTERS.map((chapter, idx) => {
            const isCurrent = activeChapter === idx
            return (
              <article
                key={chapter.id}
                ref={(el) => {
                  chapterRefs.current[idx] = el
                }}
                className={
                  "group relative pl-5 sm:pl-6 border-l-2 transition-colors duration-300 pointer-events-auto " +
                  (isCurrent ? "border-[#f7f1e8]" : "border-white/22")
                }
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2 text-xs sm:text-[13px] font-display font-bold uppercase tracking-[0.16em] text-white/85">
                    <span className="tabular-nums">{chapter.number}</span>
                    <span aria-hidden="true">/</span>
                    <span>{chapter.label}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => selectPreset(chapter.preset)}
                    className="font-display text-xs font-bold uppercase tracking-[0.14em] text-white/85 hover:text-white underline underline-offset-4 decoration-white/45 hover:decoration-white cursor-pointer transition-colors"
                  >
                    Inspect 3D
                  </button>
                </div>

                <h3 className="mt-2.5 font-display text-4xl sm:text-[46px] font-black uppercase leading-[0.92] tracking-[0.005em] text-[#f7f1e8]">
                  {chapter.title}
                </h3>

                <p className="mt-3.5 font-sans text-[15px] leading-relaxed text-white/90 max-w-[44ch]">
                  {chapter.description}
                </p>

                <div className="mt-6 relative aspect-[4/3] w-full overflow-hidden rounded-sm bg-[#4f030d] shadow-[0_18px_42px_rgba(0,0,0,0.34)]">
                  <img
                    ref={(el) => {
                      imgRefs.current[idx] = el
                    }}
                    src={chapter.image}
                    alt={chapter.alt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover will-change-transform transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.13]"
                  />
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(0,0,0,0) 60%, rgba(45,4,10,0.4) 100%)",
                    }}
                    aria-hidden="true"
                  />
                </div>

                <p className="mt-5 pt-3.5 border-t border-white/22 font-display text-[15px] font-bold uppercase tracking-[0.12em] text-white/95 tabular-nums">
                  {chapter.spec}
                </p>
              </article>
            )
          })}

          {/* Closing Metrics Strip & CTAs */}
          <div
            ref={statsRef}
            className="pt-10 sm:pt-12 border-t border-white/22 space-y-8 pointer-events-auto"
          >
            <div className="grid grid-cols-3 gap-4 sm:gap-8">
              <div>
                <p className="font-display text-4xl sm:text-5xl font-black text-[#f7f1e8] leading-none tabular-nums">
                  72h
                </p>
                <p className="mt-1.5 font-sans text-xs sm:text-sm text-white/80">
                  Cold Fermentation
                </p>
              </div>
              <div>
                <p className="font-display text-4xl sm:text-5xl font-black text-[#f7f1e8] leading-none tabular-nums">
                  485°C
                </p>
                <p className="mt-1.5 font-sans text-xs sm:text-sm text-white/80">
                  Oak-Fired Stone
                </p>
              </div>
              <div>
                <p className="font-display text-4xl sm:text-5xl font-black text-[#f7f1e8] leading-none tabular-nums">
                  90s
                </p>
                <p className="mt-1.5 font-sans text-xs sm:text-sm text-white/80">
                  Blistered Bake
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onOrder}
                className="px-7 py-3 rounded-full bg-white text-[#1d0e0b] hover:bg-[#f7f1e8] font-display text-base sm:text-lg font-extrabold uppercase tracking-[0.1em] whitespace-nowrap shrink-0 cursor-pointer shadow-[0_10px_28px_rgba(0,0,0,0.28)] transition-transform duration-150 hover:scale-[1.03] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
              >
                {totalItems > 0 ? `Order Now (${totalItems})` : "Order Now"}
              </button>
              <button
                type="button"
                onClick={onBackToTop}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-white/45 text-white hover:bg-white/12 hover:border-white font-display text-base font-bold uppercase tracking-[0.1em] whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
              >
                <ArrowUp className="w-4 h-4" />
                Back to Pizzas
              </button>
            </div>
          </div>

          {/* Quiet Footer */}
          <footer className="pt-6 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs sm:text-[13px] text-white/75 pointer-events-auto">
            <span className="inline-flex items-center gap-2 font-display text-base font-black uppercase tracking-[0.08em] text-white/95">
              <Flame className="w-4 h-4 text-[#ffd0a6]" />
              {brand}
            </span>
            <span>Naples · Milan · Wood-Fired Daily</span>
          </footer>
        </div>
      </div>
    </section>
  )
}
