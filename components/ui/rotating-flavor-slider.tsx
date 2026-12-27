"use client"

import * as React from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { ArrowLeft, ArrowRight, Check, Flame, MapPin, Menu, Minus, Plus, X } from "lucide-react"
import AngledPizzaShowcase from "./angled-pizza-showcase"
import CheesePullSection from "./cheese-pull-section"
import OurCraftSection from "./our-craft-section"
import PizzaBuilderSection, { type CustomPizzaOrderPayload } from "./pizza-builder-section"
import AperitivoPairingsSection from "./aperitivo-pairings-section"
import HouseGallerySection from "./house-gallery-section"
import VolcanicOriginSection from "./volcanic-origin-section"
import EveningRitualSection from "./evening-ritual-section"
import ParallaxFinaleSection from "./parallax-finale-section"

gsap.registerPlugin(ScrollTrigger)

const PORTAL_SCROLL = 2.6

function smoothstep(edge0: number, edge1: number, x: number): number {
  const k = clamp((x - edge0) / (edge1 - edge0), 0, 1)
  return k * k * (3 - 2 * k)
}

export type FlavorSlide = {
  /** Short uppercase flavor name shown as the giant headline behind the pizza. */
  name: string
  /** Optional subtle eyebrow line above the giant headline. */
  kicker?: string
  /** Bold left-rail title (e.g. "Classic Margherita"). */
  title: string
  description?: string
  /** Square overhead photograph of the pizza. */
  image: string
  alt?: string
  /** Primary deep background color (hex or rgb). */
  color: string
  /** Brighter radial spotlight glow color directly behind the pizza. */
  glow?: string
  /** List of 4 signature toppings displayed under "On Top". */
  toppings?: string[]
  /** Price in USD for the interactive order sheet. */
  price?: number
  /** Image scale inside the circular mask so the crust edge hugs cleanly. */
  cropScale?: number
  /** Optional accent garnish type for floating parallax elements. */
  garnish?: "basil" | "chili" | "pesto" | "truffle" | "garlic"
}

export type RotatingFlavorSliderProps = {
  slides: FlavorSlide[]
  brand?: string
  turn?: number
  scrollPerSlide?: number
  height?: string
  className?: string
  onChange?: (index: number) => void
}

type SheetKind = null | "menu" | "story" | "experience" | "locations" | "order"

export function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v
}

export function ringAngles(n: number, gap = 28, maxSpan = 112): number[] {
  if (n < 2) return n === 1 ? [0] : []
  const step = Math.min(gap, maxSpan / (n - 1))
  return Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * step)
}

export function positionAt(progress: number, n: number): number {
  return clamp(progress, 0, 1) * Math.max(0, n - 1)
}

export function lerpAt(values: number[], p: number): number {
  if (!values.length) return 0
  const i = clamp(Math.floor(p), 0, values.length - 1)
  const j = Math.min(i + 1, values.length - 1)
  return values[i] + (values[j] - values[i]) * (p - i)
}

export function photoOpacity(i: number, p: number): number {
  const base = Math.floor(p)
  return i === base ? 1 : i === base + 1 ? p - base : 0
}

/** Tight smoothstep crossfade keeps adjacent pizzas sharp with minimal ghosted overlap. */
function crispPhotoOpacity(i: number, p: number): number {
  const base = Math.floor(p)
  if (i === base) return 1
  if (i === base + 1) return smoothstep(0.28, 0.72, p - base)
  return 0
}

export function scrollFor(i: number, n: number, start: number, end: number): number {
  return n > 1 ? start + ((end - start) * i) / (n - 1) : start
}

function pad2(n: number): string {
  return n < 10 ? "0" + n : String(n)
}

const GARNISH_ASSETS = {
  basilLeaf: "/src/assets/images/garnish_basil_leaf.png",
  basilSprig: "/src/assets/images/garnish_basil_sprig.png",
  tomatoHalf: "/src/assets/images/garnish_tomato_half.png",
  cherryTomato: "/src/assets/images/garnish_cherry_tomato.png",
  chiliSlice: "/src/assets/images/garnish_chili_slice.png",
  truffleSlice: "/src/assets/images/garnish_truffle_slice.png",
} as const

type GarnishPiece = {
  src: string
  /** Position in percentages relative to the full stage */
  left: string
  top: string
  /** Responsive width using cqw / clamp */
  width: string
  rotate: number
  /** Parallax multiplier applied to scroll offset (higher = closer to camera) */
  depth: number
  /** Slight rotation delta on scroll (degrees) */
  spin: number
  /** Optional subtle foreground blur for cinematic depth of field */
  blur?: number
  /** Optional horizontal mirror */
  flipX?: boolean
  opacity?: number
}

function getGarnishPieces(variant: FlavorSlide["garnish"]): GarnishPiece[] {
  switch (variant) {
    case "chili":
      return [
        { src: GARNISH_ASSETS.basilLeaf, left: "-2.2%", top: "38%", width: "clamp(84px, 9.6cqw, 146px)", rotate: -54, depth: 1.55, spin: -14, blur: 0.5 },
        { src: GARNISH_ASSETS.chiliSlice, left: "26%", top: "10%", width: "clamp(38px, 4.1cqw, 62px)", rotate: 32, depth: 1.15, spin: 18 },
        { src: GARNISH_ASSETS.chiliSlice, left: "30.5%", top: "28%", width: "clamp(48px, 5.2cqw, 78px)", rotate: -22, depth: 1.45, spin: -16 },
        { src: GARNISH_ASSETS.basilSprig, left: "14.5%", top: "43%", width: "clamp(58px, 6.2cqw, 96px)", rotate: 14, depth: 1.25, spin: 10 },
        { src: GARNISH_ASSETS.basilLeaf, left: "69%", top: "9.5%", width: "clamp(34px, 3.6cqw, 56px)", rotate: -38, depth: 0.95, spin: 16, flipX: true },
        { src: GARNISH_ASSETS.cherryTomato, left: "77.5%", top: "31%", width: "clamp(52px, 5.6cqw, 84px)", rotate: 18, depth: 1.35, spin: -12 },
        { src: GARNISH_ASSETS.chiliSlice, left: "91%", top: "31%", width: "clamp(52px, 5.4cqw, 82px)", rotate: 46, depth: 1.5, spin: 22, blur: 0.5 },
        { src: GARNISH_ASSETS.tomatoHalf, left: "-1.5%", top: "85%", width: "clamp(64px, 6.8cqw, 102px)", rotate: -28, depth: 1.65, spin: -18, blur: 1.1 },
      ]
    case "pesto":
      return [
        { src: GARNISH_ASSETS.basilLeaf, left: "-2%", top: "39%", width: "clamp(88px, 10.2cqw, 154px)", rotate: -48, depth: 1.6, spin: -15, blur: 0.5 },
        { src: GARNISH_ASSETS.basilLeaf, left: "26%", top: "10%", width: "clamp(42px, 4.4cqw, 68px)", rotate: 28, depth: 1.1, spin: 16 },
        { src: GARNISH_ASSETS.tomatoHalf, left: "31%", top: "28%", width: "clamp(44px, 4.8cqw, 72px)", rotate: -18, depth: 1.4, spin: -14 },
        { src: GARNISH_ASSETS.basilSprig, left: "14%", top: "43%", width: "clamp(66px, 7.1cqw, 108px)", rotate: 12, depth: 1.3, spin: 12 },
        { src: GARNISH_ASSETS.basilSprig, left: "69%", top: "9%", width: "clamp(44px, 4.6cqw, 70px)", rotate: -28, depth: 0.9, spin: 18 },
        { src: GARNISH_ASSETS.cherryTomato, left: "78%", top: "31%", width: "clamp(52px, 5.6cqw, 84px)", rotate: 16, depth: 1.35, spin: -12 },
        { src: GARNISH_ASSETS.basilLeaf, left: "90.5%", top: "34%", width: "clamp(66px, 7.2cqw, 110px)", rotate: 38, depth: 1.5, spin: 16, flipX: true, blur: 0.4 },
        { src: GARNISH_ASSETS.basilLeaf, left: "-1.5%", top: "86%", width: "clamp(68px, 7.2cqw, 108px)", rotate: 18, depth: 1.7, spin: -14, blur: 1.2 },
      ]
    case "truffle":
      return [
        { src: GARNISH_ASSETS.truffleSlice, left: "-2%", top: "40%", width: "clamp(78px, 8.8cqw, 134px)", rotate: -24, depth: 1.55, spin: -16, blur: 0.5 },
        { src: GARNISH_ASSETS.truffleSlice, left: "26.5%", top: "10.5%", width: "clamp(38px, 4cqw, 60px)", rotate: 36, depth: 1.05, spin: 18 },
        { src: GARNISH_ASSETS.truffleSlice, left: "31.5%", top: "28.5%", width: "clamp(48px, 5.2cqw, 78px)", rotate: -14, depth: 1.4, spin: -15 },
        { src: GARNISH_ASSETS.basilSprig, left: "14.5%", top: "43%", width: "clamp(54px, 5.8cqw, 90px)", rotate: 16, depth: 1.25, spin: 10, opacity: 0.92 },
        { src: GARNISH_ASSETS.basilLeaf, left: "69.5%", top: "9.5%", width: "clamp(34px, 3.6cqw, 56px)", rotate: -34, depth: 0.95, spin: 14, flipX: true, opacity: 0.88 },
        { src: GARNISH_ASSETS.truffleSlice, left: "77.5%", top: "30.5%", width: "clamp(56px, 6cqw, 92px)", rotate: 22, depth: 1.35, spin: -18 },
        { src: GARNISH_ASSETS.truffleSlice, left: "91%", top: "33%", width: "clamp(54px, 5.6cqw, 86px)", rotate: -38, depth: 1.5, spin: 18, blur: 0.6 },
        { src: GARNISH_ASSETS.basilLeaf, left: "-1.5%", top: "86%", width: "clamp(64px, 6.8cqw, 102px)", rotate: 22, depth: 1.65, spin: -12, blur: 1.1 },
      ]
    case "garlic":
      return [
        { src: GARNISH_ASSETS.basilLeaf, left: "-2%", top: "39%", width: "clamp(84px, 9.5cqw, 144px)", rotate: -52, depth: 1.55, spin: -15, blur: 0.5 },
        { src: GARNISH_ASSETS.tomatoHalf, left: "26.5%", top: "10%", width: "clamp(40px, 4.3cqw, 64px)", rotate: 26, depth: 1.15, spin: 16 },
        { src: GARNISH_ASSETS.cherryTomato, left: "31%", top: "28%", width: "clamp(46px, 5cqw, 74px)", rotate: -16, depth: 1.4, spin: -14 },
        { src: GARNISH_ASSETS.basilSprig, left: "14%", top: "43%", width: "clamp(60px, 6.4cqw, 98px)", rotate: 14, depth: 1.25, spin: 10 },
        { src: GARNISH_ASSETS.basilLeaf, left: "69%", top: "9.5%", width: "clamp(34px, 3.6cqw, 56px)", rotate: -38, depth: 0.95, spin: 16, flipX: true },
        { src: GARNISH_ASSETS.cherryTomato, left: "78%", top: "31%", width: "clamp(54px, 5.8cqw, 86px)", rotate: 18, depth: 1.35, spin: -12 },
        { src: GARNISH_ASSETS.tomatoHalf, left: "90.5%", top: "32%", width: "clamp(54px, 5.8cqw, 88px)", rotate: 32, depth: 1.5, spin: 20, blur: 0.5 },
        { src: GARNISH_ASSETS.basilLeaf, left: "-1.5%", top: "86%", width: "clamp(66px, 7.2cqw, 108px)", rotate: 16, depth: 1.7, spin: -14, blur: 1.2 },
      ]
    case "basil":
    default:
      return [
        { src: GARNISH_ASSETS.basilLeaf, left: "-2.2%", top: "38%", width: "clamp(88px, 10.2cqw, 156px)", rotate: -52, depth: 1.6, spin: -15, blur: 0.5 },
        { src: GARNISH_ASSETS.basilLeaf, left: "26.2%", top: "10%", width: "clamp(38px, 4.1cqw, 62px)", rotate: 24, depth: 1.1, spin: 16 },
        { src: GARNISH_ASSETS.tomatoHalf, left: "31%", top: "28%", width: "clamp(46px, 5cqw, 76px)", rotate: -22, depth: 1.45, spin: -14 },
        { src: GARNISH_ASSETS.basilSprig, left: "14.2%", top: "43%", width: "clamp(62px, 6.8cqw, 104px)", rotate: 12, depth: 1.28, spin: 12 },
        { src: GARNISH_ASSETS.basilLeaf, left: "69.5%", top: "9%", width: "clamp(34px, 3.6cqw, 56px)", rotate: -38, depth: 0.92, spin: 18, flipX: true },
        { src: GARNISH_ASSETS.cherryTomato, left: "77.8%", top: "31%", width: "clamp(54px, 5.8cqw, 88px)", rotate: 14, depth: 1.38, spin: -12 },
        { src: GARNISH_ASSETS.tomatoHalf, left: "90.5%", top: "32%", width: "clamp(54px, 5.8cqw, 88px)", rotate: 28, depth: 1.52, spin: 18, blur: 0.45 },
        { src: GARNISH_ASSETS.basilLeaf, left: "-1.5%", top: "86%", width: "clamp(68px, 7.4cqw, 112px)", rotate: 16, depth: 1.72, spin: -14, blur: 1.2 },
      ]
  }
}

