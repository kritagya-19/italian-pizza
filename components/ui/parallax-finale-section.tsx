"use client"

import * as React from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { ArrowUp, Flame, ShoppingBag } from "lucide-react"

gsap.registerPlugin(ScrollTrigger)

export type ParallaxFinaleSectionProps = {
  brand?: string
  totalItems: number
  onOpenOrder: () => void
  onBackToTop: () => void
}

const FINALE_PIZZAS = {
  center: {
    image: "/src/assets/images/finale_ember_pizza_1798135095959.jpg",
    alt: "Artisan wood-fired pepperoni pizza with blistered crust, melted fior di latte, chili oil, and fresh basil",
    cropScale: 1.18,
    baseRotX: 8,
    baseRotY: -4,
    baseRotZ: -3,
  },
  leftPesto: {
    image: "/src/assets/images/pizza_pesto_topdown_1797847363232.jpg",
    alt: "Wood-fired basil pesto pizza tilted in dramatic 3D perspective on the upper left",
    cropScale: 1.14,
    baseRotX: 24,
    baseRotY: 26,
    baseRotZ: -18,
  },
  rightTruffle: {
    image: "/src/assets/images/pizza_truffle_topdown_1797847363633.jpg",
    alt: "Wood-fired black truffle mushroom pizza tilted in dramatic 3D perspective on the lower right",
    cropScale: 1.16,
    baseRotX: -18,
    baseRotY: -24,
    baseRotZ: 22,
  },
} as const

type FloatingGarnish = {
  src: string
  className: string
  baseRotate: number
  /** Pointer parallax depth multiplier (higher = closer foreground) */
  pointerDepth: number
  /** Vertical ScrollTrigger parallax travel in px */
  scrollY: number
  scrollRotate: number
}

const FLOATING_GARNISHES: FloatingGarnish[] = [
  {
    src: "/src/assets/images/garnish_basil_leaf.png",
    className: "left-[16%] sm:left-[22%] lg:left-[24%] top-[24%] w-[clamp(52px,5.2vw,84px)]",
    baseRotate: -26,
    pointerDepth: 1.9,
    scrollY: -84,
    scrollRotate: 22,
  },
  {
    src: "/src/assets/images/garnish_chili_slice.png",
    className: "right-[8%] sm:right-[14%] lg:right-[16%] top-[20%] w-[clamp(42px,4vw,66px)]",
    baseRotate: 32,
    pointerDepth: 2.3,
    scrollY: -108,
    scrollRotate: -36,
  },
  {
    src: "/src/assets/images/garnish_tomato_half.png",
    className: "left-[6%] sm:left-[12%] lg:left-[14%] bottom-[22%] w-[clamp(50px,4.8vw,78px)]",
    baseRotate: 18,
    pointerDepth: 1.4,
    scrollY: -56,
    scrollRotate: -18,
  },
  {
    src: "/src/assets/images/garnish_basil_sprig.png",
    className: "right-[18%] sm:right-[22%] lg:right-[23%] bottom-[20%] w-[clamp(54px,5.2vw,84px)]",
    baseRotate: 14,
    pointerDepth: 2.0,
    scrollY: -92,
    scrollRotate: 24,
  },
  {
    src: "/src/assets/images/garnish_truffle_slice.png",
    className: "hidden md:block right-[26%] top-[14%] w-[clamp(44px,4vw,62px)]",
    baseRotate: -18,
    pointerDepth: 1.15,
    scrollY: -46,
    scrollRotate: 28,
  },
]

