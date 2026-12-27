"use client"

import * as React from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { ChevronLeft, ChevronRight, Flame, Maximize2, X } from "lucide-react"

gsap.registerPlugin(ScrollTrigger)

type GalleryVariant = "wide" | "tall" | "medium"

type GalleryFrame = {
  id: string
  number: string
  title: string
  category: string
  note: string
  variant: GalleryVariant
  image: string
  alt: string
}

const GALLERY_FRAMES: GalleryFrame[] = [
  {
    id: "dining-room",
    number: "01",
    title: "The Main Dining Room",
    category: "Interiors",
    note: "Terracotta Arches · Evening Light",
    variant: "wide",
    image: "/src/assets/images/house_dining_room_1798192984268.jpg",
    alt: "Warm terracotta plaster dining room with solid oak tables, woven cane chairs, sheer linen curtains, and glowing taper candles",
  },
  {
    id: "brick-oven",
    number: "02",
    title: "The Brick Dome Oven",
    category: "Hearth",
    note: "Hand-Laid Brick · Oak Fire",
    variant: "tall",
    image: "/src/assets/images/house_brick_oven_1798192984575.jpg",
    alt: "Handcrafted Italian brick dome pizza oven glowing with golden oak flames beneath an aged brass hood",
  },
  {
    id: "aperitivo-bar",
    number: "03",
    title: "Marble Aperitivo Bar",
    category: "Bar",
    note: "Travertine Counter · Natural Wines",
    variant: "wide",
    image: "/src/assets/images/house_aperitivo_bar_1798192985015.jpg",
    alt: "Cream travertine marble aperitivo bar with backlit natural wine bottles and two crystal Negroni glasses",
  },
  {
    id: "dough-proofing",
    number: "04",
    title: "Slow-Proofing Dough",
    category: "Craft",
    note: "72-Hour Cold Rest · Tipo 00",
    variant: "medium",
    image: "/src/assets/images/craft_dough_ferment_1797875561993.jpg",
    alt: "Artisan Neapolitan pizza dough balls slow-fermenting in a flour-dusted wooden proofing box",
  },
  {
    id: "pizzaiolo-bench",
    number: "05",
    title: "The Pizzaiolo Bench",
    category: "Craft",
    note: "Honed Marble · Morning Prep",
    variant: "tall",
    image: "/src/assets/images/house_pizzaiolo_bench_1798192985624.jpg",
    alt: "Flour-dusted cream marble prep bench beside the brick oven with a resting dough ball, wooden peel, and ceramic oil cruet",
  },
  {
    id: "courtyard-terrace",
    number: "06",
    title: "Golden-Hour Courtyard",
    category: "Terrace",
    note: "Limestone Patio · Olive Trees",
    variant: "wide",
    image: "/src/assets/images/house_courtyard_terrace_1798192987316.jpg",
    alt: "Serene Italian stone courtyard terrace at dusk with olive trees in terracotta planters, bistro tables, and string lights",
  },
  {
    id: "volcanic-tomatoes",
    number: "07",
    title: "Volcanic Tomatoes",
    category: "Ingredients",
    note: "San Marzano DOP · Crushed Raw",
    variant: "medium",
    image: "/src/assets/images/craft_san_marzano_1797875562761.jpg",
    alt: "Hand-crushed San Marzano DOP tomatoes drizzled with olive oil and fresh basil leaves",
  },
  {
    id: "evening-table",
    number: "08",
    title: "Evening Table Ritual",
    category: "Atmosphere",
    note: "Candlelight · Late Service",
    variant: "tall",
    image: "/src/assets/images/house_evening_table_1798192988528.jpg",
    alt: "Intimate candlelit dark oak table set with natural red wine, chili oil, linen napkin, and a slice of blistered Neapolitan crust",
  },
]

function getDesktopFrameClasses(variant: GalleryVariant): string {
  if (variant === "wide") {
    return "w-[clamp(480px,52vw,780px)] h-[min(56svh,460px)]"
  }
  if (variant === "tall") {
    return "w-[clamp(290px,27vw,410px)] h-[min(60svh,520px)]"
  }
  return "w-[clamp(360px,36vw,530px)] h-[min(50svh,420px)]"
}