/** Real photorealistic floating culinary garnishes with per-piece scroll parallax depth. */
const FloatingGarnish = React.memo(function FloatingGarnish({
  variant,
  registerPiece,
}: {
  variant: FlavorSlide["garnish"]
  registerPiece: (el: HTMLImageElement | null, piece: GarnishPiece) => void
}) {
  const pieces = React.useMemo(() => getGarnishPieces(variant), [variant])

  return (
    <div className="relative w-full h-full pointer-events-none select-none overflow-hidden" aria-hidden="true">
      {pieces.map((p, idx) => (
        <img
          key={idx}
          ref={(el) => registerPiece(el, p)}
          src={p.src}
          alt=""
          decoding="async"
          draggable={false}
          referrerPolicy="no-referrer"
          className="rfs-garnish-piece"
          style={{
            left: p.left,
            top: p.top,
            width: p.width,
            opacity: p.opacity ?? 1,
            transform: `translate3d(0,0,0) rotate(${p.rotate}deg)${p.flipX ? " scaleX(-1)" : ""}`,
          }}
        />
      ))}
    </div>
  )
})

/** Memoized below-the-fold acts so hero slide state changes never re-render heavy sections or Three.js. */
const BelowFoldActs = React.memo(function BelowFoldActs({
  slides,
  brand,
  cart,
  totalItems,
  onAddAngled,
  onAddCustomPizza,
  onOpenOrder,
  onBackToTop,
}: {
  slides: FlavorSlide[]
  brand: string
  cart: Record<number, number>
  totalItems: number
  onAddAngled: (idx: number) => void
  onAddCustomPizza: (payload: CustomPizzaOrderPayload) => void
  onOpenOrder: () => void
  onBackToTop: () => void
}) {
  return (
    <>
      {/* Act 2: Angled-Seam Editorial Pizza Showcase right above Our Craft */}
      <AngledPizzaShowcase
        slides={slides}
        quantities={cart}
        onAdd={onAddAngled}
      />

      {/* Act 3 Destination: Deep tomato crimson pinned 3D Our Craft section */}
      <OurCraftSection
        brand={brand}
        totalItems={totalItems}
        onOrder={onOpenOrder}
        onBackToTop={onBackToTop}
      />

      {/* Act 4 Destination: Pinned Triple-Cheese Pull Experience */}
      <CheesePullSection />

      {/* Act 5 Destination: Light-Studio Interactive Pizza Builder */}
      <PizzaBuilderSection
        brand={brand}
        totalItems={totalItems}
        onAddCustomPizza={onAddCustomPizza}
        onOpenOrder={onOpenOrder}
        onBackToTop={onBackToTop}
      />

      {/* Act 6 Destination: Deep Olive-Basil Opposing Split-Screen Pairings */}
      <AperitivoPairingsSection />

      {/* Act 7 Destination: Warm Cream-Beige Pinned Horizontal Restaurant Gallery */}
      <HouseGallerySection />

      {/* Act 8 Destination: Deep San Marzano Crimson Center Aperture Origin Reveal */}
      <VolcanicOriginSection />

      {/* Act 9 Destination: Deep Espresso Full-Bleed Evening Ritual Curtain Reveals */}
      <EveningRitualSection />

      {/* Act 10 Destination: Deep Espresso 3D Parallax Closing Finale & Footer */}
      <ParallaxFinaleSection
        brand={brand}
        totalItems={totalItems}
        onOpenOrder={onOpenOrder}
        onBackToTop={onBackToTop}
      />
    </>
  )
})

