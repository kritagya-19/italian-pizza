"use client"

import * as React from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { RotateCw } from "lucide-react"

gsap.registerPlugin(ScrollTrigger)

export type BakeStyle = "classic" | "charred" | "bianca"

export type CustomPizzaOrderPayload = {
  signatureKey: string
  name: string
  bakeLabel: string
  toppings: string[]
  price: number
}

export type PizzaBuilderSectionProps = {
  brand?: string
  totalItems: number
  onAddCustomPizza?: (payload: CustomPizzaOrderPayload) => void
  onOpenOrder: () => void
  onBackToTop: () => void
}

type ToppingCategoryId = "cured" | "garden" | "finishing"

type ToppingPlacement = {
  /** Percentage X coordinate from top-left of square pizza container (inner cheese zone sits inside 15%..85%) */
  x: number
  /** Percentage Y coordinate from top-left of square pizza container */
  y: number
  /** Width in % relative to pizza diameter */
  size: number
  /** Rotation angle in degrees */
  rotate: number
}

type ToppingDef = {
  id: string
  name: string
  category: ToppingCategoryId
  image: string
  /** zIndex ordering so basil & truffle sit delicately over pepperoni & mushrooms */
  z: number
  placements: ToppingPlacement[]
}

const BASE_PIZZA_IMAGE = "/src/assets/images/builder_pizza_base_1798133884124.jpg"

const TOPPING_CATEGORIES: { id: ToppingCategoryId; label: string }[] = [
  { id: "cured", label: "Cured & Roasted" },
  { id: "garden", label: "Garden & Spice" },
  { id: "finishing", label: "Finishing" },
]

