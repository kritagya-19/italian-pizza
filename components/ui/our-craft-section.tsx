"use client"

import * as React from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import Pizza3DScene from "./pizza-3d-scene"

gsap.registerPlugin(ScrollTrigger)

export type CraftChapter = {
  id: string
  number: string
  label: string
  lines: [string, string]
  line: string
  stop: number
  /** Scroll range [start, end] for the smooth transition entering this chapter */
  enterRange?: [number, number]
  /** Chapter-matched warm radial halo illuminating behind the 3D Margherita */
  glow: string
}

const CRAFT_CHAPTERS: CraftChapter[] = [
  {
    id: "dough",
    number: "01",
    label: "Dough",
    lines: ["72-Hour", "Dough."],
    line: "Cold-rested Tipo 00 dough, airy and tender through every blister.",
    stop: 0.18,
    glow: "radial-gradient(52% 62% at 72% 52%, rgba(212, 158, 86, 0.25) 0%, rgba(112, 68, 28, 0.11) 46%, rgba(23, 17, 16, 0) 78%)",
  },
  {
    id: "sauce",
    number: "02",
    label: "Sauce",
    lines: ["San", "Marzano."],
    line: "Volcanic DOP plum tomatoes, crushed raw with sweet basil and salt.",
    stop: 0.40,
    enterRange: [0.25, 0.39],
    glow: "radial-gradient(52% 62% at 72% 52%, rgba(202, 52, 34, 0.28) 0%, rgba(108, 24, 18, 0.12) 48%, rgba(23, 17, 16, 0) 78%)",
  },
  {
    id: "cheese",
    number: "03",
    label: "Cheese",
    lines: ["Fior di", "Latte."],
    line: "Whole-milk mozzarella pulled fresh daily and torn generously by hand.",
    stop: 0.62,
    enterRange: [0.47, 0.61],
    glow: "radial-gradient(52% 62% at 72% 52%, rgba(228, 194, 134, 0.23) 0%, rgba(124, 92, 48, 0.10) 48%, rgba(23, 17, 16, 0) 78%)",
  },
  {
    id: "fire",
    number: "04",
    label: "Fire",
    lines: ["485°C", "Wood Fire."],
    line: "Ninety seconds directly on glowing oak stone inside our brick dome.",
    stop: 0.82,
    enterRange: [0.68, 0.81],
    glow: "radial-gradient(54% 64% at 72% 52%, rgba(232, 102, 28, 0.30) 0%, rgba(132, 40, 14, 0.14) 48%, rgba(23, 17, 16, 0) 78%)",
  },
]

// Exact midpoints synced 1:1 with Pizza3DScene keyframes (0.18 / 0.40 / 0.62 / 0.82)
const CHAPTER_THRESHOLDS = [0.29, 0.51, 0.72]

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const k = clamp01((x - edge0) / Math.max(0.0001, edge1 - edge0))
  return k * k * (3 - 2 * k)
}

export type OurCraftSectionProps = {
  brand?: string
  totalItems?: number
  onOrder: () => void
  onBackToTop: () => void
}