const CSS =
  ".rfs-track{position:relative;width:100%}" +
  ".rfs-root{position:sticky;top:0;width:100%;overflow:hidden;container-type:size;color:#fff;outline:none;user-select:none}" +
  ".rfs-root:focus-visible{box-shadow:inset 0 0 0 2px rgba(255,255,255,.8)}" +
  ".rfs-stage{position:absolute;inset:0;--u:min(1cqw,1.6cqh)}" +
  ".rfs-bg-layer{position:absolute;inset:0;pointer-events:none;will-change:opacity;backface-visibility:hidden;-webkit-backface-visibility:hidden}" +
  ".rfs-glow{position:absolute;inset:0;pointer-events:none}" +
  ".rfs-vignette{position:absolute;inset:0;pointer-events:none;background:radial-gradient(122% 96% at 50% 48%,rgba(0,0,0,0) 54%,rgba(0,0,0,.36) 100%)}" +

  /* Giant condensed headline behind the pizza — lifted cleanly below header */
  ".rfs-hero-band{position:absolute;left:0;right:0;top:clamp(4.15rem,7.8cqh,4.95rem);display:flex;flex-direction:column;align-items:center;pointer-events:none;z-index:2;padding-inline:clamp(12px,2.5cqw,36px)}" +
  ".rfs-kicker-stack{display:grid;place-items:center;margin-bottom:2px}" +
  ".rfs-kicker{grid-area:1/1;margin:0;font-family:var(--font-display);font-size:clamp(12px,1.05cqw,15px);font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:rgba(255,255,255,.94);white-space:nowrap;will-change:opacity,transform;backface-visibility:hidden;-webkit-backface-visibility:hidden}" +
  ".rfs-word-stack{display:grid;place-items:center;width:100%}" +
  ".rfs-word{grid-area:1/1;margin:0;width:100%;text-align:center;font-family:var(--font-display);font-size:clamp(4.6rem,18.6cqw,19rem);font-weight:900;line-height:.86;letter-spacing:-.02em;text-transform:uppercase;color:#f7f1e8;white-space:nowrap;text-shadow:0 10px 36px rgba(0,0,0,.22);transform-origin:center top;transform:translate3d(0,0,0) scaleY(1.14);will-change:opacity,transform;backface-visibility:hidden;-webkit-backface-visibility:hidden}" +

  /* Center rotating Neapolitan pizza wheel — huge & gently overlapping bottom of headline */
  ".rfs-wheel{position:absolute;left:50%;top:calc(100% - var(--u) * 3.1);width:0;height:0;z-index:4;will-change:transform}" +
  ".rfs-cake{position:absolute;left:calc(var(--u) * -39);top:calc(var(--u) * -39);width:calc(var(--u) * 78);height:calc(var(--u) * 78);border-radius:50%;overflow:hidden;" +
  "box-shadow:0 calc(var(--u) * -1.4) calc(var(--u) * 5.2) rgba(0,0,0,.48),0 0 0 calc(var(--u) * .22) rgba(255,255,255,.12);background:#1a0d0b;will-change:transform;backface-visibility:hidden;-webkit-backface-visibility:hidden;transform-origin:center center}" +
  ".rfs-cake>img{position:absolute;inset:0;width:100%;height:100%;max-width:none;border-radius:50%;object-fit:cover;transform-origin:center center;will-change:opacity;backface-visibility:hidden;-webkit-backface-visibility:hidden}" +

  /* Real floating botanical garnish layer — above headline & framing the crust */
  ".rfs-garnish-layer{position:absolute;inset:0;pointer-events:none;z-index:5}" +
  ".rfs-garnish{position:absolute;inset:0;will-change:opacity}" +
  ".rfs-garnish-piece{position:absolute;height:auto;pointer-events:none;transform-origin:center center;backface-visibility:hidden;-webkit-backface-visibility:hidden}" +

  /* Left editorial rail */
  ".rfs-left{position:absolute;left:clamp(18px,3.2cqw,52px);bottom:clamp(32px,7cqh,68px);width:clamp(195px,19.5cqw,265px);z-index:6;display:flex;flex-direction:column;gap:clamp(10px,1.5cqh,16px);text-shadow:0 2px 16px rgba(0,0,0,.52)}" +
  ".rfs-counter{display:flex;align-items:flex-start;gap:4px;font-family:var(--font-display);line-height:1;font-variant-numeric:tabular-nums}" +
  ".rfs-counter-now{font-size:clamp(42px,4.4cqw,66px);font-weight:900;letter-spacing:-.02em}" +
  ".rfs-counter-total{font-size:clamp(15px,1.3cqw,20px);font-weight:700;opacity:.76;margin-top:5px}" +
  ".rfs-copy-stack{display:grid}" +
  ".rfs-copy-item{grid-area:1/1;will-change:opacity,transform}" +
  ".rfs-item-title{margin:0;font-family:var(--font-display);font-size:clamp(22px,2.1cqw,32px);font-weight:900;line-height:.98;letter-spacing:.01em;text-transform:uppercase;color:#fff}" +
  ".rfs-item-desc{margin:clamp(6px,.9cqh,10px) 0 0;font-family:var(--font-sans);font-size:clamp(13px,.95cqw,15px);font-weight:400;line-height:1.5;color:rgba(255,255,255,.92);max-width:27ch}" +

  /* Right control rail */
  ".rfs-right{position:absolute;right:clamp(18px,3.2cqw,52px);bottom:clamp(32px,7cqh,68px);width:clamp(195px,19.5cqw,265px);z-index:6;display:flex;flex-direction:column;align-items:flex-end;gap:clamp(14px,2cqh,22px);text-shadow:0 2px 14px rgba(0,0,0,.52)}" +
  ".rfs-thumbs{display:flex;align-items:center;gap:clamp(6px,.6cqw,9px)}" +
  ".rfs-thumb{position:relative;width:clamp(34px,2.6cqw,42px);height:clamp(34px,2.6cqw,42px);padding:0;border:0;border-radius:50%;overflow:hidden;cursor:pointer;background:rgba(0,0,0,.25);box-shadow:0 4px 14px rgba(0,0,0,.35);transition:transform 180ms cubic-bezier(.16,1,.3,1),box-shadow 180ms ease,opacity 180ms ease}" +
  ".rfs-thumb>img{width:100%;height:100%;object-fit:cover;display:block}" +
  ".rfs-thumb[data-active=true]{transform:scale(1.18);box-shadow:0 0 0 2px #fff,0 6px 18px rgba(0,0,0,.46);opacity:1;z-index:2}" +
  ".rfs-thumb[data-active=false]{opacity:.72}" +
  ".rfs-thumb:hover{opacity:1;transform:scale(1.12)}" +
  ".rfs-thumb:focus-visible{outline:2px solid #fff;outline-offset:3px}" +

  ".rfs-toppings-box{width:100%;max-width:205px;text-align:right}" +
  ".rfs-toppings-heading{margin:0 0 8px;font-family:var(--font-display);font-size:13px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.78)}" +
  ".rfs-toppings-stack{display:grid}" +
  ".rfs-toppings-list{grid-area:1/1;list-style:none;margin:0;padding:0;will-change:opacity,transform}" +
  ".rfs-topping-row{display:flex;align-items:center;justify-content:flex-end;gap:8px;padding:5.5px 0;font-family:var(--font-display);font-size:clamp(14px,1.02cqw,16px);font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#fff;border-top:1px solid rgba(255,255,255,.24)}" +
  ".rfs-topping-row:last-child{border-bottom:1px solid rgba(255,255,255,.24)}" +
  ".rfs-topping-mark{width:5px;height:5px;border-radius:50%;background:rgba(255,255,255,.78);flex-shrink:0}" +

  /* Circular arrow buttons (no live backdrop-filter blur over rotating full-res pizzas) */
  ".rfs-nav{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;border:1.5px solid rgba(255,255,255,.72);color:#fff;background:rgba(0,0,0,.34);cursor:pointer;transition:background-color 180ms ease,border-color 180ms ease,transform 180ms ease}" +
  ".rfs-nav:hover:not(:disabled){background:rgba(255,255,255,.24);border-color:#fff;transform:scale(1.05)}" +
  ".rfs-nav:disabled{opacity:.35;cursor:not-allowed}" +
  ".rfs-nav:focus-visible{outline:2px solid #fff;outline-offset:3px}" +

  ".rfs-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}" +

  /* Responsive mobile adjustments */
  "@container (max-width:900px){" +
  ".rfs-stage{--u:min(1.48cqw,1.32cqh)}" +
  ".rfs-hero-band{top:4.1rem}" +
  ".rfs-word{font-size:clamp(3.9rem,19.8cqw,8.2rem)}" +
  ".rfs-wheel{top:88%}" +
  ".rfs-cake{left:calc(var(--u) * -39);top:calc(var(--u) * -39);width:calc(var(--u) * 78);height:calc(var(--u) * 78)}" +
  ".rfs-left{left:18px;bottom:auto;top:clamp(10.8rem,25cqh,15.2rem);width:min(86%,340px);gap:6px}" +
  ".rfs-counter-now{font-size:34px}" +
  ".rfs-item-title{font-size:21px}" +
  ".rfs-item-desc{font-size:13px;max-width:34ch}" +
  ".rfs-left .rfs-nav{position:fixed;left:16px;bottom:18px;width:44px;height:44px}" +
  ".rfs-right{right:16px;bottom:18px;width:auto;gap:10px}" +
  ".rfs-toppings-box{display:none}" +
  ".rfs-thumbs{position:fixed;left:50%;bottom:21px;transform:translateX(-50%);gap:6px}" +
  ".rfs-thumb{width:34px;height:34px}" +
  ".rfs-garnish-layer{opacity:.78}" +
  "}" +
  "@container (max-width:640px){" +
  ".rfs-left{display:flex;flex-direction:column;align-items:center;text-align:center;left:50%;transform:translateX(-50%);width:90%;top:clamp(10.6rem,23.5cqh,14.5rem)}" +
  ".rfs-counter{justify-content:center}" +
  ".rfs-item-desc{margin-inline:auto}" +
  ".rfs-left .rfs-nav{position:fixed;left:14px;bottom:16px;transform:none}" +
  ".rfs-wheel{top:91%}" +
  ".rfs-cake{left:calc(var(--u) * -42);top:calc(var(--u) * -42);width:calc(var(--u) * 84);height:calc(var(--u) * 84)}" +
  ".rfs-garnish-layer{opacity:.68}" +
  "}"