// Deterministic organic hand-placed coordinates keeping every topping neatly inside the blistered crust rim
const TOPPINGS: ToppingDef[] = [
  {
    id: "pepperoni",
    name: "Crispy Pepperoni",
    category: "cured",
    image: "/src/assets/images/topping_pepperoni_cup.png",
    z: 10,
    placements: [
      { x: 50, y: 49, size: 14.5, rotate: 12 },
      { x: 34, y: 36, size: 14.0, rotate: -28 },
      { x: 64, y: 35, size: 14.2, rotate: 46 },
      { x: 72, y: 54, size: 13.8, rotate: -14 },
      { x: 58, y: 69, size: 14.0, rotate: 72 },
      { x: 38, y: 68, size: 13.6, rotate: -55 },
      { x: 27, y: 52, size: 14.2, rotate: 24 },
      { x: 49, y: 27, size: 13.8, rotate: -68 },
      { x: 74, y: 38, size: 12.2, rotate: 19 },
    ],
  },
  {
    id: "mushroom",
    name: "Roasted Cremini",
    category: "cured",
    image: "/src/assets/images/topping_mushroom_slice.png",
    z: 12,
    placements: [
      { x: 42, y: 31, size: 13.0, rotate: -34 },
      { x: 61, y: 44, size: 12.6, rotate: 52 },
      { x: 33, y: 58, size: 13.2, rotate: -112 },
      { x: 55, y: 61, size: 12.4, rotate: 18 },
      { x: 69, y: 63, size: 11.8, rotate: 126 },
      { x: 31, y: 41, size: 11.6, rotate: 68 },
      { x: 48, y: 74, size: 12.0, rotate: -48 },
      { x: 62, y: 28, size: 11.5, rotate: 148 },
    ],
  },
  {
    id: "olives",
    name: "Black Olives",
    category: "garden",
    image: "/src/assets/images/topping_olive_ring.png",
    z: 14,
    placements: [
      { x: 56, y: 37, size: 6.8, rotate: 18 },
      { x: 40, y: 46, size: 6.5, rotate: -42 },
      { x: 67, y: 48, size: 6.9, rotate: 76 },
      { x: 47, y: 62, size: 6.6, rotate: 112 },
      { x: 32, y: 64, size: 6.3, rotate: -22 },
      { x: 63, y: 69, size: 6.5, rotate: 48 },
      { x: 36, y: 29, size: 6.4, rotate: 95 },
      { x: 51, y: 24, size: 6.2, rotate: -66 },
      { x: 25, y: 46, size: 6.4, rotate: 30 },
      { x: 75, y: 57, size: 6.2, rotate: -85 },
    ],
  },
  {
    id: "onion",
    name: "Red Onion",
    category: "garden",
    image: "/src/assets/images/topping_red_onion.png",
    z: 15,
    placements: [
      { x: 45, y: 37, size: 12.0, rotate: -22 },
      { x: 65, y: 42, size: 11.4, rotate: 64 },
      { x: 37, y: 56, size: 11.8, rotate: 132 },
      { x: 59, y: 58, size: 11.6, rotate: -74 },
      { x: 47, y: 71, size: 11.2, rotate: 18 },
      { x: 29, y: 47, size: 10.6, rotate: -140 },
      { x: 56, y: 27, size: 10.8, rotate: 42 },
    ],
  },
  {
    id: "chili",
    name: "Calabrian Chili",
    category: "garden",
    image: "/src/assets/images/garnish_chili_slice.png",
    z: 18,
    placements: [
      { x: 43, y: 52, size: 7.4, rotate: 24 },
      { x: 58, y: 41, size: 7.1, rotate: -58 },
      { x: 68, y: 56, size: 7.3, rotate: 110 },
      { x: 35, y: 34, size: 6.9, rotate: 72 },
      { x: 52, y: 65, size: 7.2, rotate: -18 },
      { x: 29, y: 55, size: 6.8, rotate: -92 },
      { x: 61, y: 29, size: 6.9, rotate: 44 },
      { x: 41, y: 71, size: 6.8, rotate: 136 },
    ],
  },
  {
    id: "basil",
    name: "Fresh Basil",
    category: "finishing",
    image: "/src/assets/images/garnish_basil_leaf.png",
    z: 20,
    placements: [
      { x: 51, y: 46, size: 14.2, rotate: -22 },
      { x: 37, y: 39, size: 12.6, rotate: 46 },
      { x: 63, y: 49, size: 13.0, rotate: 118 },
      { x: 44, y: 64, size: 12.8, rotate: -74 },
      { x: 58, y: 31, size: 11.8, rotate: 162 },
      { x: 32, y: 53, size: 11.5, rotate: -135 },
    ],
  },
  {
    id: "truffle",
    name: "Black Truffle",
    category: "finishing",
    image: "/src/assets/images/garnish_truffle_slice.png",
    z: 17,
    placements: [
      { x: 47, y: 43, size: 10.4, rotate: -18 },
      { x: 60, y: 52, size: 9.8, rotate: 42 },
      { x: 38, y: 63, size: 10.0, rotate: 96 },
      { x: 66, y: 34, size: 9.4, rotate: -62 },
      { x: 31, y: 37, size: 9.5, rotate: 28 },
      { x: 53, y: 68, size: 9.8, rotate: -120 },
      { x: 49, y: 29, size: 9.2, rotate: 76 },
    ],
  },
]

const BAKE_STYLES: { id: BakeStyle; label: string }[] = [
  { id: "classic", label: "San Marzano" },
  { id: "charred", label: "Well Done" },
  { id: "bianca", label: "Bianca" },
]

const PRESETS: { id: string; label: string; bake: BakeStyle; toppings: string[] }[] = [
  { id: "classic", label: "Classic", bake: "classic", toppings: ["basil"] },
  { id: "diavola", label: "Diavola", bake: "charred", toppings: ["pepperoni", "chili", "basil"] },
  { id: "garden", label: "Garden", bake: "classic", toppings: ["mushroom", "olives", "onion", "basil"] },
  { id: "chef", label: "Chef's", bake: "bianca", toppings: ["mushroom", "truffle", "onion", "basil"] },
]

