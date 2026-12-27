"use client"

import * as React from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { ArrowRight, Check, Plus } from "lucide-react"
import type { FlavorSlide } from "./rotating-flavor-slider"

gsap.registerPlugin(ScrollTrigger)

export type AngledPizzaShowcaseProps = {
  slides: FlavorSlide[]
  quantities: Record<number, number>
  onAdd: (index: number) => void
}

type PanelTheme = {
  bg: string
  glow: string
  text: string
  muted: string
  btnBg: string
  btnText: string
  btnHover: string
  seamTint: string
}

const GARNISH_ASSETS = {
  basilLeaf: "/src/assets/images/garnish_basil_leaf.png",
  basilSprig: "/src/assets/images/garnish_basil_sprig.png",
  tomatoHalf: "/src/assets/images/garnish_tomato_half.png",
  cherryTomato: "/src/assets/images/garnish_cherry_tomato.png",
  chiliSlice: "/src/assets/images/garnish_chili_slice.png",
  truffleSlice: "/src/assets/images/garnish_truffle_slice.png",
} as const

type DeckGarnish = {
  src: string
  left: string
  top: string
  width: string
  rotate: number
  depth: number
  spinSign: number
}

function getPanelTheme(slide: FlavorSlide, index: number): PanelTheme {
  // Mirror the dramatic red -> obsidian contrast from the editorial showcase while preserving each pizza's identity
  if (slide.garnish === "chili" || index === 1) {
    return {
      bg: "#160b0d",
      glow: "rgba(184, 24, 34, 0.32)",
      text: "#f7f1e8",
      muted: "rgba(247, 241, 232, 0.72)",
      btnBg: "#f7f1e8",
      btnText: "#160b0d",
      btnHover: "#ffffff",
      seamTint: "rgba(255, 255, 255, 0.14)",
    }
  }
  if (slide.garnish === "pesto" || index === 2) {
    return {
      bg: "#0a6b31",
      glow: "rgba(37, 196, 93, 0.24)",
      text: "#f7f1e8",
      muted: "rgba(247, 241, 232, 0.80)",
      btnBg: "#f7f1e8",
      btnText: "#0a3f1f",
      btnHover: "#ffffff",
      seamTint: "rgba(255, 255, 255, 0.16)",
    }
  }
  if (slide.garnish === "truffle" || index === 3) {
    return {
      bg: "#2e1a0c",
      glow: "rgba(196, 125, 30, 0.26)",
      text: "#f7f1e8",
      muted: "rgba(247, 241, 232, 0.76)",
      btnBg: "#f7f1e8",
      btnText: "#2e1a0c",
      btnHover: "#ffffff",
      seamTint: "rgba(255, 255, 255, 0.14)",
    }
  }
  if (slide.garnish === "garlic" || index === 4) {
    return {
      bg: "#b93300",
      glow: "rgba(255, 122, 24, 0.26)",
      text: "#f7f1e8",
      muted: "rgba(247, 241, 232, 0.82)",
      btnBg: "#f7f1e8",
      btnText: "#5f1a00",
      btnHover: "#ffffff",
      seamTint: "rgba(255, 255, 255, 0.16)",
    }
  }
  return {
    bg: "#d10824",
    glow: "rgba(255, 48, 73, 0.28)",
    text: "#f7f1e8",
    muted: "rgba(247, 241, 232, 0.82)",
    btnBg: "#f7f1e8",
    btnText: "#1d0e0b",
    btnHover: "#ffffff",
    seamTint: "rgba(255, 255, 255, 0.18)",
  }
}