function SculptedPizzaDisc({
  src,
  alt,
  cropScale,
  rimOffsetX,
  rimOffsetY,
  rimColor,
  sheenRef,
  dimOverlay = 0,
  failed,
  onError,
  brand,
}: {
  src: string
  alt: string
  cropScale: number
  rimOffsetX: number
  rimOffsetY: number
  rimColor: string
  sheenRef?: React.RefObject<HTMLDivElement | null>
  dimOverlay?: number
  failed: boolean
  onError: () => void
  brand: string
}) {
  return (
    <div className="relative w-full h-full rounded-full" style={{ transformStyle: "preserve-3d" }}>
      {/* Sculpted 3D thickness rim underneath the pizza so steep angles read solid, not flat */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full"
        style={{
          background: rimColor,
          transform: `translate3d(${rimOffsetX}px, ${rimOffsetY}px, -18px)`,
          boxShadow: "0 44px 100px rgba(0, 0, 0, 0.82)",
        }}
      />

      {/* Second thinner crust thickness layer for crisp bevel depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full"
        style={{
          background: "linear-gradient(155deg, #5e391b 0%, #2b180c 60%, #140b07 100%)",
          transform: `translate3d(${(rimOffsetX * 0.5).toFixed(1)}px, ${(rimOffsetY * 0.5).toFixed(1)}px, -9px)`,
        }}
      />

      {/* Top photographic wood-fired face */}
      <div className="relative w-full h-full rounded-full overflow-hidden border border-[#e8b87d]/24 bg-[#231815]">
        {failed ? (
          <div className="w-full h-full flex flex-col items-center justify-center bg-[#261a16] text-[#f5efe6]/85 px-4 text-center">
            <Flame className="w-8 h-8 text-[#e8b87d] mb-2" />
            <span className="font-display text-xl font-black uppercase tracking-[0.06em]">
              {brand}
            </span>
          </div>
        ) : (
          <img
            src={src}
            alt={alt}
            draggable={false}
            referrerPolicy="no-referrer"
            onError={onError}
            className="w-full h-full object-cover select-none"
            style={{ transform: `scale(${cropScale})` }}
          />
        )}

        {/* Optional subtle atmospheric recess shading on background flank pizzas */}
        {dimOverlay > 0 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full"
            style={{ backgroundColor: `rgba(18, 11, 9, ${dimOverlay})` }}
          />
        )}

        {/* Dynamic amber-light specular sheen drifting smoothly on hero tilt */}
        {sheenRef && (
          <div
            ref={sheenRef}
            aria-hidden="true"
            className="pointer-events-none absolute -inset-[35%] rounded-full will-change-transform"
            style={{
              background:
                "radial-gradient(circle at 50% 50%, rgba(255, 226, 178, 0.24) 0%, rgba(255, 198, 128, 0.08) 28%, rgba(0, 0, 0, 0) 60%)",
              opacity: 0,
              mixBlendMode: "screen",
            }}
          />
        )}
      </div>
    </div>
  )
}