function ToppingScatter({
  topping,
  active,
}: {
  topping: ToppingDef
  active: boolean
}) {
  const containerRef = React.useRef<HTMLDivElement | null>(null)
  const [rendered, setRendered] = React.useState(active)
  const mountedRef = React.useRef(false)

  React.useEffect(() => {
    if (active) setRendered(true)
  }, [active])

  React.useEffect(() => {
    const el = containerRef.current
    if (!el || !rendered) return
    const items = el.querySelectorAll("[data-piece]")
    if (!items.length) return

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches

    if (active) {
      if (!mountedRef.current || reduced) {
        mountedRef.current = true
        gsap.set(items, { opacity: 1, scale: 1, y: 0 })
        return
      }
      gsap.killTweensOf(items)
      gsap.fromTo(
        items,
        { opacity: 0, scale: 1.48, y: -26 },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.46,
          ease: "back.out(1.65)",
          stagger: { amount: 0.19, from: "random" },
          clearProps: "transform",
        }
      )
    } else {
      mountedRef.current = true
      if (reduced) {
        setRendered(false)
        return
      }
      gsap.killTweensOf(items)
      gsap.to(items, {
        opacity: 0,
        scale: 0.72,
        y: -14,
        duration: 0.22,
        ease: "power2.in",
        stagger: { amount: 0.08, from: "random" },
        onComplete: () => setRendered(false),
      })
    }
  }, [active, rendered])

  if (!rendered) return null

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
      style={{ zIndex: topping.z }}
    >
      {topping.placements.map((p, idx) => (
        <div
          key={topping.id + "-" + idx}
          data-piece="true"
          className="absolute will-change-transform"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: `${p.size}%`,
            transform: `translate(-50%, -50%) rotate(${p.rotate}deg)`,
          }}
        >
          <img
            src={topping.image}
            alt=""
            draggable={false}
            referrerPolicy="no-referrer"
            className="block w-full h-auto select-none"
            style={{
              filter: "drop-shadow(0 3px 4px rgba(24, 12, 6, 0.30))",
            }}
          />
        </div>
      ))}
    </div>
  )
}

