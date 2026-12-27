"use client"

import * as React from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { Flame } from "lucide-react"

gsap.registerPlugin(ScrollTrigger)

type OriginPillar = {
  id: string
  number: string
  name: string
  region: string
  elevation: string
  description: string
  harvestNote: string
  image: string
  alt: string
  /** Staggered vertical parallax travel in px inside the desktop scroll strip */
  parallaxY: number
}

const APERTURE_IMAGE = {
  src: "/src/assets/images/origin_aperture_harvest_1798196180902.jpg",
  alt: "Ripe red San Marzano plum tomatoes hanging on sunlit vines above dark volcanic Mount Vesuvius ash soil in Campania, Italy",
}

const ORIGIN_PILLARS: OriginPillar[] = [
  {
    id: "san-marzano",
    number: "01",
    name: "San Marzano DOP",
    region: "Campania · Vesuvian Valley",
    elevation: "140m Volcanic Ash Slope",
    description:
      "Sun-ripened plum tomatoes grown in mineral-rich volcanic soil, hand-picked and crushed raw with flaky sea salt.",
    harvestNote: "Picked August–September · Zero added sugar or paste",
    image: "/src/assets/images/origin_tomato_macro_1798196184774.jpg",
    alt: "Whole and hand-crushed red San Marzano DOP plum tomatoes with fresh basil and sea salt in a dark ceramic bowl",
    parallaxY: 22,
  },
  {
    id: "fior-di-latte",
    number: "02",
    name: "Fior di Latte",
    region: "Agerola · Amalfi Ridge",
    elevation: "650m Highland Pasture",
    description:
      "Pulled fresh at dawn from high-pasture morning milk and gently drained so it melts silky without flooding the crust.",
    harvestNote: "Small-batch morning curd · Hand-torn right before baking",
    image: "/src/assets/images/origin_fior_di_latte_1798196183673.jpg",
    alt: "Fresh glossy white Italian fior di latte mozzarella knots in a dark stoneware dish with fine whey droplets",
    parallaxY: 46,
  },
  {
    id: "tipo-00-grain",
    number: "03",
    name: "Tipo 00 Grain",
    region: "Naples · Heritage Mill",
    elevation: "Stone-Milled Soft Wheat",
    description:
      "Finely milled soft wheat calibrated to hold airy hydration through seventy-two hours of cold slow fermentation.",
    harvestNote: "W290 protein strength · 68% hydration dough formula",
    image: "/src/assets/images/origin_stone_flour_1798196185547.jpg",
    alt: "Soft mound of silky ivory Tipo 00 pizza flour beside golden dry wheat stalks and an olive-wood scoop on dark timber",
    parallaxY: 16,
  },
  {
    id: "olive-oil",
    number: "04",
    name: "Cold-Pressed Oil",
    region: "Cilento · Coastal Groves",
    elevation: "190m Sea-Breeze Terrace",
    description:
      "First-harvest emerald-gold oil pressed within hours of picking and drizzled raw as each blistered pie leaves the flame.",
    harvestNote: "Unfiltered single-estate press · Peppery green finish",
    image: "/src/assets/images/origin_olive_oil_1798196185418.jpg",
    alt: "Luminous emerald-gold Italian extra virgin olive oil pouring into a matte black clay dish beside fresh olive leaves",
    parallaxY: 38,
  },
]

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const k = clamp((x - edge0) / (edge1 - edge0), 0, 1)
  return k * k * (3 - 2 * k)
}