function getDeckGarnishes(variant: FlavorSlide["garnish"]): DeckGarnish[] {
  switch (variant) {
    case "chili":
      return [
        { src: GARNISH_ASSETS.chiliSlice, left: "44%", top: "17%", width: "clamp(58px, 5.4vw, 88px)", rotate: -26, depth: 1.25, spinSign: 1 },
        { src: GARNISH_ASSETS.tomatoHalf, left: "66%", top: "9%", width: "clamp(64px, 6vw, 96px)", rotate: 18, depth: 0.9, spinSign: -1 },
        { src: GARNISH_ASSETS.chiliSlice, left: "26%", top: "77%", width: "clamp(46px, 4.2vw, 72px)", rotate: 42, depth: 1.1, spinSign: -1 },
      ]
    case "pesto":
      return [
        { src: GARNISH_ASSETS.basilSprig, left: "46%", top: "14%", width: "clamp(72px, 6.8vw, 114px)", rotate: -18, depth: 1.2, spinSign: 1 },
        { src: GARNISH_ASSETS.cherryTomato, left: "68%", top: "11%", width: "clamp(56px, 5.2vw, 82px)", rotate: 24, depth: 0.88, spinSign: -1 },
      ]
    case "truffle":
      return [
        { src: GARNISH_ASSETS.truffleSlice, left: "45%", top: "15%", width: "clamp(68px, 6.2vw, 104px)", rotate: -16, depth: 1.15, spinSign: 1 },
        { src: GARNISH_ASSETS.basilLeaf, left: "68%", top: "11%", width: "clamp(56px, 5vw, 84px)", rotate: 32, depth: 0.95, spinSign: -1 },
      ]
    case "garlic":
      return [
        { src: GARNISH_ASSETS.tomatoHalf, left: "47%", top: "14%", width: "clamp(62px, 5.8vw, 94px)", rotate: -22, depth: 1.15, spinSign: 1 },
        { src: GARNISH_ASSETS.basilLeaf, left: "68%", top: "10%", width: "clamp(58px, 5.2vw, 86px)", rotate: 28, depth: 0.92, spinSign: -1 },
      ]
    case "basil":
    default:
      return [
        { src: GARNISH_ASSETS.basilSprig, left: "46%", top: "15%", width: "clamp(74px, 6.8vw, 112px)", rotate: -24, depth: 1.22, spinSign: 1 },
        { src: GARNISH_ASSETS.cherryTomato, left: "69%", top: "10%", width: "clamp(58px, 5.2vw, 86px)", rotate: 16, depth: 0.9, spinSign: -1 },
      ]
  }
}

function splitTitleLines(title: string): [string, string] {
  const words = title.trim().split(/\s+/)
  if (words.length <= 1) return [title, ""]
  return [words[0], words.slice(1).join(" ")]
}

function pad2(n: number): string {
  return n < 10 ? "0" + n : String(n)
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v
}