export default function RotatingFlavorSlider({
  slides,
  brand = "NAPOLI FUOCO",
  turn = 52,
  scrollPerSlide = 0.85,
  height = "100svh",
  className,
  onChange,
}: RotatingFlavorSliderProps) {
  const n = slides.length
  const [active, setActive] = React.useState(0)
  const [activeSheet, setActiveSheet] = React.useState<SheetKind>(null)
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false)
  const [cart, setCart] = React.useState<Record<number, number>>({})
  const [customCart, setCustomCart] = React.useState<(CustomPizzaOrderPayload & { qty: number })[]>([])
  const [orderPlaced, setOrderPlaced] = React.useState(false)

  const track = React.useRef<HTMLDivElement | null>(null)
  const root = React.useRef<HTMLElement | null>(null)
  const headerRef = React.useRef<HTMLElement | null>(null)
  const glowRef = React.useRef<HTMLDivElement | null>(null)
  const bgLayers = React.useRef<(HTMLDivElement | null)[]>([])
  const vignetteRef = React.useRef<HTMLDivElement | null>(null)
  const wheelEl = React.useRef<HTMLDivElement | null>(null)
  const cake = React.useRef<HTMLDivElement | null>(null)
  const leftRail = React.useRef<HTMLDivElement | null>(null)
  const rightRail = React.useRef<HTMLDivElement | null>(null)
  const photos = React.useRef<(HTMLImageElement | null)[]>([])
  const words = React.useRef<(HTMLHeadingElement | null)[]>([])
  const kickers = React.useRef<(HTMLParagraphElement | null)[]>([])
  const copies = React.useRef<(HTMLDivElement | null)[]>([])
  const toppings = React.useRef<(HTMLUListElement | null)[]>([])
  const garnishes = React.useRef<(HTMLDivElement | null)[]>([])
  const garnishPieces = React.useRef<{ el: HTMLImageElement; piece: GarnishPiece }[][]>([])
  const trigger = React.useRef<ScrollTrigger | null>(null)
  const reduced = React.useRef(false)
  const last = React.useRef(0)
  const lastProgress = React.useRef(0)
  const targetProgressRef = React.useRef(0)
  const displayProgressRef = React.useRef(0)
  const targetIndexRef = React.useRef(0)
  const isProgrammaticScrollRef = React.useRef(false)
  const jumpTweenRef = React.useRef<gsap.core.Tween | null>(null)
  const applyRef = React.useRef<((tRaw: number) => void) | null>(null)
  const changed = React.useRef(onChange)
  changed.current = onChange

  const slideSpan = Math.max(0, n - 1) * scrollPerSlide
  const slideEnd = n > 1 ? slideSpan / (slideSpan + PORTAL_SCROLL) : 0.5
  const totalHeightFactor = 1 + slideSpan + PORTAL_SCROLL

  React.useEffect(() => {
    if (!n || !track.current || !root.current) return
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    reduced.current = mq.matches

    let inPortalState: boolean | null = null
    let shadowHidden: boolean | null = null
    let cachedRootH = window.innerHeight
    let cachedWheelRestY = 0
    let cachedFullScale = 2.6

    const measureHero = () => {
      const rootEl = root.current
      if (!rootEl) return
      const rootW = rootEl.clientWidth || window.innerWidth
      const rootH = rootEl.clientHeight || window.innerHeight
      cachedRootH = rootH
      cachedWheelRestY = wheelEl.current ? wheelEl.current.offsetTop : rootH * 0.96
      const baseDiam = cake.current?.offsetWidth || Math.min(rootW, rootH) * 0.78
      cachedFullScale = (Math.hypot(rootW, rootH) * 1.18) / Math.max(1, baseDiam)
    }
    measureHero()

    const apply = (tRaw: number) => {
      const t = clamp(tRaw, 0, 1)
      lastProgress.current = t
      const still = reduced.current
      const isPortal = t > slideEnd

      if (!isPortal) {
        // ACT 1: 5-pizza rotating showcase — pure GPU opacity crossfades (zero --rfs-glow style recalc!)
        const p = slideEnd > 0 ? clamp((t / slideEnd) * (n - 1), 0, n - 1) : 0
        const base = clamp(Math.floor(p), 0, n - 1)
        const local = p - base

        if (inPortalState !== false) {
          inPortalState = false
          if (glowRef.current) glowRef.current.style.opacity = "1"
          if (vignetteRef.current) vignetteRef.current.style.opacity = "1"
          if (wheelEl.current) wheelEl.current.style.transform = "translate3d(0,0,0)"
          if (headerRef.current) {
            headerRef.current.style.opacity = "1"
            headerRef.current.style.transform = "translate3d(0,0,0)"
            headerRef.current.style.pointerEvents = "auto"
          }
          if (leftRail.current) {
            leftRail.current.style.opacity = "1"
            leftRail.current.style.transform = "translate3d(0,0,0)"
            leftRail.current.style.pointerEvents = "auto"
          }
          if (rightRail.current) {
            rightRail.current.style.opacity = "1"
            rightRail.current.style.transform = "translate3d(0,0,0)"
            rightRail.current.style.pointerEvents = "auto"
          }
        }

        if (cake.current) {
          cake.current.style.transform =
            "translate3d(0,0,0) rotate(" + (still ? 0 : p * turn).toFixed(2) + "deg) scale(1)"
          if (shadowHidden !== false) {
            shadowHidden = false
            cake.current.style.boxShadow =
              "0 calc(var(--u) * -1.4) calc(var(--u) * 5.2) rgba(0,0,0,.48),0 0 0 calc(var(--u) * .22) rgba(255,255,255,.12)"
          }
        }

        for (let i = 0; i < n; i++) {
          const bg = bgLayers.current[i]
          if (bg) {
            const bgOp = i === base ? 1 : i === base + 1 ? smoothstep(0.24, 0.76, local) : 0
            bg.style.opacity = bgOp.toFixed(3)
            bg.style.visibility = bgOp > 0.004 ? "visible" : "hidden"
          }
          const d = p - i
          const a = Math.abs(d)
          const clamped = clamp(d, -1, 1)
          const ac = Math.abs(clamped)

          const ph = photos.current[i]
          if (ph) {
            const op = crispPhotoOpacity(i, p)
            ph.style.opacity = op.toFixed(3)
            ph.style.visibility = op > 0.004 ? "visible" : "hidden"
          }

          const wd = words.current[i]
          if (wd) {
            if (a < 0.56) {
              const wordOp = 1 - smoothstep(0.18, 0.48, a)
              wd.style.opacity = wordOp.toFixed(3)
              wd.style.transform = still
                ? "translate3d(0,0,0) scaleY(1.14)"
                : "translate3d(0," + (-clamped * 22).toFixed(1) + "px,0) scaleY(1.14)"
              wd.style.visibility = wordOp > 0.004 ? "visible" : "hidden"
            } else {
              wd.style.opacity = "0"
              wd.style.visibility = "hidden"
            }
          }

          const kk = kickers.current[i]
          if (kk) {
            if (a < 0.52) {
              const kOp = 1 - smoothstep(0.18, 0.46, a)
              kk.style.opacity = kOp.toFixed(3)
              kk.style.transform = still ? "translate3d(0,0,0)" : "translate3d(0," + (-clamped * 12).toFixed(1) + "px,0)"
              kk.style.visibility = kOp > 0.004 ? "visible" : "hidden"
            } else {
              kk.style.opacity = "0"
              kk.style.visibility = "hidden"
            }
          }

          const cp = copies.current[i]
          if (cp) {
            if (a < 0.52) {
              const cOp = 1 - smoothstep(0.18, 0.46, a)
              cp.style.opacity = cOp.toFixed(3)
              cp.style.transform = still ? "translate3d(0,0,0)" : "translate3d(0," + (-clamped * 14).toFixed(1) + "px,0)"
              cp.style.visibility = cOp > 0.004 ? "visible" : "hidden"
            } else {
              cp.style.opacity = "0"
              cp.style.visibility = "hidden"
            }
          }

          const tp = toppings.current[i]
          if (tp) {
            if (a < 0.52) {
              const tOp = 1 - smoothstep(0.18, 0.46, a)
              tp.style.opacity = tOp.toFixed(3)
              tp.style.transform = still ? "translate3d(0,0,0)" : "translate3d(0," + (clamped * 12).toFixed(1) + "px,0)"
              tp.style.visibility = tOp > 0.004 ? "visible" : "hidden"
            } else {
              tp.style.opacity = "0"
              tp.style.visibility = "hidden"
            }
          }

          const gr = garnishes.current[i]
          if (gr) {
            if (ac < 0.6) {
              const gOp = 1 - smoothstep(0.2, 0.54, ac)
              gr.style.opacity = gOp.toFixed(3)
              gr.style.visibility = gOp > 0.004 ? "visible" : "hidden"
            } else {
              gr.style.opacity = "0"
              gr.style.visibility = "hidden"
            }
          }

          const pcs = garnishPieces.current[i]
          if (pcs && ac < 0.58) {
            for (let k = 0; k < pcs.length; k++) {
              const { el, piece } = pcs[k]
              if (still) {
                el.style.transform = `translate3d(0,0,0) rotate(${piece.rotate}deg)${piece.flipX ? " scaleX(-1)" : ""}`
              } else {
                const dy = (-clamped * 54 * piece.depth).toFixed(1)
                const rot = (piece.rotate + clamped * piece.spin).toFixed(1)
                el.style.transform = `translate3d(0,${dy}px,0) rotate(${rot}deg)${piece.flipX ? " scaleX(-1)" : ""}`
              }
            }
          }
        }

        if (!isProgrammaticScrollRef.current) {
          const now = Math.round(p)
          targetIndexRef.current = now
          if (now !== last.current) {
            last.current = now
            setActive(now)
            changed.current?.(now)
          }
        }
      } else {
        // ACT 2: Margherita returns -> hero exits -> full-screen zoom holds steady into 3D Our Craft
        const u = clamp((t - slideEnd) / Math.max(0.0001, 1 - slideEnd), 0, 1)
        const ret = smoothstep(0, 0.26, u)
        const marinaraOut = 1 - smoothstep(0, 0.14, u)
        const margheritaWordIn = smoothstep(0.08, 0.22, u)
        const margheritaWordOut = 1 - smoothstep(0.28, 0.48, u)
        const margheritaWordOp = margheritaWordIn * margheritaWordOut
        const railFade = 1 - smoothstep(0.16, 0.36, u)
        const headerFade = 1 - smoothstep(0.44, 0.68, u)
        const edgeFade = 1 - smoothstep(0.26, 0.72, u)
        const zoom = still ? 0 : smoothstep(0.26, 0.88, u)

        // Blend background seamlessly into pure flat #d10824 crimson via GPU opacity (zero paint storm)
        inPortalState = true
        if (glowRef.current) glowRef.current.style.opacity = String(edgeFade)
        if (vignetteRef.current) vignetteRef.current.style.opacity = String(edgeFade)

        for (let i = 0; i < n; i++) {
          const bg = bgLayers.current[i]
          if (bg) {
            const bgOp = i === 0 ? ret : i === n - 1 ? 1 - ret : 0
            bg.style.opacity = bgOp.toFixed(4)
            bg.style.visibility = bgOp > 0.002 ? "visible" : "hidden"
          }
        }

        // Cross-fade pizza image back to Margherita (index 0)
        for (let i = 0; i < n; i++) {
          const ph = photos.current[i]
          if (ph) {
            const op = i === 0 ? ret : i === n - 1 ? 1 - ret : 0
            ph.style.opacity = op.toFixed(4)
            ph.style.visibility = op > 0.002 ? "visible" : "hidden"
          }

          // Hero headlines & kickers
          const wd = words.current[i]
          if (wd) {
            if (i === n - 1) {
              wd.style.opacity = String(marinaraOut)
              wd.style.transform = still ? "translate3d(0,0,0) scaleY(1.14)" : `translate3d(0,${(-u * 120).toFixed(1)}px,0) scaleY(1.14)`
              wd.style.visibility = marinaraOut > 0.01 ? "visible" : "hidden"
            } else if (i === 0) {
              const drift = still ? 0 : -(smoothstep(0.28, 0.52, u) * 70)
              wd.style.opacity = String(margheritaWordOp)
              wd.style.transform = `translate3d(0,${drift.toFixed(1)}px,0) scaleY(1.14)`
              wd.style.visibility = margheritaWordOp > 0.01 ? "visible" : "hidden"
            } else {
              wd.style.opacity = "0"
              wd.style.visibility = "hidden"
            }
          }

          const kk = kickers.current[i]
          if (kk) {
            if (i === n - 1) {
              kk.style.opacity = String(marinaraOut)
              kk.style.visibility = marinaraOut > 0.01 ? "visible" : "hidden"
            } else if (i === 0) {
              kk.style.opacity = String(margheritaWordOp)
              kk.style.transform = still ? "none" : `translateY(${(-smoothstep(0.28, 0.52, u) * 40).toFixed(1)}px)`
              kk.style.visibility = margheritaWordOp > 0.01 ? "visible" : "hidden"
            } else {
              kk.style.opacity = "0"
              kk.style.visibility = "hidden"
            }
          }

          const cp = copies.current[i]
          if (cp) {
            if (i === n - 1) {
              cp.style.opacity = String(marinaraOut)
              cp.style.visibility = marinaraOut > 0.01 ? "visible" : "hidden"
            } else {
              cp.style.opacity = "0"
              cp.style.visibility = "hidden"
            }
          }

          const tp = toppings.current[i]
          if (tp) {
            if (i === n - 1) {
              tp.style.opacity = String(marinaraOut)
              tp.style.visibility = marinaraOut > 0.01 ? "visible" : "hidden"
            } else {
              tp.style.opacity = "0"
              tp.style.visibility = "hidden"
            }
          }

          const gr = garnishes.current[i]
          if (gr) {
            if (i === n - 1) {
              gr.style.opacity = String(marinaraOut)
              gr.style.visibility = marinaraOut > 0.01 ? "visible" : "hidden"
            } else if (i === 0) {
              const gOp = margheritaWordIn * (1 - smoothstep(0.24, 0.46, u))
              gr.style.opacity = String(gOp)
              gr.style.visibility = gOp > 0.01 ? "visible" : "hidden"
            } else {
              gr.style.opacity = "0"
              gr.style.visibility = "hidden"
            }
          }

          const pcs = garnishPieces.current[i]
          if (pcs && i === 0) {
            const spread = still ? 0 : smoothstep(0.24, 0.48, u)
            for (let k = 0; k < pcs.length; k++) {
              const { el, piece } = pcs[k]
              if (still) {
                el.style.transform = `translate3d(0,0,0) rotate(${piece.rotate}deg)${piece.flipX ? " scaleX(-1)" : ""}`
              } else {
                const dy = (-spread * 110 * piece.depth).toFixed(2)
                const rot = (piece.rotate + spread * piece.spin * 1.4).toFixed(2)
                const sc = (1 + spread * 0.16).toFixed(4)
                el.style.transform = `translate3d(0,${dy}px,0) rotate(${rot}deg) scale(${piece.flipX ? -Number(sc) : sc},${sc})`
              }
            }
          }
        }

        // Fade out hero side rails & header cleanly as pizza takes over screen
        if (leftRail.current) {
          leftRail.current.style.opacity = String(railFade)
          leftRail.current.style.transform = still ? "none" : `translate3d(${(-(1 - railFade) * 32).toFixed(1)}px,0,0)`
          leftRail.current.style.pointerEvents = railFade < 0.15 ? "none" : "auto"
        }
        if (rightRail.current) {
          rightRail.current.style.opacity = String(railFade)
          rightRail.current.style.transform = still ? "none" : `translate3d(${((1 - railFade) * 32).toFixed(1)}px,0,0)`
          rightRail.current.style.pointerEvents = railFade < 0.15 ? "none" : "auto"
        }
        if (headerRef.current) {
          headerRef.current.style.opacity = String(headerFade)
          headerRef.current.style.transform = still ? "none" : `translate3d(0,${(-(1 - headerFade) * 20).toFixed(1)}px,0)`
          headerRef.current.style.pointerEvents = headerFade < 0.15 ? "none" : "auto"
        }

        // Lift Margherita to viewport center & zoom edge-to-edge using cached dimensions (zero forced reflow)
        if (wheelEl.current && cake.current) {
          const liftY = (cachedRootH * 0.5 - cachedWheelRestY) * zoom
          const scaleNow = 1 + (cachedFullScale - 1) * zoom
          const rotNow = still ? 0 : (n - 1) * turn + ret * 26 + zoom * 54

          wheelEl.current.style.transform = `translate3d(0,${liftY.toFixed(2)}px,0)`
          cake.current.style.transform = `translate3d(0,0,0) rotate(${rotNow.toFixed(2)}deg) scale(${scaleNow.toFixed(4)})`
          const hideShadow = zoom > 0.12
          if (shadowHidden !== hideShadow) {
            shadowHidden = hideShadow
            cake.current.style.boxShadow = hideShadow
              ? "none"
              : "0 calc(var(--u) * -1.4) calc(var(--u) * 5.2) rgba(0,0,0,.48),0 0 0 calc(var(--u) * .22) rgba(255,255,255,.12)"
          }
        }

        if (!isProgrammaticScrollRef.current && last.current !== 0 && ret > 0.5) {
          last.current = 0
          targetIndexRef.current = 0
          setActive(0)
        }
      }
    }
    applyRef.current = apply

    const cancelJump = (e?: Event) => {
      if (e?.target instanceof Element && e.target.closest(".rfs-nav, .rfs-thumb, header button")) {
        return
      }
      if (jumpTweenRef.current) {
        jumpTweenRef.current.kill()
        jumpTweenRef.current = null
      }
      if (isProgrammaticScrollRef.current) {
        isProgrammaticScrollRef.current = false
        const stNow = trigger.current
        if (stNow && stNow.progress <= slideEnd) {
          const pNow = slideEnd > 0 ? clamp((stNow.progress / slideEnd) * (n - 1), 0, n - 1) : 0
          const idxNow = Math.round(pNow)
          targetIndexRef.current = idxNow
          if (idxNow !== last.current) {
            last.current = idxNow
            setActive(idxNow)
            changed.current?.(idxNow)
          }
        }
      }
    }

    // Smooth frame-rate-independent ticker damping keeps wheel scroll silky with zero stepped blur
    const onTick = (_time: number, deltaMs: number) => {
      if (isProgrammaticScrollRef.current) return
      const target = targetProgressRef.current
      const cur = displayProgressRef.current
      const diff = target - cur
      if (Math.abs(diff) < 0.00015) {
        if (cur !== target) {
          displayProgressRef.current = target
          apply(target)
        }
        return
      }
      if (reduced.current) {
        displayProgressRef.current = target
        apply(target)
        return
      }
      const dt = Math.min(0.05, Math.max(0.001, deltaMs / 1000))
      const factor = 1 - Math.exp(-34 * dt)
      const next = cur + diff * factor
      displayProgressRef.current = next
      apply(next)
    }

    const st = ScrollTrigger.create({
      trigger: track.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        targetProgressRef.current = self.progress
        if (reduced.current) {
          displayProgressRef.current = self.progress
          apply(self.progress)
        }
      },
      onRefresh: (self) => {
        measureHero()
        targetProgressRef.current = self.progress
        displayProgressRef.current = self.progress
        apply(self.progress)
      },
    })
    trigger.current = st
    targetProgressRef.current = st.progress
    displayProgressRef.current = st.progress
    apply(st.progress)
    gsap.ticker.add(onTick)

    // User wheel/touch/pointer input always cancels any programmatic button jump immediately
    window.addEventListener("wheel", cancelJump, { passive: true })
    window.addEventListener("touchstart", cancelJump, { passive: true })
    window.addEventListener("pointerdown", cancelJump, { passive: true })

    const onMq = () => {
      reduced.current = mq.matches
      targetProgressRef.current = st.progress
      displayProgressRef.current = st.progress
      apply(st.progress)
    }
    mq.addEventListener("change", onMq)
    return () => {
      cancelJump()
      applyRef.current = null
      gsap.ticker.remove(onTick)
      window.removeEventListener("wheel", cancelJump)
      window.removeEventListener("touchstart", cancelJump)
      window.removeEventListener("pointerdown", cancelJump)
      mq.removeEventListener("change", onMq)
      st.kill()
      trigger.current = null
    }
  }, [n, slides, turn, slideEnd])

  // Escape key closes sheet / mobile menu
  React.useEffect(() => {
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveSheet(null)
        setMobileMenuOpen(false)
      }
    }
    window.addEventListener("keydown", onEsc)
    return () => window.removeEventListener("keydown", onEsc)
  }, [])

  const go = (i: number) => {
    const st = trigger.current
    if (!st) return
    const to = clamp(i, 0, n - 1)
    const span = Math.max(1, st.end - st.start)
    const targetProgress = n > 1 ? (to / (n - 1)) * slideEnd : 0
    const targetY = st.start + span * targetProgress

    // Update target immediately so rapid Prev/Next clicks step cleanly without stale React state
    targetIndexRef.current = to
    if (last.current !== to) {
      last.current = to
      setActive(to)
      changed.current?.(to)
    }

    if (jumpTweenRef.current) {
      jumpTweenRef.current.kill()
      jumpTweenRef.current = null
    }

    if (reduced.current) {
      isProgrammaticScrollRef.current = false
      window.scrollTo({ top: targetY, behavior: "auto" })
      targetProgressRef.current = targetProgress
      displayProgressRef.current = targetProgress
      applyRef.current?.(targetProgress)
      return
    }

    const startY = window.scrollY
    const distSlides = Math.abs(targetY - startY) / Math.max(1, (span * slideEnd) / Math.max(1, n - 1))
    const duration = clamp(0.46 + distSlides * 0.12, 0.46, 0.88)

    isProgrammaticScrollRef.current = true
    const proxy = { y: startY }
    jumpTweenRef.current = gsap.to(proxy, {
      y: targetY,
      duration,
      ease: "power3.inOut",
      onUpdate: () => {
        window.scrollTo(0, proxy.y)
        const pNorm = clamp((proxy.y - st.start) / span, 0, 1)
        targetProgressRef.current = pNorm
        displayProgressRef.current = pNorm
        applyRef.current?.(pNorm)
      },
      onComplete: () => {
        window.scrollTo(0, targetY)
        targetProgressRef.current = targetProgress
        displayProgressRef.current = targetProgress
        applyRef.current?.(targetProgress)
        jumpTweenRef.current = null
        isProgrammaticScrollRef.current = false
      },
    })
  }

  const backToTop = React.useCallback(() => {
    if (jumpTweenRef.current) {
      jumpTweenRef.current.kill()
      jumpTweenRef.current = null
    }
    isProgrammaticScrollRef.current = false
    window.scrollTo({ top: 0, behavior: reduced.current ? "auto" : "smooth" })
  }, [])

  const onKey = (e: React.KeyboardEvent) => {
    if (activeSheet || lastProgress.current > slideEnd + 0.02) return
    if (e.key === "ArrowRight") go(targetIndexRef.current + 1)
    else if (e.key === "ArrowLeft") go(targetIndexRef.current - 1)
    else return
    e.preventDefault()
  }

  const adjustQty = React.useCallback((index: number, delta: number) => {
    setOrderPlaced(false)
    setCart((prev) => {
      const nextQty = (prev[index] ?? 0) + delta
      const updated = { ...prev }
      if (nextQty <= 0) delete updated[index]
      else updated[index] = nextQty
      return updated
    })
  }, [])

  const handleAddAngled = React.useCallback((idx: number) => adjustQty(idx, 1), [adjustQty])

  const garnishRegistrars = React.useMemo(
    () =>
      Array.from({ length: n }, (_, i) => (el: HTMLImageElement | null, piece: GarnishPiece) => {
        if (!el) return
        const list = (garnishPieces.current[i] ??= [])
        const existing = list.findIndex((item) => item.el === el)
        if (existing === -1) list.push({ el, piece })
        else list[existing] = { el, piece }
      }),
    [n]
  )

  const addCustomPizza = React.useCallback((payload: CustomPizzaOrderPayload) => {
    setOrderPlaced(false)
    setCustomCart((prev) => {
      const idx = prev.findIndex((item) => item.signatureKey === payload.signatureKey)
      if (idx >= 0) {
        const next = [...prev]
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 }
        return next
      }
      return [...prev, { ...payload, qty: 1 }]
    })
  }, [])

  const adjustCustomQty = (signatureKey: string, delta: number) => {
    setOrderPlaced(false)
    setCustomCart((prev) =>
      prev
        .map((item) =>
          item.signatureKey === signatureKey ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    )
  }

  const totalItems =
    Object.values(cart).reduce((sum, qty) => sum + qty, 0) +
    customCart.reduce((sum, item) => sum + item.qty, 0)
  const totalItemsRef = React.useRef(totalItems)
  totalItemsRef.current = totalItems

  const subtotal =
    Object.entries(cart).reduce((sum, [idx, qty]) => {
      const price = slides[Number(idx)]?.price ?? 18
      return sum + price * qty
    }, 0) + customCart.reduce((sum, item) => sum + item.price * item.qty, 0)

  const openOrder = React.useCallback(() => {
    setOrderPlaced(false)
    setMobileMenuOpen(false)
    if (totalItemsRef.current === 0) {
      setCart({ [last.current]: 1 })
    }
    setActiveSheet("order")
  }, [])

  if (!n) return null
  const slide = slides[active]
  const navItems: { id: Exclude<SheetKind, null | "order">; label: string }[] = [
    { id: "menu", label: "Menu" },
    { id: "story", label: "Our Story" },
    { id: "experience", label: "Experience" },
    { id: "locations", label: "Locations" },
  ]

  return (
    <>
    <div
      ref={track}
      className={"rfs-track" + (className ? " " + className : "")}
      style={{ height: "calc(" + height + " * " + totalHeightFactor + ")" }}
    >
      <style>{CSS}</style>
      <section
        ref={root}
        className="rfs-root"
        style={{ height, backgroundColor: slides[0].color }}
        aria-roledescription="carousel"
        aria-label={brand + " Neapolitan Pizzas"}
        tabIndex={0}
        onKeyDown={onKey}
      >
        {/* Static GPU-composited per-slide backdrop + radial glow layers (crossfaded via opacity, zero repaint) */}
        <div ref={glowRef} className="rfs-glow">
          {slides.map((s, i) => (
            <div
              key={"bg" + i}
              ref={(el) => { bgLayers.current[i] = el }}
              className="rfs-bg-layer"
              style={{
                backgroundColor: s.color,
                backgroundImage: `radial-gradient(72% 66% at 50% 56%, ${s.glow ?? s.color} 0%, rgba(0,0,0,0) 74%)`,
                opacity: i ? 0 : 1,
                visibility: i ? "hidden" : "visible",
              }}
            />
          ))}
        </div>
        <div ref={vignetteRef} className="rfs-vignette" />

        {/* Single-row 3-zone Top Bar Contract */}
        <header ref={headerRef} className="relative z-20 flex items-center justify-between gap-8 px-5 sm:px-8 lg:px-14 h-16 sm:h-[72px] will-change-[opacity,transform]">
          <button
            type="button"
            onClick={() => go(0)}
            className="font-display text-2xl sm:text-[26px] font-black tracking-[0.06em] uppercase text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-4"
          >
            {brand}
          </button>

          <nav className="hidden md:flex items-center gap-7 lg:gap-9" aria-label="Primary navigation">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSheet(item.id)}
                className="font-display text-[15px] font-bold tracking-[0.14em] uppercase text-white/90 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b border-transparent hover:border-white/80 pb-0.5 focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-4"
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={openOrder}
              className="px-4 sm:px-5 py-2 rounded-full bg-white text-[#1d0e0b] hover:bg-[#f7f1e8] font-display text-sm sm:text-[15px] font-extrabold tracking-[0.1em] uppercase whitespace-nowrap shrink-0 cursor-pointer shadow-[0_6px_20px_rgba(0,0,0,0.22)] transition-transform duration-150 hover:scale-[1.03] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
            >
              {totalItems > 0 ? `Order Now (${totalItems})` : "Order Now"}
            </button>
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden w-10 h-10 rounded-full grid place-items-center text-white bg-white/12 hover:bg-white/22 transition-colors shrink-0 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Full visual stage */}
        <div className="rfs-stage">
          {/* Giant condensed background flavor headline */}
          <div className="rfs-hero-band">
            <div className="rfs-kicker-stack">
              {slides.map((s, i) => (
                <p
                  key={"k" + i}
                  ref={(el) => { kickers.current[i] = el }}
                  className="rfs-kicker"
                  style={{ opacity: i ? 0 : 1 }}
                >
                  {s.kicker ?? "The Italian original."}
                </p>
              ))}
            </div>
            <div className="rfs-word-stack">
              {slides.map((s, i) => (
                <h1
                  key={"w" + i}
                  ref={(el) => { words.current[i] = el }}
                  className="rfs-word"
                  aria-hidden={i !== active}
                  style={{ opacity: i ? 0 : 1 }}
                >
                  {s.name}
                </h1>
              ))}
            </div>
          </div>

          {/* Real photorealistic floating garnish cutouts with layered scroll parallax */}
          <div className="rfs-garnish-layer">
            {slides.map((s, i) => (
              <div
                key={"g" + i}
                ref={(el) => { garnishes.current[i] = el }}
                className="rfs-garnish"
                style={{ opacity: i ? 0 : 1 }}
              >
                <FloatingGarnish
                  variant={s.garnish}
                  registerPiece={garnishRegistrars[i]}
                />
              </div>
            ))}
          </div>

          {/* Center rotating Neapolitan pizza wheel */}
          <div ref={wheelEl} className="rfs-wheel">
            <div ref={cake} className="rfs-cake">
              {slides.map((s, i) => (
                <img
                  key={"c" + i}
                  ref={(el) => { photos.current[i] = el }}
                  src={s.image}
                  alt={i === active ? s.alt ?? s.title : ""}
                  width={900}
                  height={900}
                  decoding="async"
                  draggable={false}
                  referrerPolicy="no-referrer"
                  style={{
                    opacity: i ? 0 : 1,
                    visibility: i ? "hidden" : "visible",
                    transform: "translate3d(0,0,0) scale(" + (s.cropScale ?? 1.14) + ")",
                  }}
                />
              ))}
            </div>
          </div>

          {/* Left rail: editorial counter, bold pizza title, description, Previous button */}
          <div ref={leftRail} className="rfs-left will-change-[opacity,transform]">
            <div className="rfs-counter" aria-hidden="true">
              <span className="rfs-counter-now">{pad2(active + 1)}</span>
              <span className="rfs-counter-total">/ {pad2(n)}</span>
            </div>

            <div className="rfs-copy-stack">
              {slides.map((s, i) => (
                <div
                  key={"t" + i}
                  ref={(el) => { copies.current[i] = el }}
                  className="rfs-copy-item"
                  aria-hidden={i !== active}
                  style={{ opacity: i ? 0 : 1 }}
                >
                  <h2 className="rfs-item-title">{s.title}</h2>
                  {s.description && <p className="rfs-item-desc">{s.description}</p>}
                </div>
              ))}
            </div>

            <button
              type="button"
              className="rfs-nav"
              data-dir="prev"
              aria-label="Previous pizza"
              disabled={active === 0}
              onClick={() => go(targetIndexRef.current - 1)}
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          </div>

          {/* Right rail: clickable mini pizza thumbnails, On Top toppings list, Next button */}
          <div ref={rightRail} className="rfs-right will-change-[opacity,transform]">
            <div className="rfs-thumbs" role="tablist" aria-label="Select a pizza">
              {slides.map((s, i) => (
                <button
                  key={"th" + i}
                  type="button"
                  role="tab"
                  aria-selected={i === active}
                  aria-label={"Show " + s.title}
                  data-active={i === active}
                  className="rfs-thumb"
                  onClick={() => go(i)}
                >
                  <img
                    src={s.image}
                    alt=""
                    draggable={false}
                    referrerPolicy="no-referrer"
                    style={{ transform: "scale(" + (s.cropScale ?? 1.14) + ")" }}
                  />
                </button>
              ))}
            </div>

            <div className="rfs-toppings-box">
              <p className="rfs-toppings-heading">On Top</p>
              <div className="rfs-toppings-stack">
                {slides.map((s, i) => (
                  <ul
                    key={"tp" + i}
                    ref={(el) => { toppings.current[i] = el }}
                    className="rfs-toppings-list"
                    aria-hidden={i !== active}
                    style={{ opacity: i ? 0 : 1 }}
                  >
                    {(s.toppings ?? []).map((topping) => (
                      <li key={topping} className="rfs-topping-row">
                        <span>{topping}</span>
                        <span className="rfs-topping-mark" aria-hidden="true" />
                      </li>
                    ))}
                  </ul>
                ))}
              </div>
            </div>

            <button
              type="button"
              className="rfs-nav"
              data-dir="next"
              aria-label="Next pizza"
              disabled={active === n - 1}
              onClick={() => go(targetIndexRef.current + 1)}
            >
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>

          <span className="rfs-sr" aria-live="polite">
            {active + 1 + " of " + n + ": " + slide.title}
          </span>
        </div>
      </section>
    </div>

    <BelowFoldActs
      slides={slides}
      brand={brand}
      cart={cart}
      totalItems={totalItems}
      onAddAngled={handleAddAngled}
      onAddCustomPizza={addCustomPizza}
      onOpenOrder={openOrder}
      onBackToTop={backToTop}
    />

        {/* Mobile navigation sheet (viewport-fixed outside sticky container) */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 z-50 md:hidden bg-black/55 backdrop-blur-sm nf-backdrop-enter flex justify-end"
            onClick={() => setMobileMenuOpen(false)}
          >
            <div
              className="w-72 max-w-[85vw] h-full bg-[#17110e] text-white p-6 flex flex-col justify-between nf-sheet-enter border-l border-white/10"
              onClick={(e) => e.stopPropagation()}
            >
              <div>
                <div className="flex items-center justify-between pb-6 border-b border-white/10">
                  <span className="font-display text-2xl font-black tracking-[0.06em] uppercase">{brand}</span>
                  <button
                    type="button"
                    aria-label="Close navigation"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-10 h-10 rounded-full grid place-items-center bg-white/10 hover:bg-white/20 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="mt-6 flex flex-col gap-1">
                  {navItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false)
                        setActiveSheet(item.id)
                      }}
                      className="text-left py-3 px-2 font-display text-2xl font-bold uppercase tracking-[0.06em] text-white/90 hover:text-white border-b border-white/10 cursor-pointer"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={openOrder}
                className="w-full py-3 rounded-full bg-white text-[#17110e] font-display text-lg font-extrabold uppercase tracking-[0.1em] cursor-pointer"
              >
                {totalItems > 0 ? `Order Now (${totalItems})` : "Order Now"}
              </button>
            </div>
          </div>
        )}

        {/* Slide-over drawer for Menu, Story, Experience, Locations & Order Now */}
        {activeSheet && (
          <div
            className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm nf-backdrop-enter flex justify-end"
            onClick={() => setActiveSheet(null)}
            role="dialog"
            aria-modal="true"
            aria-label={activeSheet === "order" ? "Your Order" : activeSheet}
          >
            <aside
              className="w-full max-w-[440px] h-full bg-[#15100d] text-[#f7f1e8] p-6 sm:p-8 flex flex-col nf-sheet-enter border-l border-white/10 overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-5 border-b border-white/12">
                <h3 className="font-display text-3xl font-black uppercase tracking-[0.04em]">
                  {activeSheet === "menu" && "Wood-Fired Menu"}
                  {activeSheet === "story" && "Our Story"}
                  {activeSheet === "experience" && "The Experience"}
                  {activeSheet === "locations" && "Locations"}
                  {activeSheet === "order" && "Your Order"}
                </h3>
                <button
                  type="button"
                  aria-label="Close panel"
                  onClick={() => setActiveSheet(null)}
                  className="w-10 h-10 rounded-full grid place-items-center bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* MENU */}
              {activeSheet === "menu" && (
                <div className="mt-4 flex flex-col divide-y divide-white/10">
                  {slides.map((s, i) => (
                    <div key={s.name} className="py-4 flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => {
                          go(i)
                          setActiveSheet(null)
                        }}
                        className="w-16 h-16 rounded-full overflow-hidden shrink-0 cursor-pointer transition-transform hover:scale-105"
                        style={{ boxShadow: i === active ? "0 0 0 2px #fff" : "none" }}
                        aria-label={"View " + s.title}
                      >
                        <img
                          src={s.image}
                          alt={s.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                          style={{ transform: "scale(" + (s.cropScale ?? 1.14) + ")" }}
                        />
                      </button>
                      <div className="flex-1 min-w-0">
                        <button
                          type="button"
                          onClick={() => {
                            go(i)
                            setActiveSheet(null)
                          }}
                          className="text-left block cursor-pointer"
                        >
                          <p className="font-display text-xl font-bold uppercase tracking-[0.03em] leading-tight text-white hover:underline">
                            {s.title}
                          </p>
                          <p className="text-xs text-white/65 truncate mt-0.5">
                            {(s.toppings ?? []).join(" · ")}
                          </p>
                        </button>
                        <p className="text-sm font-semibold text-white/90 mt-1 tabular-nums">
                          ${(s.price ?? 18).toFixed(2)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => adjustQty(i, 1)}
                        className="px-3.5 py-2 rounded-full bg-white/12 hover:bg-white text-white hover:text-[#15100d] font-display text-sm font-bold uppercase tracking-[0.08em] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Add
                      </button>
                    </div>
                  ))}
                  <div className="pt-5 mt-2">
                    <button
                      type="button"
                      onClick={openOrder}
                      className="w-full py-3 rounded-full bg-white text-[#15100d] font-display text-lg font-extrabold uppercase tracking-[0.1em] hover:bg-[#f7f1e8] transition-colors cursor-pointer"
                    >
                      {totalItems > 0 ? `Review Order · $${subtotal.toFixed(2)}` : "Go to Order"}
                    </button>
                  </div>
                </div>
              )}

              {/* OUR STORY */}
              {activeSheet === "story" && (
                <div className="mt-6 space-y-5 text-[15px] leading-relaxed text-white/85">
                  <p>
                    Every pie at <strong className="text-white">{brand}</strong> begins seventy-two hours before it touches stone. We slow-ferment finely milled Caputo Tipo 00 flour with sea salt and spring water until the dough develops airy, blistered structure.
                  </p>
                  <p>
                    Tomatoes are hand-crushed San Marzano DOP grown in volcanic soil near Mount Vesuvius, topped with torn fior di latte delivered fresh each morning and cold-pressed Sicilian olive oil.
                  </p>
                  <div className="pt-4 border-t border-white/12 grid grid-cols-3 gap-4 text-center">
                    <div>
                      <p className="font-display text-3xl font-black text-white tabular-nums">72h</p>
                      <p className="text-xs text-white/60 mt-0.5">Fermentation</p>
                    </div>
                    <div>
                      <p className="font-display text-3xl font-black text-white tabular-nums">485°C</p>
                      <p className="text-xs text-white/60 mt-0.5">Oak Oven</p>
                    </div>
                    <div>
                      <p className="font-display text-3xl font-black text-white tabular-nums">90s</p>
                      <p className="text-xs text-white/60 mt-0.5">Bake Time</p>
                    </div>
                  </div>
                </div>
              )}

              {/* EXPERIENCE */}
              {activeSheet === "experience" && (
                <div className="mt-6 space-y-5 text-[15px] leading-relaxed text-white/85">
                  <div className="flex items-start gap-3">
                    <Flame className="w-5 h-5 text-[#f0542c] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-display text-xl font-bold uppercase tracking-[0.04em] text-white">Open Hearth Counter</p>
                      <p className="text-sm text-white/75 mt-1">Sit ringside as pizzaioli hand-stretch dough and launch every pie straight into our hand-laid brick dome.</p>
                    </div>
                  </div>
                  <div className="pt-4 border-t border-white/10 space-y-2">
                    <p className="font-display text-xl font-bold uppercase tracking-[0.04em] text-white">Pairings & Aperitivo</p>
                    <p className="text-sm text-white/75">Natural Campanian reds, crisp Amalfi spritzes, and small plates built for sharing before the first pie lands.</p>
                  </div>
                  <div className="pt-4 border-t border-white/10 space-y-2">
                    <p className="font-display text-xl font-bold uppercase tracking-[0.04em] text-white">Take-Home Finish</p>
                    <p className="text-sm text-white/75">Every box is vented to protect the leopard-spotted crust on the ride home, paired with chili honey or basil oil.</p>
                  </div>
                </div>
              )}

              {/* LOCATIONS */}
              {activeSheet === "locations" && (
                <div className="mt-6 space-y-6">
                  <div className="pb-5 border-b border-white/12 flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-white/70 shrink-0 mt-1" />
                    <div>
                      <p className="font-display text-2xl font-bold uppercase tracking-[0.04em] text-white">Naples — Chiaia</p>
                      <p className="text-sm text-white/75 mt-1">Via Calabritto 18, 80121 Napoli NA</p>
                      <p className="text-xs text-white/60 mt-2 tabular-nums">Daily · 12:00 PM – 11:30 PM</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-white/70 shrink-0 mt-1" />
                    <div>
                      <p className="font-display text-2xl font-bold uppercase tracking-[0.04em] text-white">Milan — Brera</p>
                      <p className="text-sm text-white/75 mt-1">Via Solferino 24, 20121 Milano MI</p>
                      <p className="text-xs text-white/60 mt-2 tabular-nums">Tue–Sun · 5:00 PM – 12:00 AM</p>
                    </div>
                  </div>
                </div>
              )}

              {/* ORDER NOW */}
              {activeSheet === "order" && (
                <div className="mt-5 flex-1 flex flex-col">
                  {orderPlaced ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-center py-10">
                      <div className="w-14 h-14 rounded-full bg-white text-[#15100d] grid place-items-center mb-4">
                        <Check className="w-7 h-7" />
                      </div>
                      <h4 className="font-display text-3xl font-black uppercase tracking-[0.03em] text-white">
                        Order Sent to the Oven
                      </h4>
                      <p className="text-sm text-white/75 mt-2 max-w-[30ch]">
                        Your {totalItems} wood-fired {totalItems === 1 ? "pizza is" : "pizzas are"} queued for preparation. Estimated pickup in 18 minutes.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setCart({})
                          setCustomCart([])
                          setOrderPlaced(false)
                          setActiveSheet(null)
                        }}
                        className="mt-6 px-6 py-2.5 rounded-full bg-white/12 hover:bg-white/22 text-white font-display text-base font-bold uppercase tracking-[0.1em] cursor-pointer"
                      >
                        Done
                      </button>
                    </div>
                  ) : (
                    <>
                      {totalItems === 0 ? (
                        <div className="py-10 text-center space-y-4">
                          <p className="text-white/75 text-sm">Your order bag is empty.</p>
                          <button
                            type="button"
                            onClick={() => adjustQty(active, 1)}
                            className="px-5 py-2.5 rounded-full bg-white text-[#15100d] font-display text-base font-extrabold uppercase tracking-[0.1em] cursor-pointer"
                          >
                            Add {slide.title}
                          </button>
                        </div>
                      ) : (
                        <div className="flex-1 divide-y divide-white/10">
                          {Object.entries(cart).map(([idxStr, qty]) => {
                            const idx = Number(idxStr)
                            const item = slides[idx]
                            if (!item) return null
                            return (
                              <div key={idx} className="py-4 flex items-center gap-3.5">
                                <div className="w-14 h-14 rounded-full overflow-hidden shrink-0">
                                  <img
                                    src={item.image}
                                    alt={item.title}
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-cover"
                                    style={{ transform: "scale(" + (item.cropScale ?? 1.14) + ")" }}
                                  />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="font-display text-lg font-bold uppercase tracking-[0.03em] text-white truncate">
                                    {item.title}
                                  </p>
                                  <p className="text-xs text-white/65 tabular-nums">
                                    ${((item.price ?? 18) * qty).toFixed(2)}
                                  </p>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                  <button
                                    type="button"
                                    aria-label={"Remove one " + item.title}
                                    onClick={() => adjustQty(idx, -1)}
                                    className="w-8 h-8 rounded-full grid place-items-center bg-white/12 hover:bg-white/25 cursor-pointer"
                                  >
                                    <Minus className="w-3.5 h-3.5" />
                                  </button>
                                  <span className="w-5 text-center text-sm font-semibold tabular-nums">{qty}</span>
                                  <button
                                    type="button"
                                    aria-label={"Add one " + item.title}
                                    onClick={() => adjustQty(idx, 1)}
                                    className="w-8 h-8 rounded-full grid place-items-center bg-white/12 hover:bg-white/25 cursor-pointer"
                                  >
                                    <Plus className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            )
                          })}
                          {customCart.map((custom) => (
                            <div key={custom.signatureKey} className="py-4 flex items-center gap-3.5">
                              <div className="w-14 h-14 rounded-full overflow-hidden shrink-0 bg-[#2a1f1a]">
                                <img
                                  src="/src/assets/images/builder_pizza_base_1798133884124.jpg"
                                  alt={custom.name}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover scale-[1.32]"
                                />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-display text-lg font-bold uppercase tracking-[0.03em] text-white truncate">
                                  {custom.name}
                                </p>
                                <p className="text-[11.5px] text-white/58 truncate">
                                  {custom.toppings.length > 0 ? custom.toppings.join(" · ") : `${custom.bakeLabel} · Plain Cheese`}
                                </p>
                                <p className="text-xs text-white/75 tabular-nums mt-0.5">
                                  ${(custom.price * custom.qty).toFixed(2)}
                                </p>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  aria-label={"Remove one " + custom.name}
                                  onClick={() => adjustCustomQty(custom.signatureKey, -1)}
                                  className="w-8 h-8 rounded-full grid place-items-center bg-white/12 hover:bg-white/25 cursor-pointer"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="w-5 text-center text-sm font-semibold tabular-nums">{custom.qty}</span>
                                <button
                                  type="button"
                                  aria-label={"Add one " + custom.name}
                                  onClick={() => adjustCustomQty(custom.signatureKey, 1)}
                                  className="w-8 h-8 rounded-full grid place-items-center bg-white/12 hover:bg-white/25 cursor-pointer"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {totalItems > 0 && (
                        <div className="pt-5 border-t border-white/12 space-y-4">
                          <div className="flex items-baseline justify-between">
                            <span className="text-sm text-white/70">Total</span>
                            <span className="font-display text-3xl font-black text-white tabular-nums">
                              ${subtotal.toFixed(2)}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setOrderPlaced(true)}
                            className="w-full py-3.5 rounded-full bg-white text-[#15100d] hover:bg-[#f7f1e8] font-display text-lg font-extrabold uppercase tracking-[0.1em] transition-colors cursor-pointer"
                          >
                            Confirm Pickup Order
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </aside>
          </div>
        )}
    </>
  )
}