function getMobileFrameClasses(variant: GalleryVariant): string {
  if (variant === "wide") return "w-[86vw] sm:w-[70vw] aspect-[16/10]"
  if (variant === "tall") return "w-[74vw] sm:w-[50vw] aspect-[3/4]"
  return "w-[80vw] sm:w-[60vw] aspect-[4/3]"
}

export default function HouseGallerySection() {
  const trackRef = React.useRef<HTMLDivElement | null>(null)
  const viewportRef = React.useRef<HTMLDivElement | null>(null)
  const railRef = React.useRef<HTMLDivElement | null>(null)
  const progressBarRef = React.useRef<HTMLDivElement | null>(null)
  const counterRef = React.useRef<HTMLSpanElement | null>(null)
  const frameRefs = React.useRef<(HTMLElement | null)[]>([])
  const innerImgRefs = React.useRef<(HTMLImageElement | null)[]>([])
  const metricsRef = React.useRef<{ maxShift: number; stops: number[] }>({
    maxShift: 0,
    stops: [],
  })
  const activeIdxRef = React.useRef(0)
  const jumpTweenRef = React.useRef<gsap.core.Tween | null>(null)
  const isJumpingRef = React.useRef(false)

  const [activeIndex, setActiveIndex] = React.useState(0)
  const [lightboxIndex, setLightboxIndex] = React.useState<number | null>(null)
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

  // Desktop GSAP ScrollTrigger pinned horizontal gallery scrub + inner photo counter-parallax
  React.useEffect(() => {
    if (!isDesktopMotion) return
    const track = trackRef.current
    const viewport = viewportRef.current
    const rail = railRef.current
    if (!track || !viewport || !rail) return

    const measure = () => {
      const vw = viewport.clientWidth
      const maxShift = Math.max(0, rail.scrollWidth - vw)
      const trackHeight = Math.max(window.innerHeight * 2.2, Math.round(window.innerHeight + maxShift * 1.12))
      track.style.height = `${trackHeight}px`

      const stops = GALLERY_FRAMES.map((_, idx) => {
        const el = frameRefs.current[idx]
        if (!el || maxShift <= 0) return 0
        const centerTarget = el.offsetLeft + el.offsetWidth * 0.5 - vw * 0.5
        return Math.max(0, Math.min(1, centerTarget / maxShift))
      })

      metricsRef.current = { maxShift, stops }
    }

    const applyProgress = (rawP: number) => {
      const p = Math.max(0, Math.min(1, rawP))
      const { maxShift, stops } = metricsRef.current
      const shiftX = -maxShift * p
      rail.style.transform = `translate3d(${shiftX.toFixed(2)}px, 0, 0)`

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`
      }

      const viewCenter = viewport.clientWidth * 0.5
      let closest = 0
      let minDist = Number.POSITIVE_INFINITY

      for (let i = 0; i < GALLERY_FRAMES.length; i++) {
        const el = frameRefs.current[i]
        const img = innerImgRefs.current[i]
        if (!el) continue

        // Normalized position of each frame relative to viewport center (-1.5 .. 1.5)
        const cardCenter = el.offsetLeft + el.offsetWidth * 0.5 + shiftX
        const norm = (cardCenter - viewCenter) / Math.max(1, viewport.clientWidth * 0.65)
        const dist = Math.abs(cardCenter - viewCenter)

        if (dist < minDist) {
          minDist = dist
          closest = i
        }

        // Smooth inner-image horizontal parallax drift within clipped gallery frames
        if (img && Math.abs(norm) < 1.8) {
          const parallaxPct = Math.max(-5.5, Math.min(5.5, norm * -5.2))
          img.style.transform = `translate3d(${parallaxPct.toFixed(2)}%, 0, 0) scale(1.12)`
        }
      }

      if (stops.length && activeIdxRef.current !== closest) {
        activeIdxRef.current = closest
        setActiveIndex(closest)
        if (counterRef.current) {
          counterRef.current.textContent = GALLERY_FRAMES[closest].number
        }
      }
    }

    const cancelJump = (e?: Event) => {
      if (e?.target instanceof Element && e.target.closest("[data-gallery-jump]")) {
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

  const jumpToFrame = React.useCallback((index: number) => {
    const track = trackRef.current
    const stop = metricsRef.current.stops[index]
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

  // Lightbox keyboard navigation + body scroll lock
  React.useEffect(() => {
    if (lightboxIndex === null) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null)
      else if (e.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % GALLERY_FRAMES.length
        )
      } else if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + GALLERY_FRAMES.length) % GALLERY_FRAMES.length
        )
      }
    }

    window.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener("keydown", onKey)
    }
  }, [lightboxIndex])

  const activeLightbox = lightboxIndex !== null ? GALLERY_FRAMES[lightboxIndex] : null

  return (
    <section
      id="the-house"
      aria-labelledby="house-gallery-heading"
      className="relative z-10 w-full bg-[#e8d9c3] text-[#241913] border-t border-[#241913]/10 overflow-x-clip"
    >
      {/* Subtle warm sand tonal gradient lending gallery depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, #e8d9c3 0%, #e1d2ba 52%, #dfd0b8 100%)",
        }}
      />

      {/* DESKTOP: Pinned Horizontal Editorial Gallery Scrub */}
      <div
        ref={trackRef}
        className={isDesktopMotion ? "relative w-full" : "hidden"}
      >
        <div
          ref={viewportRef}
          className="sticky top-0 w-full h-[100svh] flex flex-col justify-between overflow-hidden py-10 lg:py-12"
        >
          {/* Quiet Editorial Masthead */}
          <div className="relative z-10 w-full max-w-[1440px] mx-auto px-8 lg:px-14 xl:px-20 flex items-end justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span aria-hidden="true" className="w-7 h-[1px] bg-[#b83220]" />
                <p className="font-sans text-[12px] font-semibold tracking-[0.16em] uppercase text-[#6b5744]">
                  The Space · Milan &amp; Naples
                </p>
              </div>
              <h2
                id="house-gallery-heading"
                className="font-display text-[clamp(2.8rem,4.6vw,4.6rem)] font-black uppercase leading-[0.84] tracking-[-0.025em] text-[#241913]"
              >
                Inside The House.
              </h2>
            </div>

            <div className="text-right shrink-0">
              <p className="font-sans text-[12px] text-[#6b5744] mb-1">
                Scroll to wander · Click to enlarge
              </p>
              <p className="font-display text-[28px] lg:text-[34px] font-black leading-none tabular-nums">
                <span ref={counterRef} className="text-[#b83220]">
                  {GALLERY_FRAMES[activeIndex].number}
                </span>
                <span className="text-[#241913]/25 mx-1.5 font-light">/</span>
                <span className="text-[#241913]/45 text-[20px]">08</span>
              </p>
            </div>
          </div>

          {/* Horizontal Editorial Filmstrip Rail */}
          <div className="relative z-10 flex-1 flex items-center min-h-0 my-4">
            <div
              ref={railRef}
              className="flex items-center gap-10 lg:gap-14 pl-8 lg:pl-14 xl:pl-20 pr-24 lg:pr-36 will-change-transform"
            >
              {GALLERY_FRAMES.map((frame, idx) => {
                const isFailed = Boolean(failedImages[frame.id])
                const verticalOffset =
                  frame.variant === "tall"
                    ? "mt-0"
                    : frame.variant === "wide"
                    ? "mt-6"
                    : "-mt-6"
                return (
                  <figure
                    key={frame.id}
                    ref={(el) => {
                      frameRefs.current[idx] = el
                    }}
                    className={`shrink-0 flex flex-col gap-3.5 ${verticalOffset}`}
                  >
                    <button
                      type="button"
                      onClick={() => setLightboxIndex(idx)}
                      aria-label={`Inspect photograph ${frame.number}: ${frame.title}`}
                      className={`relative overflow-hidden rounded-[2px] bg-[#d6c5ab] text-left cursor-pointer group focus-visible:outline-2 focus-visible:outline-[#b83220] focus-visible:outline-offset-4 shadow-[0_24px_56px_-18px_rgba(44,26,12,0.34)] ${getDesktopFrameClasses(
                        frame.variant
                      )}`}
                    >
                      {isFailed ? (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-[#d9c7ad] text-[#241913]/80 px-6 text-center">
                          <Flame className="w-7 h-7 text-[#b83220] mb-2" />
                          <span className="font-display text-2xl font-bold uppercase tracking-[0.04em]">
                            {frame.title}
                          </span>
                        </div>
                      ) : (
                        <img
                          ref={(el) => {
                            innerImgRefs.current[idx] = el
                          }}
                          src={frame.image}
                          alt={frame.alt}
                          draggable={false}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [frame.id]: true }))
                          }
                          className="w-full h-full object-cover select-none will-change-transform transition-opacity duration-300 group-hover:opacity-95"
                          style={{ transform: "translate3d(0%, 0, 0) scale(1.12)" }}
                        />
                      )}

                      {/* Quiet hover expand indicator */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute right-3.5 bottom-3.5 w-9 h-9 rounded-full grid place-items-center bg-[#171110]/72 text-[#f5efe6] opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-250"
                      >
                        <Maximize2 className="w-4 h-4" />
                      </span>
                    </button>

                    {/* Clean Unboxed Editorial Caption */}
                    <figcaption className="flex items-baseline justify-between gap-4 px-0.5">
                      <p className="font-sans text-[14px] font-semibold text-[#241913] truncate">
                        <span className="tabular-nums text-[#b83220] mr-2">
                          {frame.number}
                        </span>
                        {frame.title}
                      </p>
                      <p className="font-sans text-[12px] text-[#6b5744] whitespace-nowrap shrink-0">
                        {frame.note}
                      </p>
                    </figcaption>
                  </figure>
                )
              })}
            </div>
          </div>

          {/* Bottom Hairline Progress Bar + Clickable 01–08 Chapter Index */}
          <div className="relative z-10 w-full max-w-[1440px] mx-auto px-8 lg:px-14 xl:px-20 flex flex-col gap-3">
            <div className="relative w-full h-[1.5px] bg-[#241913]/14 overflow-hidden rounded-full" aria-hidden="true">
              <div
                ref={progressBarRef}
                className="h-full w-full bg-[#b83220] origin-left will-change-transform"
                style={{ transform: "scaleX(0)" }}
              />
            </div>

            <nav aria-label="Restaurant gallery quick index" className="flex items-center justify-between gap-3">
              {GALLERY_FRAMES.map((frame, idx) => {
                const isActive = activeIndex === idx
                return (
                  <button
                    key={"idx-" + frame.id}
                    type="button"
                    data-gallery-jump="true"
                    onClick={() => jumpToFrame(idx)}
                    aria-current={isActive ? "step" : undefined}
                    className={
                      "min-h-[36px] inline-flex items-center gap-1.5 font-sans text-[12px] cursor-pointer whitespace-nowrap transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-[#b83220] focus-visible:outline-offset-2 " +
                      (isActive
                        ? "font-semibold text-[#b83220]"
                        : "font-normal text-[#6b5744] hover:text-[#241913]")
                    }
                  >
                    <span className="tabular-nums">{frame.number}</span>
                    <span className="hidden xl:inline">{frame.category}</span>
                  </button>
                )
              })}
            </nav>
          </div>
        </div>
      </div>

      {/* MOBILE / TABLET & REDUCED MOTION: Clean Horizontal Touch-Snap Editorial Gallery */}
      <div className={isDesktopMotion ? "hidden" : "relative z-10 w-full py-16 sm:py-20"}>
        <div className="px-6 sm:px-10 mb-8">
          <div className="flex items-center gap-3 mb-2">
            <span aria-hidden="true" className="w-7 h-[1px] bg-[#b83220]" />
            <p className="font-sans text-[12px] font-semibold tracking-[0.16em] uppercase text-[#6b5744]">
              The Space · Milan &amp; Naples
            </p>
          </div>
          <h2 className="font-display text-[clamp(2.6rem,9vw,4.2rem)] font-black uppercase leading-[0.84] tracking-[-0.025em] text-[#241913]">
            Inside The House.
          </h2>
          <p className="mt-2 font-sans text-[13px] text-[#6b5744]">
            Swipe to explore · Tap any frame to view full screen
          </p>
        </div>

        <div className="flex items-center gap-5 overflow-x-auto snap-x snap-mandatory scroll-smooth px-6 sm:px-10 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {GALLERY_FRAMES.map((frame, idx) => {
            const isFailed = Boolean(failedImages[frame.id])
            return (
              <figure key={"m-" + frame.id} className="shrink-0 snap-center flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  aria-label={`Inspect photograph ${frame.number}: ${frame.title}`}
                  className={`relative overflow-hidden rounded-[2px] bg-[#d6c5ab] shadow-[0_18px_40px_-14px_rgba(44,26,12,0.32)] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#b83220] focus-visible:outline-offset-3 ${getMobileFrameClasses(
                    frame.variant
                  )}`}
                >
                  {isFailed ? (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-[#d9c7ad] text-[#241913]/80 px-5 text-center">
                      <Flame className="w-6 h-6 text-[#b83220] mb-1.5" />
                      <span className="font-display text-xl font-bold uppercase">
                        {frame.title}
                      </span>
                    </div>
                  ) : (
                    <img
                      src={frame.image}
                      alt={frame.alt}
                      draggable={false}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [frame.id]: true }))
                      }
                      className="w-full h-full object-cover"
                    />
                  )}
                </button>
                <figcaption className="flex items-baseline justify-between gap-3">
                  <p className="font-sans text-[13.5px] font-semibold text-[#241913] truncate">
                    <span className="tabular-nums text-[#b83220] mr-1.5">{frame.number}</span>
                    {frame.title}
                  </p>
                  <p className="font-sans text-[11.5px] text-[#6b5744] whitespace-nowrap shrink-0">
                    {frame.category}
                  </p>
                </figcaption>
              </figure>
            )
          })}
        </div>
      </div>

      {/* Fullscreen Unobstructed Lightbox Viewer */}
      {activeLightbox && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeLightbox.title}
          className="fixed inset-0 z-50 bg-[#120d0c]/96 backdrop-blur-sm text-[#f5efe6] flex flex-col justify-between p-5 sm:p-8 lg:p-10 nf-backdrop-enter"
          onClick={() => setLightboxIndex(null)}
        >
          {/* Top bar */}
          <div className="flex items-center justify-between gap-4" onClick={(e) => e.stopPropagation()}>
            <p className="font-sans text-[13px] font-medium text-[#f5efe6]/75 tabular-nums">
              <span className="text-[#e8b87d]">{activeLightbox.number}</span>
              <span className="mx-2 text-white/30">/</span>
              <span>08</span>
              <span className="mx-2.5 text-white/30">·</span>
              <span>{activeLightbox.category}</span>
            </p>
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close fullscreen gallery"
              className="w-11 h-11 rounded-full grid place-items-center bg-white/10 hover:bg-white/20 text-[#f5efe6] cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-[#e8b87d]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Center Photo */}
          <div
            className="flex-1 min-h-0 flex items-center justify-center my-4 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Previous photograph"
              onClick={() =>
                setLightboxIndex((lightboxIndex - 1 + GALLERY_FRAMES.length) % GALLERY_FRAMES.length)
              }
              className="hidden sm:grid place-items-center w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-[#f5efe6] cursor-pointer transition-colors shrink-0 mr-5 focus-visible:outline-2 focus-visible:outline-[#e8b87d]"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <img
              src={activeLightbox.image}
              alt={activeLightbox.alt}
              referrerPolicy="no-referrer"
              className="max-h-full max-w-full object-contain rounded-[2px] shadow-[0_32px_90px_rgba(0,0,0,0.72)]"
            />

            <button
              type="button"
              aria-label="Next photograph"
              onClick={() => setLightboxIndex((lightboxIndex + 1) % GALLERY_FRAMES.length)}
              className="hidden sm:grid place-items-center w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-[#f5efe6] cursor-pointer transition-colors shrink-0 ml-5 focus-visible:outline-2 focus-visible:outline-[#e8b87d]"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>

          {/* Bottom caption & mobile prev/next */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4" onClick={(e) => e.stopPropagation()}>
            <div>
              <h3 className="font-display text-2xl sm:text-4xl font-black uppercase leading-none text-[#f5efe6]">
                {activeLightbox.title}
              </h3>
              <p className="mt-1.5 font-sans text-[13px] text-[#e8b87d]/90">
                {activeLightbox.note}
              </p>
            </div>
            <div className="flex sm:hidden items-center gap-3">
              <button
                type="button"
                aria-label="Previous photograph"
                onClick={() =>
                  setLightboxIndex((lightboxIndex - 1 + GALLERY_FRAMES.length) % GALLERY_FRAMES.length)
                }
                className="w-11 h-11 rounded-full grid place-items-center bg-white/12 text-[#f5efe6] cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                aria-label="Next photograph"
                onClick={() => setLightboxIndex((lightboxIndex + 1) % GALLERY_FRAMES.length)}
                className="w-11 h-11 rounded-full grid place-items-center bg-white/12 text-[#f5efe6] cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