export default function PizzaBuilderSection(_props: PizzaBuilderSectionProps) {
  const sectionRef = React.useRef<HTMLElement | null>(null)
  const stageRef = React.useRef<HTMLDivElement | null>(null)
  const spinWheelRef = React.useRef<HTMLDivElement | null>(null)
  const spinAngleRef = React.useRef(0)

  const [bakeStyle, setBakeStyle] = React.useState<BakeStyle>("classic")
  const [selected, setSelected] = React.useState<string[]>(["pepperoni", "basil"])

  // Gentle scroll-triggered entrance of the giant pizza canvas
  React.useEffect(() => {
    const section = sectionRef.current
    const stage = stageRef.current
    if (!section || !stage) return

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduced) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        stage,
        { scale: 0.9, rotation: -14, opacity: 0.72 },
        {
          scale: 1,
          rotation: 0,
          opacity: 1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: section,
            start: "top 82%",
            end: "top 18%",
            scrub: 0.55,
          },
        }
      )
    }, section)

    return () => ctx.revert()
  }, [])

  const toggleTopping = React.useCallback((id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }, [])

  const applyPreset = React.useCallback((preset: (typeof PRESETS)[number]) => {
    setBakeStyle(preset.bake)
    setSelected(preset.toppings)
  }, [])

  const handleSpinPizza = React.useCallback(() => {
    const el = spinWheelRef.current
    if (!el) return
    spinAngleRef.current += 28
    gsap.to(el, {
      rotation: spinAngleRef.current,
      duration: 0.65,
      ease: "power3.out",
    })
  }, [])

  const activeLabels = TOPPINGS.filter((t) => selected.includes(t.id)).map((t) => t.name)
  const bakeFilter =
    bakeStyle === "charred"
      ? "contrast(1.12) saturate(1.1) brightness(0.92)"
      : bakeStyle === "bianca"
      ? "saturate(0.45) brightness(1.09) contrast(0.94)"
      : "none"

  return (
    <section
      id="signature-menu"
      ref={sectionRef}
      aria-labelledby="pizza-builder-heading"
      className="relative z-10 w-full bg-[#e8d9c3] text-[#241913] overflow-x-clip"
    >
      {/* Subtle warm cream ambient spotlight behind the overhead pizza */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(54% 62% at 72% 46%, rgba(247, 238, 223, 0.72) 0%, rgba(232, 217, 195, 0) 76%)",
        }}
      />

      {/* Main Warm Cream-Beige Atelier Builder */}
      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 xl:px-20 pt-16 sm:pt-24 lg:pt-28 pb-16 sm:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-[44%_56%] items-center gap-12 lg:gap-12">
          {/* LEFT: Clean Categorized Cream-Beige Topping Selector (names only — no prices, no cart CTA) */}
          <div className="order-2 lg:order-1 flex flex-col">
            <div className="flex items-center gap-3 mb-3 sm:mb-4">
              <span aria-hidden="true" className="w-7 h-[1px] bg-[#b83220]" />
              <p className="font-sans text-[12px] sm:text-[13px] font-semibold tracking-[0.16em] uppercase text-[#6b5744]">
                Build Your Own
              </p>
            </div>

            <h2
              id="pizza-builder-heading"
              className="font-display text-[clamp(3.2rem,5.6vw,5.4rem)] font-black uppercase leading-[0.84] tracking-[-0.025em] text-[#241913] [text-wrap:balance]"
            >
              <span className="block">Craft</span>
              <span className="block">Your Pie.</span>
            </h2>

            {/* Base Style Underline Tabs */}
            <div
              role="tablist"
              aria-label="Pizza base style"
              className="mt-6 sm:mt-8 flex items-center gap-6 border-b border-[#241913]/14"
            >
              {BAKE_STYLES.map((style) => {
                const isActive = bakeStyle === style.id
                return (
                  <button
                    key={style.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setBakeStyle(style.id)}
                    className={
                      "relative pb-2.5 min-h-[40px] font-sans text-[13px] whitespace-nowrap cursor-pointer transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-[#b83220] focus-visible:outline-offset-2 " +
                      (isActive
                        ? "text-[#241913] font-semibold"
                        : "text-[#6b5744] font-medium hover:text-[#241913]")
                    }
                  >
                    {style.label}
                    <span
                      aria-hidden="true"
                      className={
                        "absolute inset-x-0 -bottom-[1px] h-[2px] bg-[#b83220] origin-left transition-transform duration-300 " +
                        (isActive ? "scale-x-100" : "scale-x-0")
                      }
                    />
                  </button>
                )
              })}
            </div>

            {/* Organized Categorized Topping Tiles — clean names only */}
            <div className="mt-6 sm:mt-7 flex flex-col gap-5 sm:gap-6" role="group" aria-label="Choose pizza toppings by category">
              {TOPPING_CATEGORIES.map((category) => {
                const items = TOPPINGS.filter((t) => t.category === category.id)
                return (
                  <div key={category.id}>
                    <h3 className="font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-[#725c49] mb-2.5">
                      {category.label}
                    </h3>
                    <div className="flex flex-wrap gap-2.5">
                      {items.map((topping) => {
                        const isOn = selected.includes(topping.id)
                        return (
                          <button
                            key={topping.id}
                            type="button"
                            aria-pressed={isOn}
                            onClick={() => toggleTopping(topping.id)}
                            className={
                              "min-h-[46px] pl-2 pr-4 py-1.5 rounded-lg border inline-flex items-center gap-2.5 font-sans text-[14px] whitespace-nowrap cursor-pointer transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[#b83220] focus-visible:outline-offset-2 " +
                              (isOn
                                ? "bg-[#241913] border-[#241913] text-[#f5ecdc] font-semibold shadow-[0_8px_18px_rgba(36,25,19,0.22)]"
                                : "bg-[#f3e9d8]/75 border-[#241913]/12 text-[#241913] font-medium hover:bg-[#f7efe2] hover:border-[#241913]/28")
                            }
                          >
                            <span
                              className={
                                "w-8 h-8 rounded-md grid place-items-center shrink-0 transition-colors " +
                                (isOn ? "bg-white/14" : "bg-[#e3d2b9]/65")
                              }
                            >
                              <img
                                src={topping.image}
                                alt=""
                                draggable={false}
                                referrerPolicy="no-referrer"
                                className="w-6 h-6 object-contain"
                              />
                            </span>
                            <span>{topping.name}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Quiet Unboxed Preset Row */}
            <div className="mt-7 pt-5 border-t border-[#241913]/12 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px] font-sans">
              <span className="text-[#6b5744]">Presets:</span>
              {PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className="min-h-[34px] font-medium text-[#241913]/80 hover:text-[#b83220] transition-colors cursor-pointer underline-offset-4 hover:underline"
                >
                  {preset.label}
                </button>
              ))}
              {selected.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelected([])}
                  className="min-h-[34px] text-[#6b5744] hover:text-[#241913] transition-colors cursor-pointer ml-auto"
                >
                  Clear all
                </button>
              )}
            </div>
          </div>

          {/* RIGHT: Monumental Overhead Interactive Studio Pizza */}
          <div className="order-1 lg:order-2 flex flex-col items-center justify-center lg:pl-6">
            <div ref={stageRef} className="relative flex items-center justify-center will-change-transform">
              {/* Quiet architectural warm-beige ceramic plate outline */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute w-[108%] aspect-square rounded-full border border-[#241913]/[0.08]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute w-[116%] aspect-square rounded-full border border-[#241913]/[0.045]"
              />

              {/* Soft warm directional ambient contact shadow on cream beige */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-[3%] rounded-full"
                style={{
                  boxShadow:
                    "16px 34px 72px rgba(48, 28, 12, 0.28), 0 12px 26px rgba(48, 28, 12, 0.14)",
                }}
              />

              {/* Interactive rotatable circular wood-fired pizza canvas */}
              <button
                type="button"
                onClick={handleSpinPizza}
                aria-label="Rotate your custom pizza"
                className="relative w-[min(86vw,440px)] sm:w-[min(74vw,520px)] lg:w-[min(45vw,640px)] aspect-square rounded-full cursor-pointer group focus-visible:outline-2 focus-visible:outline-[#b83220] focus-visible:outline-offset-8"
              >
                <div
                  ref={spinWheelRef}
                  className="relative w-full h-full rounded-full overflow-hidden will-change-transform"
                >
                  {/* Plain wood-fired cheese base zoomed cleanly inside circular mask */}
                  <img
                    src={BASE_PIZZA_IMAGE}
                    alt="Overhead wood-fired Neapolitan cheese pizza ready for custom toppings"
                    draggable={false}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover select-none transition-[filter] duration-500"
                    style={{
                      transform: "scale(1.32)",
                      filter: bakeFilter,
                    }}
                  />

                  {/* Subtle Bianca cream glaze overlay when Bianca style is active */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-full transition-opacity duration-500"
                    style={{
                      background:
                        "radial-gradient(circle at 50% 50%, rgba(250, 244, 230, 0.28) 0%, rgba(244, 236, 218, 0.18) 60%, rgba(244, 236, 218, 0) 76%)",
                      opacity: bakeStyle === "bianca" ? 1 : 0,
                    }}
                  />

                  {/* Subtle Well-Done charred rim vignette */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-full transition-opacity duration-500"
                    style={{
                      background:
                        "radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 58%, rgba(26, 12, 4, 0.34) 100%)",
                      opacity: bakeStyle === "charred" ? 1 : 0,
                    }}
                  />

                  {/* Real Animated Studio Cutout Toppings */}
                  {TOPPINGS.map((topping) => (
                    <ToppingScatter
                      key={topping.id}
                      topping={topping}
                      active={selected.includes(topping.id)}
                    />
                  ))}
                </div>
              </button>
            </div>

            {/* Quiet Unboxed Ingredient Readout + Rotate Hint */}
            <div className="mt-7 sm:mt-9 flex flex-col items-center gap-2 text-center max-w-[460px]">
              <p className="font-sans text-[13px] sm:text-[14px] text-[#5f4d3c] leading-relaxed">
                {activeLabels.length === 0
                  ? `${BAKE_STYLES.find((b) => b.id === bakeStyle)?.label} · Fior di Latte`
                  : `${BAKE_STYLES.find((b) => b.id === bakeStyle)?.label} · ${activeLabels.join(" · ")}`}
              </p>
              <button
                type="button"
                onClick={handleSpinPizza}
                className="inline-flex items-center gap-1.5 font-sans text-[12px] font-medium text-[#241913]/58 hover:text-[#241913] transition-colors cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>Rotate pie</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