export default function VolcanicOriginSection() {
  const trackRef = React.useRef<HTMLDivElement | null>(null)
  const apertureRef = React.useRef<HTMLDivElement | null>(null)
  const apertureImgRef = React.useRef<HTMLImageElement | null>(null)
  const apertureScrimRef = React.useRef<HTMLDivElement | null>(null)
  const leftWordRef = React.useRef<HTMLSpanElement | null>(null)
  const rightWordRef = React.useRef<HTMLSpanElement | null>(null)
  const leadCopyRef = React.useRef<HTMLDivElement | null>(null)
  const progressBarRef = React.useRef<HTMLDivElement | null>(null)
  const pillarsRef = React.useRef<HTMLDivElement | null>(null)
  const cardRefs = React.useRef<(HTMLButtonElement | null)[]>([])

  const [selectedId, setSelectedId] = React.useState<string | null>(ORIGIN_PILLARS[0].id)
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

  // Beat 1: Center Aperture Zoom Reveal (GPU clip-path + inner counter-scale + parting words)
  React.useEffect(() => {
    if (!isDesktopMotion) return
    const track = trackRef.current
    if (!track) return

    const applyProgress = (rawP: number) => {
      const p = clamp(rawP, 0, 1)
      const expand = smoothstep(0.02, 0.62, p)
      const wordsOut = smoothstep(0.04, 0.44, p)
      const leadIn = smoothstep(0.56, 0.84, p)

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`
      }

      if (apertureRef.current) {
        const insetY = (16 * (1 - expand)).toFixed(3)
        const insetX = (32 * (1 - expand)).toFixed(3)
        const radius = (2 * (1 - expand)).toFixed(2)
        apertureRef.current.style.clipPath = `inset(${insetY}% ${insetX}% ${insetY}% ${insetX}% round ${radius}px)`
      }

      if (apertureImgRef.current) {
        const scale = 1.24 - expand * 0.22
        const yDrift = (1 - expand) * 2.5
        apertureImgRef.current.style.transform = `translate3d(0, ${yDrift.toFixed(2)}%, 0) scale(${scale.toFixed(4)})`
      }

      if (apertureScrimRef.current) {
        apertureScrimRef.current.style.opacity = (0.12 + leadIn * 0.72).toFixed(4)
      }

      if (leftWordRef.current) {
        leftWordRef.current.style.transform = `translate3d(${(-wordsOut * 16).toFixed(2)}vw, 0, 0)`
        leftWordRef.current.style.opacity = (1 - wordsOut).toFixed(3)
      }

      if (rightWordRef.current) {
        rightWordRef.current.style.transform = `translate3d(${(wordsOut * 16).toFixed(2)}vw, 0, 0)`
        rightWordRef.current.style.opacity = (1 - wordsOut).toFixed(3)
      }

      if (leadCopyRef.current) {
        const lift = (1 - leadIn) * 30
        leadCopyRef.current.style.transform = `translate3d(0, ${lift.toFixed(1)}px, 0)`
        leadCopyRef.current.style.opacity = leadIn.toFixed(3)
      }
    }

    const ctx = gsap.context(() => {
      const st = ScrollTrigger.create({
        trigger: track,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.42,
        invalidateOnRefresh: true,
        onUpdate: (self) => applyProgress(self.progress),
        onRefresh: (self) => applyProgress(self.progress),
      })
      applyProgress(st.progress)
    }, track)

    return () => ctx.revert()
  }, [isDesktopMotion])

  // Beat 2: Staggered subtle ScrollTrigger vertical parallax on the 4 provenance pillars
  React.useEffect(() => {
    if (!isDesktopMotion) return
    const grid = pillarsRef.current
    if (!grid) return

    const ctx = gsap.context(() => {
      ORIGIN_PILLARS.forEach((pillar, idx) => {
        const el = cardRefs.current[idx]
        if (!el) return
        gsap.fromTo(
          el,
          { y: pillar.parallaxY },
          {
            y: -Math.round(pillar.parallaxY * 0.25),
            ease: "none",
            scrollTrigger: {
              trigger: grid,
              start: "top 92%",
              end: "bottom 25%",
              scrub: 0.55,
            },
          }
        )
      })
    }, grid)

    return () => ctx.revert()
  }, [isDesktopMotion])

  const apertureFailed = Boolean(failedImages["aperture-harvest"])

  return (
    <section
      id="volcanic-origin"
      aria-labelledby="volcanic-origin-heading"
      className="relative z-10 w-full bg-[#6e1118] text-[#f7f0e6] overflow-x-clip"
    >
      {/* Subtle deep wine radial atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(75% 45% at 50% 24%, rgba(142,26,34,0.45) 0%, rgba(110,17,24,0) 70%), linear-gradient(180deg, #6e1118 0%, #5e0e15 58%, #4d0a10 100%)",
        }}
      />

      {/* BEAT 1 — DESKTOP: Pinned Center Aperture Zoom Reveal to Full Screen */}
      <div
        ref={trackRef}
        className={isDesktopMotion ? "relative w-full h-[220svh]" : "hidden"}
      >
        <div className="sticky top-0 w-full h-[100svh] overflow-hidden flex items-center justify-center">
          {/* Expanding Center Aperture Frame */}
          <div
            ref={apertureRef}
            className="absolute inset-0 z-10 overflow-hidden bg-[#3a070b] will-change-[clip-path]"
            style={{ clipPath: "inset(16% 32% 16% 32% round 2px)" }}
          >
            {apertureFailed ? (
              <div className="w-full h-full flex flex-col items-center justify-center bg-[#4f0a10] text-[#f7f0e6] px-8 text-center">
                <Flame className="w-10 h-10 text-[#f2cfa0] mb-3" />
                <p className="font-display text-4xl font-black uppercase tracking-[0.04em]">
                  Born Of Volcanic Soil
                </p>
              </div>
            ) : (
              <img
                ref={apertureImgRef}
                src={APERTURE_IMAGE.src}
                alt={APERTURE_IMAGE.alt}
                draggable={false}
                referrerPolicy="no-referrer"
                onError={() =>
                  setFailedImages((prev) => ({ ...prev, "aperture-harvest": true }))
                }
                className="w-full h-full object-cover select-none will-change-transform"
                style={{ transform: "translate3d(0, 2.5%, 0) scale(1.24)" }}
              />
            )}

            {/* Measured dark wine-espresso scrim deepens cleanly as copy rises over full-bleed harvest */}
            <div
              ref={apertureScrimRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 will-change-[opacity]"
              style={{
                opacity: 0.12,
                background:
                  "linear-gradient(180deg, rgba(44,7,10,0.48) 0%, rgba(28,6,8,0.18) 38%, rgba(28,6,8,0.78) 82%, rgba(77,10,16,0.92) 100%)",
              }}
            />
          </div>

          {/* Quiet Top Eyebrow */}
          <div className="absolute top-0 inset-x-0 z-20 w-full max-w-[1440px] mx-auto px-8 lg:px-14 xl:px-20 pt-9 lg:pt-11 flex items-center justify-between gap-6 pointer-events-none">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="w-7 h-[1px] bg-[#f2cfa0]" />
              <p className="font-sans text-[12px] font-semibold tracking-[0.16em] uppercase text-[#f2cfa0]">
                Provenance · Campania &amp; Southern Italy
              </p>
            </div>
            <p className="font-sans text-[12px] text-[#f7f0e6]/72">
              Scroll to step into the harvest
            </p>
          </div>

          {/* Flanking Monumental Split Words parting Left & Right as aperture expands */}
          <div
            aria-hidden="true"
            className="pointer-events-none relative z-20 w-full max-w-[1440px] mx-auto px-8 lg:px-14 xl:px-20 grid grid-cols-[31%_38%_31%] items-center"
          >
            <div className="text-right pr-6 lg:pr-10">
              <span
                ref={leftWordRef}
                className="inline-block font-display text-[clamp(2.9rem,5.8vw,5.6rem)] font-black uppercase leading-[0.86] tracking-[-0.025em] text-[#f7f0e6] will-change-[transform,opacity]"
              >
                Volcanic
              </span>
            </div>
            <div />
            <div className="text-left pl-6 lg:pl-10">
              <span
                ref={rightWordRef}
                className="inline-block font-display text-[clamp(2.9rem,5.8vw,5.6rem)] font-black uppercase leading-[0.86] tracking-[-0.025em] text-[#f7f0e6] will-change-[transform,opacity]"
              >
                Origin.
              </span>
            </div>
          </div>

          {/* Rising Full-Bleed Statement after aperture opens edge-to-edge */}
          <div
            ref={leadCopyRef}
            className="absolute inset-x-0 bottom-14 lg:bottom-16 z-20 w-full max-w-[1440px] mx-auto px-8 lg:px-14 xl:px-20 pointer-events-none will-change-[transform,opacity]"
            style={{ opacity: 0, transform: "translate3d(0, 30px, 0)" }}
          >
            <p className="font-sans text-[12.5px] font-medium tracking-[0.14em] uppercase text-[#f2cfa0] mb-3 tabular-nums">
              40.8210° N · Mount Vesuvius Foothills
            </p>
            <h2
              id="volcanic-origin-heading"
              className="font-display text-[clamp(3.2rem,6.4vw,5.8rem)] font-black uppercase leading-[0.84] tracking-[-0.025em] text-[#f7f0e6] text-balance"
            >
              Born Of Volcanic Soil.
            </h2>
            <p className="mt-4 font-sans text-[15.5px] lg:text-[17px] leading-[1.6] text-[#f0dfd9] max-w-[46ch]">
              Four single-origin southern harvests carried straight from volcanic valleys, mountain pastures, and coastal groves to our brick deck.
            </p>
          </div>

          {/* Bottom Hairline Progress Line */}
          <div
            className="absolute bottom-7 inset-x-8 lg:inset-x-14 xl:inset-x-20 max-w-[1440px] mx-auto z-20 h-[1.5px] bg-[#f7f0e6]/18 overflow-hidden rounded-full pointer-events-none"
            aria-hidden="true"
          >
            <div
              ref={progressBarRef}
              className="h-full w-full bg-[#f2cfa0] origin-left will-change-transform"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
        </div>
      </div>

      {/* BEAT 1 — MOBILE / TABLET & REDUCED MOTION */}
      <div className={isDesktopMotion ? "hidden" : "relative z-10 w-full px-6 sm:px-10 pt-16 pb-6"}>
        <div className="flex items-center gap-3 mb-2">
          <span aria-hidden="true" className="w-7 h-[1px] bg-[#f2cfa0]" />
          <p className="font-sans text-[12px] font-semibold tracking-[0.16em] uppercase text-[#f2cfa0]">
            Provenance · Campania &amp; Southern Italy
          </p>
        </div>
        <h2 className="font-display text-[clamp(2.6rem,10vw,4.4rem)] font-black uppercase leading-[0.86] tracking-[-0.025em] text-[#f7f0e6] text-balance">
          Born Of Volcanic Soil.
        </h2>
        <p className="mt-3 font-sans text-[15px] leading-[1.62] text-[#e6d2cf] max-w-[44ch]">
          Four single-origin southern harvests carried straight from volcanic valleys, mountain pastures, and coastal groves to our brick deck.
        </p>

        <div className="mt-8 w-full aspect-[16/10] overflow-hidden rounded-[2px] bg-[#3a070b] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.55)]">
          {apertureFailed ? (
            <div className="w-full h-full flex flex-col items-center justify-center bg-[#4f0a10] text-[#f7f0e6] px-6 text-center">
              <Flame className="w-8 h-8 text-[#f2cfa0] mb-2" />
              <span className="font-display text-2xl font-bold uppercase">
                Volcanic Origin
              </span>
            </div>
          ) : (
            <img
              src={APERTURE_IMAGE.src}
              alt={APERTURE_IMAGE.alt}
              draggable={false}
              referrerPolicy="no-referrer"
              onError={() =>
                setFailedImages((prev) => ({ ...prev, "aperture-harvest": true }))
              }
              className="w-full h-full object-cover"
            />
          )}
        </div>
      </div>

      {/* BEAT 2 — Four-Pillar Raw Ingredient Provenance Strip */}
      <div
        ref={pillarsRef}
        className="relative z-10 w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-20 pt-16 sm:pt-20 lg:pt-24 pb-20 lg:pb-28"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 mb-10 border-b border-[#f7f0e6]/18">
          <div>
            <p className="font-sans text-[12px] font-semibold tracking-[0.16em] uppercase text-[#f2cfa0] mb-2">
              The Four Foundations
            </p>
            <h3 className="font-display text-[clamp(2.2rem,3.6vw,3.4rem)] font-black uppercase leading-[0.88] tracking-[-0.02em] text-[#f7f0e6]">
              From Field To Deck.
            </h3>
          </div>
          <p className="font-sans text-[13.5px] text-[#e6d2cf]/85 max-w-[36ch]">
            Select any ingredient to read its elevation and kitchen harvest note.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-7 items-stretch">
          {ORIGIN_PILLARS.map((pillar, idx) => {
            const isSelected = selectedId === pillar.id
            const isFailed = Boolean(failedImages[pillar.id])
            return (
              <button
                key={pillar.id}
                ref={(el) => {
                  cardRefs.current[idx] = el
                }}
                type="button"
                aria-pressed={isSelected}
                onClick={() =>
                  setSelectedId((prev) => (prev === pillar.id ? null : pillar.id))
                }
                className={
                  "group text-left flex flex-col cursor-pointer transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-[#f2cfa0] focus-visible:outline-offset-4 border-t pt-4 " +
                  (isSelected
                    ? "border-[#f2cfa0]"
                    : "border-[#f7f0e6]/20 hover:border-[#f7f0e6]/55")
                }
              >
                <div className="w-full aspect-[4/3] overflow-hidden rounded-[2px] bg-[#3a070b] shadow-[0_18px_40px_-16px_rgba(0,0,0,0.48)]">
                  {isFailed ? (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-[#4f0a10] text-[#f7f0e6] px-4 text-center">
                      <Flame className="w-6 h-6 text-[#f2cfa0] mb-1.5" />
                      <span className="font-display text-lg font-bold uppercase">
                        {pillar.name}
                      </span>
                    </div>
                  ) : (
                    <img
                      src={pillar.image}
                      alt={pillar.alt}
                      draggable={false}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [pillar.id]: true }))
                      }
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  )}
                </div>

                <div className="mt-4 flex items-baseline justify-between gap-3 font-sans text-[12px] tracking-[0.06em]">
                  <span className="text-[#f2cfa0] font-semibold tabular-nums">
                    {pillar.number}
                  </span>
                  <span className="text-[#e6d2cf]/80 truncate">{pillar.region}</span>
                </div>

                <h4 className="mt-1.5 font-display text-[28px] lg:text-[30px] font-black uppercase leading-[0.9] tracking-[-0.015em] text-[#f7f0e6]">
                  {pillar.name}
                </h4>

                <p className="mt-2.5 font-sans text-[14px] leading-[1.58] text-[#e6d2cf]/92 flex-1">
                  {pillar.description}
                </p>

                <div
                  className={
                    "mt-4 pt-3 border-t transition-colors duration-200 font-sans text-[12px] " +
                    (isSelected
                      ? "border-[#f2cfa0]/45 text-[#f2cfa0]"
                      : "border-[#f7f0e6]/12 text-[#e6d2cf]/65 group-hover:text-[#f7f0e6]/90")
                  }
                >
                  <p className="font-semibold">{pillar.elevation}</p>
                  {isSelected && (
                    <p className="mt-1 text-[#f7f0e6]/88 font-normal">
                      {pillar.harvestNote}
                    </p>
                  )}
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