export default function ParallaxFinaleSection({
  brand = "NAPOLI FUOCO",
  totalItems,
  onOpenOrder,
  onBackToTop,
}: ParallaxFinaleSectionProps) {
  const sectionRef = React.useRef<HTMLElement | null>(null)
  const stageRef = React.useRef<HTMLDivElement | null>(null)
  const ringOuterRef = React.useRef<HTMLDivElement | null>(null)
  const ringInnerRef = React.useRef<HTMLDivElement | null>(null)
  const glowRef = React.useRef<HTMLDivElement | null>(null)
  const headlineRef = React.useRef<HTMLDivElement | null>(null)
  const line1Ref = React.useRef<HTMLSpanElement | null>(null)
  const line2Ref = React.useRef<HTMLSpanElement | null>(null)
  const copyRef = React.useRef<HTMLParagraphElement | null>(null)

  const pizzaCenterScrollRef = React.useRef<HTMLDivElement | null>(null)
  const pizzaCenterTiltRef = React.useRef<HTMLDivElement | null>(null)
  const pizzaLeftScrollRef = React.useRef<HTMLDivElement | null>(null)
  const pizzaLeftTiltRef = React.useRef<HTMLDivElement | null>(null)
  const pizzaRightScrollRef = React.useRef<HTMLDivElement | null>(null)
  const pizzaRightTiltRef = React.useRef<HTMLDivElement | null>(null)

  const sheenRef = React.useRef<HTMLDivElement | null>(null)
  const garnishScrollRefs = React.useRef<(HTMLDivElement | null)[]>([])
  const garnishTiltRefs = React.useRef<(HTMLImageElement | null)[]>([])

  const [failedMap, setFailedMap] = React.useState<Record<string, boolean>>({})

  // GSAP ScrollTrigger multi-plane depth parallax across all 3 angled pizzas + headline + garnishes
  React.useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduced) return

    const ctx = gsap.context(() => {
      if (line1Ref.current && line2Ref.current) {
        gsap.fromTo(
          [line1Ref.current, line2Ref.current],
          { yPercent: 108, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.9,
            ease: "power3.out",
            stagger: 0.12,
            scrollTrigger: {
              trigger: section,
              start: "top 72%",
              toggleActions: "play none none reverse",
            },
          }
        )
      }

      if (copyRef.current) {
        gsap.fromTo(
          copyRef.current,
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            ease: "power2.out",
            scrollTrigger: {
              trigger: section,
              start: "top 66%",
              toggleActions: "play none none reverse",
            },
          }
        )
      }

      // 1. Giant Center Hero Pizza — rises and subtly twists
      if (pizzaCenterScrollRef.current) {
        gsap.fromTo(
          pizzaCenterScrollRef.current,
          { scale: 0.85, y: 66, rotation: -12 },
          {
            scale: 1.02,
            y: -22,
            rotation: 5,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.55,
            },
          }
        )
      }

      // 2. Upper-Left Angled Pesto Pizza — deeper slower drift & counter-angle sweep
      if (pizzaLeftScrollRef.current) {
        gsap.fromTo(
          pizzaLeftScrollRef.current,
          { y: 92, x: -24, rotation: -16, scale: 0.88 },
          {
            y: -58,
            x: 16,
            rotation: 10,
            scale: 1.0,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.65,
            },
          }
        )
      }

      // 3. Lower-Right Angled Truffle Pizza — faster foreground lift & opposite sweep
      if (pizzaRightScrollRef.current) {
        gsap.fromTo(
          pizzaRightScrollRef.current,
          { y: 120, x: 28, rotation: 20, scale: 0.9 },
          {
            y: -86,
            x: -18,
            rotation: -12,
            scale: 1.06,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.48,
            },
          }
        )
      }

      // Background concentric rings & headline counter-drift
      if (ringOuterRef.current) {
        gsap.fromTo(
          ringOuterRef.current,
          { y: 42, scale: 0.94 },
          {
            y: -42,
            scale: 1.06,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.5,
            },
          }
        )
      }

      if (ringInnerRef.current) {
        gsap.fromTo(
          ringInnerRef.current,
          { y: 24, scale: 0.96 },
          {
            y: -28,
            scale: 1.04,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.5,
            },
          }
        )
      }

      if (headlineRef.current) {
        gsap.fromTo(
          headlineRef.current,
          { y: 34 },
          {
            y: -36,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.6,
            },
          }
        )
      }

      if (glowRef.current) {
        gsap.fromTo(
          glowRef.current,
          { scale: 0.9, opacity: 0.72 },
          {
            scale: 1.12,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.6,
            },
          }
        )
      }

      FLOATING_GARNISHES.forEach((g, idx) => {
        const el = garnishScrollRefs.current[idx]
        if (!el) return
        gsap.fromTo(
          el,
          { y: -g.scrollY * 0.45, rotation: g.baseRotate - g.scrollRotate * 0.4 },
          {
            y: g.scrollY * 0.55,
            rotation: g.baseRotate + g.scrollRotate * 0.6,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.5,
            },
          }
        )
      })
    }, section)

    return () => ctx.revert()
  }, [])

  // Interactive damped 3D pointer tilt acting independently on all 3 improperly-angled pizzas
  React.useEffect(() => {
    const stage = stageRef.current
    const cTilt = pizzaCenterTiltRef.current
    const lTilt = pizzaLeftTiltRef.current
    const rTilt = pizzaRightTiltRef.current
    if (!stage || !cTilt) return

    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (!canHover || reduced) return

    // Seed each pizza's sculptural off-axis 3D resting angle
    gsap.set(cTilt, {
      rotationX: FINALE_PIZZAS.center.baseRotX,
      rotationY: FINALE_PIZZAS.center.baseRotY,
      rotationZ: FINALE_PIZZAS.center.baseRotZ,
    })
    if (lTilt) {
      gsap.set(lTilt, {
        rotationX: FINALE_PIZZAS.leftPesto.baseRotX,
        rotationY: FINALE_PIZZAS.leftPesto.baseRotY,
        rotationZ: FINALE_PIZZAS.leftPesto.baseRotZ,
      })
    }
    if (rTilt) {
      gsap.set(rTilt, {
        rotationX: FINALE_PIZZAS.rightTruffle.baseRotX,
        rotationY: FINALE_PIZZAS.rightTruffle.baseRotY,
        rotationZ: FINALE_PIZZAS.rightTruffle.baseRotZ,
      })
    }

    const cRx = gsap.quickTo(cTilt, "rotationX", { duration: 0.65, ease: "power3.out" })
    const cRy = gsap.quickTo(cTilt, "rotationY", { duration: 0.65, ease: "power3.out" })
    const cPx = gsap.quickTo(cTilt, "x", { duration: 0.7, ease: "power3.out" })
    const cPy = gsap.quickTo(cTilt, "y", { duration: 0.7, ease: "power3.out" })

    const lRx = lTilt ? gsap.quickTo(lTilt, "rotationX", { duration: 0.85, ease: "power3.out" }) : null
    const lRy = lTilt ? gsap.quickTo(lTilt, "rotationY", { duration: 0.85, ease: "power3.out" }) : null
    const lPx = lTilt ? gsap.quickTo(lTilt, "x", { duration: 0.9, ease: "power3.out" }) : null
    const lPy = lTilt ? gsap.quickTo(lTilt, "y", { duration: 0.9, ease: "power3.out" }) : null

    const rRx = rTilt ? gsap.quickTo(rTilt, "rotationX", { duration: 0.55, ease: "power3.out" }) : null
    const rRy = rTilt ? gsap.quickTo(rTilt, "rotationY", { duration: 0.55, ease: "power3.out" }) : null
    const rPx = rTilt ? gsap.quickTo(rTilt, "x", { duration: 0.58, ease: "power3.out" }) : null
    const rPy = rTilt ? gsap.quickTo(rTilt, "y", { duration: 0.58, ease: "power3.out" }) : null

    const sheenX = sheenRef.current
      ? gsap.quickTo(sheenRef.current, "xPercent", { duration: 0.65, ease: "power3.out" })
      : null
    const sheenY = sheenRef.current
      ? gsap.quickTo(sheenRef.current, "yPercent", { duration: 0.65, ease: "power3.out" })
      : null
    const sheenOp = sheenRef.current
      ? gsap.quickTo(sheenRef.current, "opacity", { duration: 0.4, ease: "power2.out" })
      : null

    const ringOutX = ringOuterRef.current
      ? gsap.quickTo(ringOuterRef.current, "x", { duration: 0.9, ease: "power3.out" })
      : null

    const garnishTweens = FLOATING_GARNISHES.map((_, idx) => {
      const el = garnishTiltRefs.current[idx]
      if (!el) return null
      return {
        x: gsap.quickTo(el, "x", { duration: 0.75, ease: "power3.out" }),
        y: gsap.quickTo(el, "y", { duration: 0.75, ease: "power3.out" }),
      }
    })

    const onMove = (e: PointerEvent) => {
      const rect = stage.getBoundingClientRect()
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1
      const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1

      // Center hero pizza tilts smoothly around its sculpted base angle
      cRy(FINALE_PIZZAS.center.baseRotY + nx * 10)
      cRx(FINALE_PIZZAS.center.baseRotX - ny * 10)
      cPx(nx * 14)
      cPy(ny * 10)

      // Upper-left pesto pizza moves deeper (slower offset, opposite axis accent)
      if (lRx && lRy && lPx && lPy) {
        lRy(FINALE_PIZZAS.leftPesto.baseRotY + nx * 8)
        lRx(FINALE_PIZZAS.leftPesto.baseRotX - ny * 8)
        lPx(-nx * 10)
        lPy(-ny * 8)
      }

      // Lower-right truffle pizza sits closer foreground (stronger lively parallax)
      if (rRx && rRy && rPx && rPy) {
        rRy(FINALE_PIZZAS.rightTruffle.baseRotY + nx * 13)
        rRx(FINALE_PIZZAS.rightTruffle.baseRotX - ny * 12)
        rPx(nx * 24)
        rPy(ny * 18)
      }

      if (sheenX && sheenY && sheenOp) {
        sheenX(nx * 32)
        sheenY(ny * 32)
        sheenOp(0.55)
      }

      if (ringOutX) ringOutX(-nx * 18)

      garnishTweens.forEach((tw, idx) => {
        if (!tw) return
        const d = FLOATING_GARNISHES[idx].pointerDepth
        tw.x(nx * 18 * d)
        tw.y(ny * 14 * d)
      })
    }

    const onLeave = () => {
      cRx(FINALE_PIZZAS.center.baseRotX)
      cRy(FINALE_PIZZAS.center.baseRotY)
      cPx(0)
      cPy(0)
      if (lRx && lRy && lPx && lPy) {
        lRx(FINALE_PIZZAS.leftPesto.baseRotX)
        lRy(FINALE_PIZZAS.leftPesto.baseRotY)
        lPx(0)
        lPy(0)
      }
      if (rRx && rRy && rPx && rPy) {
        rRx(FINALE_PIZZAS.rightTruffle.baseRotX)
        rRy(FINALE_PIZZAS.rightTruffle.baseRotY)
        rPx(0)
        rPy(0)
      }
      if (sheenOp) sheenOp(0)
      if (ringOutX) ringOutX(0)
      garnishTweens.forEach((tw) => {
        if (!tw) return
        tw.x(0)
        tw.y(0)
      })
    }

    stage.addEventListener("pointermove", onMove, { passive: true })
    stage.addEventListener("pointerleave", onLeave, { passive: true })

    return () => {
      stage.removeEventListener("pointermove", onMove)
      stage.removeEventListener("pointerleave", onLeave)
    }
  }, [])

  const scrollToSection = React.useCallback((id: string) => {
    const target = document.getElementById(id)
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" })
  }, [])

  return (
    <section
      id="finale"
      ref={sectionRef}
      aria-labelledby="finale-heading"
      className="relative z-10 w-full bg-[#171110] text-[#f5efe6] overflow-x-clip"
    >
      {/* Interactive Full-Viewport 3D Parallax Trio Stage */}
      <div
        ref={stageRef}
        className="relative w-full min-h-[100svh] max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 xl:px-20 pt-20 sm:pt-24 lg:pt-28 pb-16 sm:pb-24 flex flex-col items-center justify-center"
        style={{ perspective: "1500px" }}
      >
        {/* Warm brick-oven amber ambient spotlight */}
        <div
          ref={glowRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 will-change-transform"
          style={{
            background:
              "radial-gradient(50% 52% at 50% 54%, rgba(218, 114, 34, 0.28) 0%, rgba(128, 42, 16, 0.14) 44%, rgba(23, 17, 16, 0) 76%)",
          }}
        />

        {/* Concentric architectural oven-stone rings */}
        <div
          ref={ringOuterRef}
          aria-hidden="true"
          className="pointer-events-none absolute w-[min(92vw,780px)] aspect-square rounded-full border border-white/[0.06] will-change-transform"
        />
        <div
          ref={ringInnerRef}
          aria-hidden="true"
          className="pointer-events-none absolute w-[min(78vw,640px)] aspect-square rounded-full border border-[#e8b87d]/[0.11] will-change-transform"
        />

        {/* Floating multi-depth botanical garnish cutouts */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden z-20">
          {FLOATING_GARNISHES.map((g, idx) => (
            <div
              key={g.src + idx}
              ref={(el) => {
                garnishScrollRefs.current[idx] = el
              }}
              className={`absolute will-change-transform ${g.className}`}
            >
              <img
                ref={(el) => {
                  garnishTiltRefs.current[idx] = el
                }}
                src={g.src}
                alt=""
                draggable={false}
                referrerPolicy="no-referrer"
                className="w-full h-auto select-none will-change-transform"
              />
            </div>
          ))}
        </div>

        {/* Centered Headline Plane */}
        <div
          ref={headlineRef}
          className="relative z-30 flex flex-col items-center text-center mb-6 sm:mb-8 will-change-transform"
        >
          <div className="flex items-center gap-3 mb-3 sm:mb-4">
            <span aria-hidden="true" className="w-7 h-[1px] bg-[#e8b87d]/80" />
            <p className="font-sans text-[12px] sm:text-[13px] font-semibold tracking-[0.18em] uppercase text-[#e8b87d]">
              {brand} · 485°C Oak Dome
            </p>
            <span aria-hidden="true" className="w-7 h-[1px] bg-[#e8b87d]/80" />
          </div>

          <h2
            id="finale-heading"
            className="font-display text-[clamp(3.6rem,8.4vw,8.2rem)] font-black uppercase leading-[0.82] tracking-[-0.025em] text-[#f5efe6] [text-wrap:balance]"
          >
            <span className="block overflow-hidden pb-[0.04em]">
              <span ref={line1Ref} className="block will-change-transform">
                Taste
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.06em]">
              <span ref={line2Ref} className="block text-[#e8b87d] will-change-transform">
                The Fire.
              </span>
            </span>
          </h2>

          <p
            ref={copyRef}
            className="mt-4 sm:mt-5 font-sans text-[15px] sm:text-[17px] leading-[1.52] text-[#f5efe6]/76 max-w-[40ch] will-change-transform"
          >
            Pulled blistering from brick stone and served the moment the crust sings.
          </p>
        </div>

        {/* Asymmetric 3-Pizza Sculpted 3D Parallax Composition */}
        <div className="relative w-full h-[min(78vw,460px)] sm:h-[min(64vw,540px)] lg:h-[min(56vw,600px)] flex items-center justify-center my-2 sm:my-4" style={{ perspective: "1500px" }}>
          {/* FLANK 1 — Upper-Left Tilted Basil Pesto Pizza (deeper mid-background plane) */}
          <div
            ref={pizzaLeftScrollRef}
            className="absolute -left-[10%] sm:-left-[2%] lg:left-[2%] top-[0%] sm:top-[2%] lg:top-[4%] w-[min(44vw,200px)] sm:w-[min(34vw,260px)] lg:w-[clamp(250px,23vw,330px)] aspect-square z-0 will-change-transform"
            style={{ transformStyle: "preserve-3d" }}
          >
            <div
              ref={pizzaLeftTiltRef}
              className="w-full h-full will-change-transform"
              style={{
                transformStyle: "preserve-3d",
                transform: `rotateX(${FINALE_PIZZAS.leftPesto.baseRotX}deg) rotateY(${FINALE_PIZZAS.leftPesto.baseRotY}deg) rotateZ(${FINALE_PIZZAS.leftPesto.baseRotZ}deg)`,
              }}
            >
              <SculptedPizzaDisc
                src={FINALE_PIZZAS.leftPesto.image}
                alt={FINALE_PIZZAS.leftPesto.alt}
                cropScale={FINALE_PIZZAS.leftPesto.cropScale}
                rimOffsetX={-10}
                rimOffsetY={12}
                rimColor="#1f140b"
                dimOverlay={0.14}
                failed={Boolean(failedMap.pesto)}
                onError={() => setFailedMap((prev) => ({ ...prev, pesto: true }))}
                brand={brand}
              />
            </div>
          </div>

          {/* CENTER HERO — Giant Sculpted Wood-Fired Ember Pizza */}
          <div
            ref={pizzaCenterScrollRef}
            className="relative z-10 w-[min(76vw,390px)] sm:w-[min(56vw,460px)] lg:w-[min(40vw,540px)] aspect-square will-change-transform"
            style={{ transformStyle: "preserve-3d" }}
          >
            <div
              ref={pizzaCenterTiltRef}
              className="w-full h-full will-change-transform"
              style={{
                transformStyle: "preserve-3d",
                transform: `rotateX(${FINALE_PIZZAS.center.baseRotX}deg) rotateY(${FINALE_PIZZAS.center.baseRotY}deg) rotateZ(${FINALE_PIZZAS.center.baseRotZ}deg)`,
              }}
            >
              <SculptedPizzaDisc
                src={FINALE_PIZZAS.center.image}
                alt={FINALE_PIZZAS.center.alt}
                cropScale={FINALE_PIZZAS.center.cropScale}
                rimOffsetX={6}
                rimOffsetY={14}
                rimColor="#23140b"
                sheenRef={sheenRef}
                failed={Boolean(failedMap.center)}
                onError={() => setFailedMap((prev) => ({ ...prev, center: true }))}
                brand={brand}
              />
            </div>
          </div>

          {/* FLANK 2 — Lower-Right Tilted Truffle Mushroom Pizza (closer foreground plane) */}
          <div
            ref={pizzaRightScrollRef}
            className="absolute -right-[10%] sm:-right-[2%] lg:right-[2%] bottom-[-4%] sm:bottom-[-2%] lg:bottom-[0%] w-[min(42vw,190px)] sm:w-[min(32vw,245px)] lg:w-[clamp(240px,22vw,310px)] aspect-square z-20 will-change-transform"
            style={{ transformStyle: "preserve-3d" }}
          >
            <div
              ref={pizzaRightTiltRef}
              className="w-full h-full will-change-transform"
              style={{
                transformStyle: "preserve-3d",
                transform: `rotateX(${FINALE_PIZZAS.rightTruffle.baseRotX}deg) rotateY(${FINALE_PIZZAS.rightTruffle.baseRotY}deg) rotateZ(${FINALE_PIZZAS.rightTruffle.baseRotZ}deg)`,
              }}
            >
              <SculptedPizzaDisc
                src={FINALE_PIZZAS.rightTruffle.image}
                alt={FINALE_PIZZAS.rightTruffle.alt}
                cropScale={FINALE_PIZZAS.rightTruffle.cropScale}
                rimOffsetX={12}
                rimOffsetY={11}
                rimColor="#24160c"
                failed={Boolean(failedMap.truffle)}
                onError={() => setFailedMap((prev) => ({ ...prev, truffle: true }))}
                brand={brand}
              />
            </div>
          </div>
        </div>

        {/* Bold Closing CTA Pair */}
        <div className="relative z-30 mt-10 sm:mt-14 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={onOpenOrder}
            className="px-9 py-4 rounded-full bg-[#f5efe6] text-[#171110] hover:bg-[#e8b87d] font-display text-[17px] sm:text-[18px] font-extrabold uppercase tracking-[0.1em] whitespace-nowrap shrink-0 cursor-pointer shadow-[0_18px_42px_rgba(0,0,0,0.45)] transition-all duration-200 hover:scale-[1.03] active:scale-[0.98] inline-flex items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-[#e8b87d] focus-visible:outline-offset-3"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="tabular-nums">
              {totalItems > 0 ? `Order Now (${totalItems})` : "Order Now"}
            </span>
          </button>

          <button
            type="button"
            onClick={onBackToTop}
            className="inline-flex items-center gap-2 px-6 py-4 rounded-full border border-white/22 text-[#f5efe6]/90 hover:border-[#e8b87d] hover:text-[#e8b87d] font-display text-[16px] sm:text-[17px] font-bold uppercase tracking-[0.1em] whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-[#e8b87d] focus-visible:outline-offset-3"
          >
            <ArrowUp className="w-4 h-4" />
            Back to Top
          </button>
        </div>
      </div>

      {/* Quiet Relocated Closing Espresso Footer */}
      <footer className="relative z-10 w-full border-t border-white/10 bg-[#120d0c]">
        <div className="w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 xl:px-20 py-9 sm:py-11 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <span className="inline-flex items-center gap-2 font-display text-2xl font-black uppercase tracking-[0.06em] text-[#f5efe6]">
              <Flame className="w-5 h-5 text-[#e8b87d]" />
              {brand}
            </span>
            <p className="mt-1 font-sans text-[13px] text-[#f5efe6]/56">
              Naples · Milan · Wood-Fired Daily
            </p>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] font-sans text-[#f5efe6]/70">
            <button
              type="button"
              onClick={() => scrollToSection("our-craft")}
              className="hover:text-[#e8b87d] transition-colors cursor-pointer whitespace-nowrap"
            >
              Our Craft
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("cheese-pull")}
              className="hover:text-[#e8b87d] transition-colors cursor-pointer whitespace-nowrap"
            >
              Cheese Pull
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("signature-menu")}
              className="hover:text-[#e8b87d] transition-colors cursor-pointer whitespace-nowrap"
            >
              Build Pie
            </button>
            <span className="text-[#f5efe6]/38 whitespace-nowrap">© {brand}</span>
          </nav>
        </div>
      </footer>
    </section>
  )
}