export default function AngledPizzaShowcase({
  slides,
  quantities,
  onAdd,
}: AngledPizzaShowcaseProps) {
  const trackRef = React.useRef<HTMLDivElement | null>(null)
  const stripRef = React.useRef<HTMLDivElement | null>(null)
  const introTextRef = React.useRef<HTMLDivElement | null>(null)
  const progressBarRef = React.useRef<HTMLDivElement | null>(null)
  const panelRefs = React.useRef<(HTMLElement | null)[]>([])
  const headingRefs = React.useRef<(HTMLDivElement | null)[]>([])
  const bodyRefs = React.useRef<(HTMLDivElement | null)[]>([])
  const pizzaRefs = React.useRef<(HTMLDivElement | null)[]>([])
  const garnishRefs = React.useRef<({ el: HTMLImageElement; g: DeckGarnish }[])[]>([])
  const jumpTweenRef = React.useRef<gsap.core.Tween | null>(null)
  const isJumpingRef = React.useRef(false)
  const parkedRef = React.useRef<boolean[]>([])
  const metricsRef = React.useRef<{
    maxTranslate: number
    viewW: number
    trackTop: number
    scrollable: number
    panelCenters: number[]
  }>({
    maxTranslate: 1,
    viewW: 1440,
    trackTop: 0,
    scrollable: 1,
    panelCenters: [],
  })

  const [activeIndex, setActiveIndex] = React.useState(0)
  const [reducedMotion, setReducedMotion] = React.useState(false)
  const reducedRef = React.useRef(false)

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    reducedRef.current = mq.matches
    setReducedMotion(mq.matches)
    const onChange = (e: MediaQueryListEvent) => {
      reducedRef.current = e.matches
      setReducedMotion(e.matches)
    }
    mq.addEventListener("change", onChange)
    return () => mq.removeEventListener("change", onChange)
  }, [])

  const applyProgress = React.useCallback(
    (pRaw: number) => {
      const p = clamp(pRaw, 0, 1)
      const still = reducedRef.current
      const { maxTranslate, viewW, panelCenters } = metricsRef.current
      const x = -p * maxTranslate

      if (stripRef.current) {
        stripRef.current.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`
      }
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`
      }
      if (introTextRef.current && p < 0.42) {
        introTextRef.current.style.transform = still
          ? "translate3d(0,0,0)"
          : `translate3d(${(p * 110).toFixed(1)}px,0,0)`
      }

      const viewCenter = p * maxTranslate + viewW * 0.5
      const normSpan = Math.max(1, viewW * 0.85)
      let closestIdx = 0
      let closestDist = Infinity

      for (let i = 0; i < slides.length; i++) {
        const center = panelCenters[i]
        if (center === undefined) continue
        const relRaw = (center - viewCenter) / normSpan
        const rel = clamp(relRaw, -1.5, 1.5)
        const absRel = Math.abs(rel)
        if (absRel < closestDist) {
          closestDist = absRel
          closestIdx = i
        }

        // Skip DOM mutations on fully offscreen panels (park cleanly once on exit)
        const isOffscreen = Math.abs(relRaw) > 1.4
        if (isOffscreen && parkedRef.current[i]) continue
        parkedRef.current[i] = isOffscreen

        const headingEl = headingRefs.current[i]
        if (headingEl) {
          headingEl.style.transform = still
            ? "translate3d(0,0,0)"
            : `translate3d(${(rel * 84).toFixed(1)}px,0,0)`
          headingEl.style.opacity = still ? "1" : String(clamp(1 - absRel * 0.28, 0.58, 1))
        }

        const bodyEl = bodyRefs.current[i]
        if (bodyEl) {
          bodyEl.style.transform = still
            ? "translate3d(0,0,0)"
            : `translate3d(${(rel * 116).toFixed(1)}px,0,0)`
          bodyEl.style.opacity = still ? "1" : String(clamp(1 - absRel * 0.36, 0.48, 1))
        }

        const pizzaEl = pizzaRefs.current[i]
        if (pizzaEl) {
          pizzaEl.style.transform = still
            ? "translate3d(0,0,0) rotate(0deg)"
            : `translate3d(${(rel * 66).toFixed(1)}px,${(absRel * 16).toFixed(1)}px,0) rotate(${(-rel * 36).toFixed(2)}deg)`
        }

        const gList = garnishRefs.current[i]
        if (gList) {
          for (let k = 0; k < gList.length; k++) {
            const { el, g } = gList[k]
            if (still) {
              el.style.transform = `translate3d(0,0,0) rotate(${g.rotate}deg)`
            } else {
              const gx = (rel * 120 * g.depth).toFixed(1)
              const gy = (-rel * 18 * g.spinSign).toFixed(1)
              const rot = (g.rotate - rel * 22 * g.spinSign).toFixed(2)
              el.style.transform = `translate3d(${gx}px,${gy}px,0) rotate(${rot}deg)`
            }
          }
        }
      }

      setActiveIndex((prev) => (prev === closestIdx ? prev : closestIdx))
    },
    [slides.length]
  )

  React.useEffect(() => {
    const track = trackRef.current
    const strip = stripRef.current
    if (!track || !strip) return

    const measure = () => {
      const viewW = window.innerWidth
      const rect = track.getBoundingClientRect()
      const panelCenters = slides.map((_, idx) => {
        const panel = panelRefs.current[idx]
        return panel ? panel.offsetLeft + panel.offsetWidth * 0.52 : 0
      })
      parkedRef.current = slides.map(() => false)
      metricsRef.current = {
        viewW,
        maxTranslate: Math.max(1, strip.scrollWidth - viewW),
        trackTop: window.scrollY + rect.top,
        scrollable: Math.max(1, track.offsetHeight - window.innerHeight),
        panelCenters,
      }
    }

    const cancelJump = (e?: Event) => {
      if (e?.target instanceof Element && e.target.closest("[data-deck-jump]")) return
      if (jumpTweenRef.current) {
        jumpTweenRef.current.kill()
        jumpTweenRef.current = null
      }
      isJumpingRef.current = false
    }

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      mm.add("(min-width: 1024px)", () => {
        measure()
        const st = ScrollTrigger.create({
          trigger: track,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.2,
          invalidateOnRefresh: true,
          onRefresh: (self) => {
            measure()
            applyProgress(self.progress)
          },
          onUpdate: (self) => {
            if (!isJumpingRef.current) applyProgress(self.progress)
          },
        })
        applyProgress(st.progress)

        const onResize = () => {
          measure()
          applyProgress(st.progress)
        }
        window.addEventListener("resize", onResize)
        return () => {
          window.removeEventListener("resize", onResize)
          st.kill()
        }
      })
    }, track)

    window.addEventListener("wheel", cancelJump, { passive: true })
    window.addEventListener("touchstart", cancelJump, { passive: true })
    window.addEventListener("pointerdown", cancelJump, { passive: true })

    return () => {
      cancelJump()
      window.removeEventListener("wheel", cancelJump)
      window.removeEventListener("touchstart", cancelJump)
      window.removeEventListener("pointerdown", cancelJump)
      ctx.revert()
    }
  }, [applyProgress])

  const jumpToPanel = React.useCallback(
    (index: number) => {
      const track = trackRef.current
      const strip = stripRef.current
      const panel = panelRefs.current[index]
      if (!track || !strip || !panel) return

      const viewW = window.innerWidth
      const maxTranslate = Math.max(1, strip.scrollWidth - viewW)
      const rect = track.getBoundingClientRect()
      const trackTop = window.scrollY + rect.top
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight)

      const desiredX = clamp(panel.offsetLeft + panel.offsetWidth * 0.52 - viewW * 0.5, 0, maxTranslate)
      const targetProgress = desiredX / maxTranslate
      const targetY = trackTop + scrollable * targetProgress

      const panelCenters = slides.map((_, idx) => {
        const el = panelRefs.current[idx]
        return el ? el.offsetLeft + el.offsetWidth * 0.52 : 0
      })
      metricsRef.current = { maxTranslate, viewW, trackTop, scrollable, panelCenters }

      if (jumpTweenRef.current) {
        jumpTweenRef.current.kill()
        jumpTweenRef.current = null
      }

      if (reducedRef.current) {
        isJumpingRef.current = false
        window.scrollTo({ top: targetY, behavior: "auto" })
        applyProgress(targetProgress)
        return
      }

      const startY = window.scrollY
      const dist = Math.abs(targetY - startY) / scrollable
      const duration = clamp(0.45 + dist * 0.72, 0.45, 0.96)

      isJumpingRef.current = true
      const proxy = { y: startY }
      jumpTweenRef.current = gsap.to(proxy, {
        y: targetY,
        duration,
        ease: "power3.inOut",
        onUpdate: () => {
          window.scrollTo(0, proxy.y)
          applyProgress(clamp((proxy.y - trackTop) / scrollable, 0, 1))
        },
        onComplete: () => {
          window.scrollTo(0, targetY)
          applyProgress(targetProgress)
          jumpTweenRef.current = null
          isJumpingRef.current = false
        },
      })
    },
    [applyProgress]
  )

  if (!slides.length) return null

  return (
    <section
      id="pizza-showcase"
      aria-label="Featured Wood-Fired Pizzas"
      className="relative z-10 w-full overflow-x-clip"
      style={{ backgroundColor: "#f5efe6" }}
    >
      {/* DESKTOP: Sticky Full-Viewport Angled-Seam Horizontal ScrollTrack */}
      <div
        ref={trackRef}
        className="hidden lg:block relative w-full"
        style={{ height: `calc(100svh + ${slides.length * 95}svh)` }}
      >
        <div
          className="sticky top-0 w-full h-[100svh] overflow-hidden"
          style={{ ["--slant" as string]: "clamp(64px, 6.4vw, 108px)" }}
        >
          <div ref={stripRef} className="flex h-full w-max will-change-transform">
            {/* Opening Warm-Cream Typographic Poster */}
            <div className="relative z-[1] h-full w-[56vw] min-w-[560px] max-w-[820px] shrink-0 bg-[#f5efe6] flex flex-col justify-center px-14 xl:px-20">
              <div ref={introTextRef} className="max-w-[520px] will-change-transform">
                <p className="font-sans text-[13px] font-medium tracking-[0.06em] text-[#7a4b4f] mb-4">
                  Wood-Fired Signatures · Naples Style
                </p>
                <h2 className="font-display text-[clamp(4.4rem,6.9vw,6.8rem)] font-black uppercase leading-[0.84] tracking-[-0.02em] text-[#d10824] [text-wrap:balance]">
                  <span className="block">Five</span>
                  <span className="block">Pizzas.</span>
                  <span className="block">Zero</span>
                  <span className="block">Boring</span>
                  <span className="block">Bites.</span>
                </h2>
                <p className="mt-6 font-sans text-[15px] leading-[1.55] text-[#4b3235] max-w-[34ch]">
                  Slow-fermented 72-hour dough, volcanic San Marzano tomatoes, and fresh fior di latte baked at 485°C.
                </p>
                <p className="mt-8 inline-flex items-center gap-2 font-sans text-[13px] font-semibold text-[#d10824]">
                  <span>Scroll to explore</span>
                  <ArrowRight className="w-4 h-4" />
                </p>
              </div>
            </div>

            {/* Five Overlapping Angled-Seam Color-Shifting Pizza Panels */}
            {slides.map((slide, idx) => {
              const theme = getPanelTheme(slide, idx)
              const [line1, line2] = splitTitleLines(slide.title)
              const garnishes = getDeckGarnishes(slide.garnish)
              const qty = quantities[idx] ?? 0
              const priceLabel = `$${(slide.price ?? 18).toFixed(0)}`

              return (
                <article
                  key={slide.name}
                  ref={(el) => {
                    panelRefs.current[idx] = el
                  }}
                  className="relative h-full w-[82vw] min-w-[780px] max-w-[1260px] shrink-0 overflow-hidden"
                  style={{
                    backgroundColor: theme.bg,
                    color: theme.text,
                    marginLeft: "calc(var(--slant) * -1.08)",
                    zIndex: idx + 2,
                    clipPath: "polygon(var(--slant) 0%, 100% 0%, 100% 100%, 0% 100%)",
                  }}
                >
                  {/* Soft ambient radial spotlight matched to each pizza flavor */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background: `radial-gradient(64% 68% at 74% 64%, ${theme.glow} 0%, rgba(0,0,0,0) 72%)`,
                    }}
                  />

                  {/* Crisp diagonal seam highlight strip */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 w-[calc(var(--slant)+44px)]"
                    style={{
                      background: `linear-gradient(96deg, ${theme.seamTint} 0%, rgba(255,255,255,0) 58%)`,
                    }}
                  />

                  {/* Floating botanical garnishes at crisp high-depth parallax */}
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                    {garnishes.map((g, gIdx) => (
                      <img
                        key={gIdx}
                        ref={(el) => {
                          if (!el) return
                          const list = (garnishRefs.current[idx] ??= [])
                          const pos = list.findIndex((item) => item.el === el)
                          if (pos === -1) list.push({ el, g })
                          else list[pos] = { el, g }
                        }}
                        src={g.src}
                        alt=""
                        draggable={false}
                        referrerPolicy="no-referrer"
                        className="absolute h-auto pointer-events-none will-change-transform"
                        style={{
                          left: g.left,
                          top: g.top,
                          width: g.width,
                          transform: `translate3d(0,0,0) rotate(${g.rotate}deg)`,
                          backfaceVisibility: "hidden",
                        }}
                      />
                    ))}
                  </div>

                  {/* Left Editorial Typography & Working Order Action */}
                  <div className="relative z-10 h-full w-full flex items-center pl-[calc(var(--slant)+clamp(3.2rem,5.5vw,5.6rem))] pr-[38%]">
                    <div className="max-w-[500px]">
                      <div ref={(el) => { headingRefs.current[idx] = el }} className="will-change-transform">
                        <p
                          className="font-sans text-[12px] sm:text-[13px] font-medium tracking-[0.04em] flex items-center gap-2 mb-3"
                          style={{ color: theme.muted }}
                        >
                          <span className="tabular-nums">{pad2(idx + 1)}</span>
                          <span aria-hidden="true">·</span>
                          <span>{slide.kicker ?? "Wood-Fired Signature"}</span>
                        </p>

                        <h3 className="font-display text-[clamp(3.8rem,6.4vw,6.2rem)] font-black uppercase leading-[0.86] tracking-[-0.02em] [text-wrap:balance]">
                          <span className="block">{line1}</span>
                          {line2 && <span className="block">{line2}</span>}
                        </h3>
                      </div>

                      <div ref={(el) => { bodyRefs.current[idx] = el }} className="will-change-transform">
                        {slide.description && (
                          <p
                            className="mt-5 font-sans text-[15px] leading-[1.55] max-w-[38ch]"
                            style={{ color: theme.muted }}
                          >
                            {slide.description}
                          </p>
                        )}

                        {slide.toppings && slide.toppings.length > 0 && (
                          <p
                            className="mt-4 pt-3.5 border-t border-white/18 font-sans text-[12.5px] font-medium tracking-[0.015em]"
                            style={{ color: theme.text }}
                          >
                            {slide.toppings.join(" · ")}
                          </p>
                        )}

                        <button
                          type="button"
                          onClick={() => onAdd(idx)}
                          className="mt-6 inline-flex items-center gap-2.5 px-6 py-3 rounded-full font-display text-[16px] font-extrabold uppercase tracking-[0.09em] cursor-pointer shadow-[0_12px_28px_rgba(0,0,0,0.28)] transition-transform duration-150 hover:scale-[1.03] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-3"
                          style={{
                            backgroundColor: theme.btnBg,
                            color: theme.btnText,
                          }}
                        >
                          {qty > 0 ? (
                            <>
                              <Check className="w-4 h-4 stroke-[2.6]" />
                              <span className="tabular-nums">Added ({qty}) · {priceLabel}</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-4 h-4 stroke-[2.6]" />
                              <span className="tabular-nums">Add to Order · {priceLabel}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Oversized Rotating Wood-Fired Pizza Bleeding Off Right-Bottom Corner */}
                  <div
                    ref={(el) => {
                      pizzaRefs.current[idx] = el
                    }}
                    className="pointer-events-none absolute -right-[14%] -bottom-[20%] w-[clamp(480px,50vw,740px)] aspect-square rounded-full overflow-hidden shadow-[0_18px_36px_rgba(0,0,0,0.36)] will-change-transform"
                  >
                    <img
                      src={slide.image}
                      alt={slide.alt ?? slide.title}
                      draggable={false}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                      style={{
                        transform: `translate3d(0,0,0) scale(${slide.cropScale ?? 1.15})`,
                        backfaceVisibility: "hidden",
                      }}
                    />
                  </div>
                </article>
              )
            })}
          </div>

          {/* Slim Floating Bottom Index & Hairline Progress Bar */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-8 xl:px-14 pb-6 pt-12 bg-gradient-to-t from-black/28 via-black/10 to-transparent flex items-center justify-between gap-6">
            <nav aria-label="Featured pizza quick index" className="pointer-events-auto flex items-center gap-4">
              {slides.map((s, idx) => {
                const isActive = activeIndex === idx
                return (
                  <button
                    key={s.name}
                    type="button"
                    data-deck-jump="true"
                    onClick={() => jumpToPanel(idx)}
                    aria-label={`Jump to ${s.title}`}
                    aria-current={isActive ? "step" : undefined}
                    className={
                      "min-h-[38px] inline-flex items-center gap-1.5 font-sans text-[12px] cursor-pointer transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-[#f7f1e8] focus-visible:outline-offset-3 " +
                      (isActive
                        ? "font-semibold text-[#f7f1e8]"
                        : "font-normal text-white/62 hover:text-white")
                    }
                  >
                    <span className="tabular-nums">{pad2(idx + 1)}</span>
                    <span className="hidden xl:inline">{s.name.charAt(0) + s.name.slice(1).toLowerCase()}</span>
                  </button>
                )
              })}
            </nav>

            <div className="flex items-center gap-4 shrink-0">
              <div className="relative w-36 xl:w-48 h-[2px] bg-white/25 overflow-hidden rounded-full" aria-hidden="true">
                <div
                  ref={progressBarRef}
                  className="h-full w-full bg-[#f7f1e8] origin-left will-change-transform"
                  style={{ transform: reducedMotion ? "scaleX(1)" : "scaleX(0)" }}
                />
              </div>
              <span className="font-sans text-[12px] font-medium text-[#f7f1e8] tabular-nums">
                {pad2(activeIndex + 1)} / {pad2(slides.length)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE & TABLET: Bold Warm-Cream Intro + Smooth Horizontal Snap Rail */}
      <div className="lg:hidden w-full">
        <div className="bg-[#f5efe6] px-6 sm:px-10 pt-16 pb-12">
          <p className="font-sans text-[12px] font-medium tracking-[0.06em] text-[#7a4b4f] mb-3">
            Wood-Fired Signatures · Naples Style
          </p>
          <h2 className="font-display text-[clamp(3.2rem,13vw,5.2rem)] font-black uppercase leading-[0.84] tracking-[-0.02em] text-[#d10824]">
            <span className="block">Five Pizzas.</span>
            <span className="block">Zero Boring</span>
            <span className="block">Bites.</span>
          </h2>
          <p className="mt-4 font-sans text-[14px] leading-[1.52] text-[#4b3235] max-w-[38ch]">
            Slow-fermented 72-hour dough, volcanic San Marzano tomatoes, and fresh fior di latte baked at 485°C.
          </p>
        </div>

        <div className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {slides.map((slide, idx) => {
            const theme = getPanelTheme(slide, idx)
            const [line1, line2] = splitTitleLines(slide.title)
            const qty = quantities[idx] ?? 0
            const priceLabel = `$${(slide.price ?? 18).toFixed(0)}`

            return (
              <article
                key={slide.name}
                className="relative w-[86vw] sm:w-[70vw] shrink-0 snap-center min-h-[500px] overflow-hidden flex flex-col justify-between p-7 sm:p-9"
                style={{ backgroundColor: theme.bg, color: theme.text }}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background: `radial-gradient(75% 65% at 75% 80%, ${theme.glow} 0%, rgba(0,0,0,0) 72%)`,
                  }}
                />
                <div className="relative z-10">
                  <p className="font-sans text-[12px] font-medium flex items-center gap-2 mb-2.5" style={{ color: theme.muted }}>
                    <span className="tabular-nums">{pad2(idx + 1)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{slide.kicker ?? "Wood-Fired Signature"}</span>
                  </p>
                  <h3 className="font-display text-[clamp(2.8rem,10vw,4rem)] font-black uppercase leading-[0.86] tracking-[-0.02em]">
                    <span className="block">{line1}</span>
                    {line2 && <span className="block">{line2}</span>}
                  </h3>
                  {slide.description && (
                    <p className="mt-3.5 font-sans text-[13.5px] leading-[1.5] max-w-[34ch]" style={{ color: theme.muted }}>
                      {slide.description}
                    </p>
                  )}
                  {slide.toppings && slide.toppings.length > 0 && (
                    <p className="mt-3 pt-2.5 border-t border-white/18 font-sans text-[11.5px] font-medium" style={{ color: theme.text }}>
                      {slide.toppings.join(" · ")}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => onAdd(idx)}
                    className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-display text-[15px] font-extrabold uppercase tracking-[0.08em] cursor-pointer shadow-[0_10px_24px_rgba(0,0,0,0.28)] active:scale-[0.97]"
                    style={{ backgroundColor: theme.btnBg, color: theme.btnText }}
                  >
                    {qty > 0 ? (
                      <>
                        <Check className="w-4 h-4 stroke-[2.6]" />
                        <span className="tabular-nums">Added ({qty}) · {priceLabel}</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4 stroke-[2.6]" />
                        <span className="tabular-nums">Add to Order · {priceLabel}</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="pointer-events-none absolute -right-14 -bottom-16 w-[290px] sm:w-[340px] aspect-square rounded-full overflow-hidden shadow-[0_20px_48px_rgba(0,0,0,0.42)]">
                  <img
                    src={slide.image}
                    alt={slide.alt ?? slide.title}
                    draggable={false}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                    style={{ transform: `scale(${slide.cropScale ?? 1.15})` }}
                  />
                </div>
              </article>
            )
          })}
        </div>
      </div>

      {/* Smooth Color Bridge from Marinara Terracotta into Our Craft Hearth Espresso (#171110) */}
      <div
        aria-hidden="true"
        className="w-full h-24 sm:h-32"
        style={{
          background: "linear-gradient(180deg, #b93300 0%, #5c190c 48%, #171110 100%)",
        }}
      />
    </section>
  )
}