export default function OurCraftSection(_props: OurCraftSectionProps) {
  const trackRef = React.useRef<HTMLDivElement | null>(null)
  const progressLineRef = React.useRef<HTMLDivElement | null>(null)

  const glowLayerRefs = React.useRef<(HTMLDivElement | null)[]>([])
  const numSlotRefs = React.useRef<(HTMLSpanElement | null)[]>([])
  const chapterSlotRefs = React.useRef<(HTMLDivElement | null)[]>([])
  const line1Refs = React.useRef<(HTMLSpanElement | null)[]>([])
  const line2Refs = React.useRef<(HTMLSpanElement | null)[]>([])
  const descRefs = React.useRef<(HTMLParagraphElement | null)[]>([])

  const scrollProgressRef = React.useRef(0)
  const activeChapterRef = React.useRef(0)
  const jumpTweenRef = React.useRef<gsap.core.Tween | null>(null)
  const isJumpingRef = React.useRef(false)
  const reducedMotionRef = React.useRef(false)

  const [activeChapter, setActiveChapter] = React.useState(0)

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    reducedMotionRef.current = mq.matches
    const onChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches
    }
    mq.addEventListener("change", onChange)
    return () => mq.removeEventListener("change", onChange)
  }, [])

  const syncVisuals = React.useCallback((pRaw: number) => {
    const p = clamp01(pRaw)
    const still = reducedMotionRef.current
    scrollProgressRef.current = p

    // 1. Hairline GSAP-scrubbed progress bar
    if (progressLineRef.current) {
      progressLineRef.current.style.transform = `scaleX(${p.toFixed(4)})`
    }

    // 2. Active chapter state (strictly aligned with 3D keyframes)
    let next = 0
    if (p >= CHAPTER_THRESHOLDS[2]) next = 3
    else if (p >= CHAPTER_THRESHOLDS[1]) next = 2
    else if (p >= CHAPTER_THRESHOLDS[0]) next = 1

    if (activeChapterRef.current !== next) {
      activeChapterRef.current = next
      setActiveChapter(next)
    }

    // 3. Continuous smooth transition weights per chapter
    const enterW = CRAFT_CHAPTERS.map((ch, idx) => {
      if (idx === 0 || !ch.enterRange) return 1
      const [start, end] = ch.enterRange
      if (still) return p >= (start + end) * 0.5 ? 1 : 0
      return smoothstep(start, end, p)
    })

    for (let i = 0; i < CRAFT_CHAPTERS.length; i++) {
      const wIn = enterW[i]
      const wOut = i < CRAFT_CHAPTERS.length - 1 ? enterW[i + 1] : 0
      const activeWeight = i === 0 ? 1 - wOut : wIn * (1 - wOut)

      // Chapter-reactive warm hearth glow (GPU opacity only)
      const glowEl = glowLayerRefs.current[i]
      if (glowEl) glowEl.style.opacity = activeWeight.toFixed(3)

      const slotEl = chapterSlotRefs.current[i]
      const numEl = numSlotRefs.current[i]
      const l1El = line1Refs.current[i]
      const l2El = line2Refs.current[i]
      const descEl = descRefs.current[i]

      if (slotEl) {
        slotEl.style.visibility = activeWeight > 0.004 ? "visible" : "hidden"
        slotEl.style.pointerEvents = i === next ? "auto" : "none"
      }

      if (still) {
        const op = i === next ? "1" : "0"
        if (numEl) {
          numEl.style.opacity = op
          numEl.style.transform = "translate3d(0,0%,0)"
        }
        if (l1El) {
          l1El.style.opacity = op
          l1El.style.transform = "translate3d(0,0%,0)"
        }
        if (l2El) {
          l2El.style.opacity = op
          l2El.style.transform = "translate3d(0,0%,0)"
        }
        if (descEl) {
          descEl.style.opacity = op
          descEl.style.transform = "translate3d(0,0px,0)"
        }
      } else {
        // Masked cinema title sweep: numeral + line 1 lead, line 2 trails smoothly, poetic one-liner settles last
        const numIn = i === 0 ? 1 : smoothstep(0.05, 0.72, wIn)
        const numOut = smoothstep(0.0, 0.62, wOut)

        const l1In = i === 0 ? 1 : smoothstep(0.10, 0.80, wIn)
        const l1Out = smoothstep(0.04, 0.70, wOut)

        const l2In = i === 0 ? 1 : smoothstep(0.20, 0.90, wIn)
        const l2Out = smoothstep(0.12, 0.80, wOut)

        const dIn = i === 0 ? 1 : smoothstep(0.32, 1.0, wIn)
        const dOut = smoothstep(0.06, 0.68, wOut)

        if (numEl) {
          const yPct = (1 - numIn) * 108 - numOut * 108
          numEl.style.opacity = (numIn * (1 - numOut)).toFixed(3)
          numEl.style.transform = `translate3d(0,${yPct.toFixed(2)}%,0)`
        }

        if (l1El) {
          const yPct = (1 - l1In) * 108 - l1Out * 108
          l1El.style.opacity = (smoothstep(0.0, 0.45, l1In) * (1 - smoothstep(0.35, 1.0, l1Out))).toFixed(3)
          l1El.style.transform = `translate3d(0,${yPct.toFixed(2)}%,0)`
        }

        if (l2El) {
          const yPct = (1 - l2In) * 108 - l2Out * 108
          l2El.style.opacity = (smoothstep(0.0, 0.45, l2In) * (1 - smoothstep(0.35, 1.0, l2Out))).toFixed(3)
          l2El.style.transform = `translate3d(0,${yPct.toFixed(2)}%,0)`
        }

        if (descEl) {
          const yPx = (1 - dIn) * 24 - dOut * 18
          descEl.style.opacity = (dIn * (1 - dOut)).toFixed(3)
          descEl.style.transform = `translate3d(0,${yPx.toFixed(2)}px,0)`
        }
      }
    }
  }, [])

  React.useEffect(() => {
    const track = trackRef.current
    if (!track) return

    const cancelJump = (e?: Event) => {
      if (e?.target instanceof Element && e.target.closest("[data-craft-jump]")) {
        return
      }
      if (jumpTweenRef.current) {
        jumpTweenRef.current.kill()
        jumpTweenRef.current = null
      }
      isJumpingRef.current = false
    }

    const ctx = gsap.context(() => {
      const st = ScrollTrigger.create({
        trigger: track,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.4,
        onUpdate: (self) => {
          if (!isJumpingRef.current) syncVisuals(self.progress)
        },
        onRefresh: (self) => {
          syncVisuals(self.progress)
        },
      })
      syncVisuals(st.progress)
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
  }, [syncVisuals])

  const jumpToChapter = React.useCallback(
    (index: number) => {
      const track = trackRef.current
      const target = CRAFT_CHAPTERS[index]
      if (!track || !target) return

      const rect = track.getBoundingClientRect()
      const trackTop = window.scrollY + rect.top
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight)
      const targetY = trackTop + scrollable * target.stop

      if (jumpTweenRef.current) {
        jumpTweenRef.current.kill()
        jumpTweenRef.current = null
      }

      if (reducedMotionRef.current) {
        isJumpingRef.current = false
        window.scrollTo({ top: targetY, behavior: "auto" })
        syncVisuals(target.stop)
        return
      }

      const startY = window.scrollY
      const dist = Math.abs(targetY - startY) / scrollable
      const duration = Math.min(0.95, Math.max(0.42, 0.34 + dist * 0.65))

      isJumpingRef.current = true
      const proxy = { y: startY }
      jumpTweenRef.current = gsap.to(proxy, {
        y: targetY,
        duration,
        ease: "power3.inOut",
        onUpdate: () => {
          window.scrollTo(0, proxy.y)
          const pNorm = clamp01((proxy.y - trackTop) / scrollable)
          syncVisuals(pNorm)
        },
        onComplete: () => {
          window.scrollTo(0, targetY)
          syncVisuals(target.stop)
          jumpTweenRef.current = null
          isJumpingRef.current = false
        },
      })
    },
    [syncVisuals]
  )

  return (
    <section
      id="our-craft"
      className="relative z-10 w-full text-[#f5efe6] overflow-x-clip"
      style={{ backgroundColor: "#171110" }}
      aria-labelledby="our-craft-heading"
    >
      <h2 id="our-craft-heading" className="sr-only">
        Our Craft
      </h2>

      {/* Pinned Minimal Cinema Track — Monumental Typography Left, Exploded 3D Margherita Right */}
      <div ref={trackRef} className="relative w-full h-[430svh]">
        <div className="sticky top-0 w-full h-[100svh] flex flex-col lg:block overflow-hidden">
          {/* Chapter-reactive warm ambient hearth glow layers (GPU opacity only) */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
            {CRAFT_CHAPTERS.map((chapter, idx) => (
              <div
                key={"glow-" + chapter.id}
                ref={(el) => {
                  glowLayerRefs.current[idx] = el
                }}
                className="absolute inset-0 will-change-[opacity]"
                style={{
                  background: chapter.glow,
                  opacity: idx === 0 ? 1 : 0,
                }}
              />
            ))}
          </div>

          {/* Subtle cinema edge vignette */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0"
            style={{
              background:
                "radial-gradient(112% 96% at 50% 50%, rgba(0,0,0,0) 56%, rgba(8,5,4,0.48) 100%)",
            }}
          />

          {/* Exploded 3D Margherita Stage */}
          <div className="relative lg:absolute lg:inset-0 h-[40svh] sm:h-[44svh] lg:h-full w-full shrink-0 pointer-events-none z-0">
            <Pizza3DScene
              scrollProgressRef={scrollProgressRef}
              fallbackImage="/src/assets/images/pizza_margherita_topdown_1797847361751.jpg"
              className="w-full h-full"
            />
          </div>

          {/* Minimal Monumental Left Editorial Column — Pure Scale, Masked GSAP Motion, Zero Clutter */}
          <div className="relative z-10 flex-1 min-h-0 lg:flex-none lg:h-full w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 xl:px-20 flex flex-col justify-center lg:py-0 pb-8 lg:pb-0 pointer-events-none">
            <div className="w-full lg:w-[46%] lg:max-w-[560px] pointer-events-auto">
              {/* Quiet Eyebrow + Masked Giant Counter */}
              <div className="flex items-center gap-3 mb-5 sm:mb-7">
                <span aria-hidden="true" className="w-8 h-[1px] bg-[#e8b87d]/80" />
                <span className="font-sans text-[12px] sm:text-[13px] font-semibold tracking-[0.18em] uppercase text-[#f5efe6]/70">
                  Our Craft
                </span>
              </div>

              <div className="flex items-baseline gap-3 mb-3 sm:mb-4" aria-live="polite">
                <div className="relative h-[1.02em] w-[2.15ch] overflow-hidden font-display text-[clamp(3.2rem,5.2vw,4.7rem)] font-black leading-none tabular-nums text-[#e8b87d]">
                  {CRAFT_CHAPTERS.map((chapter, idx) => (
                    <span
                      key={"num-" + chapter.id}
                      ref={(el) => {
                        numSlotRefs.current[idx] = el
                      }}
                      className="absolute left-0 top-0 block will-change-transform"
                      style={{
                        opacity: idx === 0 ? 1 : 0,
                        transform: "translate3d(0,0%,0)",
                      }}
                    >
                      {chapter.number}
                    </span>
                  ))}
                </div>
                <span className="font-display text-[clamp(1.2rem,1.9vw,1.65rem)] font-bold text-white/30 tabular-nums leading-none">
                  / 04
                </span>
              </div>

              {/* Monumental Masked Display Headline + Single Poetic Sentence */}
              <div className="relative h-[220px] sm:h-[260px] lg:h-[clamp(245px,36svh,315px)]">
                {CRAFT_CHAPTERS.map((chapter, idx) => (
                  <div
                    key={chapter.id}
                    ref={(el) => {
                      chapterSlotRefs.current[idx] = el
                    }}
                    aria-hidden={activeChapter !== idx}
                    className="absolute inset-0 flex flex-col justify-start"
                    style={{
                      visibility: idx === 0 ? "visible" : "hidden",
                    }}
                  >
                    <h3 className="font-display text-[clamp(2.9rem,6.4vw,6.2rem)] font-black uppercase leading-[0.84] tracking-[-0.025em] text-[#f5efe6]">
                      <span className="block overflow-hidden pb-[0.04em]">
                        <span
                          ref={(el) => {
                            line1Refs.current[idx] = el
                          }}
                          className="block will-change-transform"
                          style={{
                            opacity: idx === 0 ? 1 : 0,
                            transform: "translate3d(0,0%,0)",
                          }}
                        >
                          {chapter.lines[0]}
                        </span>
                      </span>
                      <span className="block overflow-hidden pb-[0.06em]">
                        <span
                          ref={(el) => {
                            line2Refs.current[idx] = el
                          }}
                          className="block will-change-transform"
                          style={{
                            opacity: idx === 0 ? 1 : 0,
                            transform: "translate3d(0,0%,0)",
                          }}
                        >
                          {chapter.lines[1]}
                        </span>
                      </span>
                    </h3>

                    <p
                      ref={(el) => {
                        descRefs.current[idx] = el
                      }}
                      className="mt-5 sm:mt-7 font-sans text-[15px] sm:text-[17px] leading-[1.52] text-[#f5efe6]/74 max-w-[34ch] will-change-transform"
                      style={{
                        opacity: idx === 0 ? 1 : 0,
                        transform: "translate3d(0,0px,0)",
                      }}
                    >
                      {chapter.line}
                    </p>
                  </div>
                ))}
              </div>

              {/* Single Hairline Scroll Progress Bar + Whisper-Quiet Clickable Chapter Steps */}
              <div className="mt-4 sm:mt-6 w-full max-w-[380px]">
                <div className="relative w-full h-[2px] bg-white/16 overflow-hidden rounded-full" aria-hidden="true">
                  <div
                    ref={progressLineRef}
                    className="h-full w-full bg-[#e8b87d] origin-left will-change-transform"
                    style={{ transform: "scaleX(0)" }}
                  />
                </div>

                <nav aria-label="Pizza craft chapters" className="mt-2.5 flex items-center justify-between gap-2">
                  {CRAFT_CHAPTERS.map((chapter, idx) => {
                    const isActive = activeChapter === idx
                    return (
                      <button
                        key={"jump-" + chapter.id}
                        type="button"
                        data-craft-jump="true"
                        onClick={() => jumpToChapter(idx)}
                        aria-current={isActive ? "step" : undefined}
                        className={
                          "min-h-[40px] px-1 inline-flex items-center gap-1.5 font-sans text-[12px] sm:text-[13px] cursor-pointer whitespace-nowrap transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-[#e8b87d] focus-visible:outline-offset-3 " +
                          (isActive
                            ? "font-semibold text-[#e8b87d]"
                            : "font-normal text-white/44 hover:text-[#f5efe6]/90")
                        }
                      >
                        <span className="tabular-nums">{chapter.number}</span>
                        <span className="hidden sm:inline">{chapter.label}</span>
                      </button>
                    )
                  })}
                </nav>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
