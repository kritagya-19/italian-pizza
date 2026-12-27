"use client"

import * as React from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

gsap.registerPlugin(ScrollTrigger)

export type CheesePullSectionProps = {
  pizzaImage?: string
  pizzaAlt?: string
}

type CheeseStrandDef = {
  id: string
  anchorX: number
  anchorY: number
  baseOffsetX: number
  baseOffsetY: number
  halfWidth: number
  sway: number
  snapStart: number
  snapEnd: number
  layer: "back" | "mid" | "front"
  /** Optional slight cross-pull shift between slice anchor and base anchor for braided organic cheese */
  sliceSkewX?: number
}

// Single source of truth for the 42° top wedge cut (center straight up at -90°)
const CUT_LEFT_DEG = -111
const CUT_RIGHT_DEG = -69
const RAD_OUT = 60

const L_X = 50 + RAD_OUT * Math.cos((CUT_LEFT_DEG * Math.PI) / 180)
const L_Y = 50 + RAD_OUT * Math.sin((CUT_LEFT_DEG * Math.PI) / 180)
const R_X = 50 + RAD_OUT * Math.cos((CUT_RIGHT_DEG * Math.PI) / 180)
const R_Y = 50 + RAD_OUT * Math.sin((CUT_RIGHT_DEG * Math.PI) / 180)

const BASE_CLIP = `polygon(50% 50%, ${L_X.toFixed(2)}% ${L_Y.toFixed(2)}%, -10% ${L_Y.toFixed(2)}%, -10% 110%, 110% 110%, 110% ${R_Y.toFixed(2)}%, ${R_X.toFixed(2)}% ${R_Y.toFixed(2)}%)`
const SLICE_CLIP = `polygon(50% 50%, ${L_X.toFixed(2)}% ${L_Y.toFixed(2)}%, ${R_X.toFixed(2)}% ${R_Y.toFixed(2)}%)`

const TAN_HALF = Math.tan((21 * Math.PI) / 180)
function cutXLeft(y: number): number {
  return 50 - (50 - y) * TAN_HALF
}
function cutXRight(y: number): number {
  return 50 + (50 - y) * TAN_HALF
}

// TRIPLE-QUANTITY CHEESE PULL: 24 overlapping layered mozzarella ribbons (6 back sheets + 9 mid braids + 9 front silk strands)
const CHEESE_STRANDS: CheeseStrandDef[] = [
  // === BACK LAYER: 6 wide dense golden molten ribbons filling the gap with rich body ===
  { id: "b-center", anchorX: 50, anchorY: 47.0, baseOffsetX: 0, baseOffsetY: 3.6, halfWidth: 6.8, sway: 0.6, snapStart: 0.91, snapEnd: 0.99, layer: "back" },
  { id: "b-left-1", anchorX: cutXLeft(40.5), anchorY: 40.5, baseOffsetX: -0.9, baseOffsetY: 3.0, halfWidth: 4.9, sway: 1.8, snapStart: 0.87, snapEnd: 0.96, layer: "back", sliceSkewX: 0.8 },
  { id: "b-right-1", anchorX: cutXRight(40.5), anchorY: 40.5, baseOffsetX: 0.9, baseOffsetY: 3.0, halfWidth: 4.8, sway: -1.7, snapStart: 0.88, snapEnd: 0.97, layer: "back", sliceSkewX: -0.8 },
  { id: "b-left-2", anchorX: cutXLeft(30.5), anchorY: 30.5, baseOffsetX: -1.1, baseOffsetY: 2.3, halfWidth: 4.2, sway: 2.8, snapStart: 0.80, snapEnd: 0.91, layer: "back", sliceSkewX: 1.4 },
  { id: "b-right-2", anchorX: cutXRight(30.5), anchorY: 30.5, baseOffsetX: 1.1, baseOffsetY: 2.3, halfWidth: 4.1, sway: -2.6, snapStart: 0.81, snapEnd: 0.92, layer: "back", sliceSkewX: -1.3 },
  { id: "b-left-3", anchorX: cutXLeft(21.5), anchorY: 21.5, baseOffsetX: -0.8, baseOffsetY: 1.7, halfWidth: 3.6, sway: 3.4, snapStart: 0.72, snapEnd: 0.84, layer: "back" },

  // === MID LAYER: 9 creamy butter-ivory braided ribbons crossing organically across the V cavity ===
  { id: "m-center", anchorX: 50, anchorY: 48.2, baseOffsetX: 0, baseOffsetY: 3.2, halfWidth: 4.2, sway: -0.8, snapStart: 0.92, snapEnd: 0.99, layer: "mid" },
  { id: "m-l1", anchorX: cutXLeft(44.2), anchorY: 44.2, baseOffsetX: -0.5, baseOffsetY: 2.9, halfWidth: 3.2, sway: 1.5, snapStart: 0.85, snapEnd: 0.95, layer: "mid", sliceSkewX: 1.6 },
  { id: "m-r1", anchorX: cutXRight(44.2), anchorY: 44.2, baseOffsetX: 0.5, baseOffsetY: 2.9, halfWidth: 3.1, sway: -1.4, snapStart: 0.86, snapEnd: 0.96, layer: "mid", sliceSkewX: -1.5 },
  { id: "m-l2", anchorX: cutXLeft(36.8), anchorY: 36.8, baseOffsetX: -0.8, baseOffsetY: 2.3, halfWidth: 2.6, sway: 2.5, snapStart: 0.79, snapEnd: 0.90, layer: "mid", sliceSkewX: -0.6 },
  { id: "m-r2", anchorX: cutXRight(36.8), anchorY: 36.8, baseOffsetX: 0.8, baseOffsetY: 2.3, halfWidth: 2.5, sway: -2.4, snapStart: 0.80, snapEnd: 0.91, layer: "mid", sliceSkewX: 0.6 },
  { id: "m-l3", anchorX: cutXLeft(28.5), anchorY: 28.5, baseOffsetX: -0.9, baseOffsetY: 1.8, halfWidth: 2.2, sway: 3.2, snapStart: 0.74, snapEnd: 0.85, layer: "mid", sliceSkewX: 1.2 },
  { id: "m-r3", anchorX: cutXRight(28.5), anchorY: 28.5, baseOffsetX: 0.9, baseOffsetY: 1.8, halfWidth: 2.1, sway: -3.0, snapStart: 0.75, snapEnd: 0.86, layer: "mid", sliceSkewX: -1.2 },
  { id: "m-l4", anchorX: cutXLeft(20.0), anchorY: 20.0, baseOffsetX: -0.7, baseOffsetY: 1.3, halfWidth: 1.9, sway: 3.8, snapStart: 0.68, snapEnd: 0.80, layer: "mid" },
  { id: "m-r4", anchorX: cutXRight(20.0), anchorY: 20.0, baseOffsetX: 0.7, baseOffsetY: 1.3, halfWidth: 1.85, sway: -3.7, snapStart: 0.70, snapEnd: 0.81, layer: "mid" },

  // === FRONT LAYER: 9 crisp glistening silk hair-strands giving hyper-real stretchy shine ===
  { id: "f-center", anchorX: 50, anchorY: 46.5, baseOffsetX: 0.8, baseOffsetY: 3.0, halfWidth: 1.45, sway: 1.2, snapStart: 0.93, snapEnd: 0.99, layer: "front", sliceSkewX: -1.1 },
  { id: "f-l1", anchorX: cutXLeft(42.0), anchorY: 42.0, baseOffsetX: -0.4, baseOffsetY: 2.5, halfWidth: 1.25, sway: -1.1, snapStart: 0.84, snapEnd: 0.93, layer: "front", sliceSkewX: 2.0 },
  { id: "f-r1", anchorX: cutXRight(42.0), anchorY: 42.0, baseOffsetX: 0.4, baseOffsetY: 2.5, halfWidth: 1.2, sway: 1.1, snapStart: 0.85, snapEnd: 0.94, layer: "front", sliceSkewX: -2.0 },
  { id: "f-l2", anchorX: cutXLeft(33.2), anchorY: 33.2, baseOffsetX: -0.6, baseOffsetY: 2.0, halfWidth: 1.1, sway: 2.2, snapStart: 0.76, snapEnd: 0.86, layer: "front", sliceSkewX: 0.9 },
  { id: "f-r2", anchorX: cutXRight(33.2), anchorY: 33.2, baseOffsetX: 0.6, baseOffsetY: 2.0, halfWidth: 1.05, sway: -2.1, snapStart: 0.77, snapEnd: 0.87, layer: "front", sliceSkewX: -0.9 },
  { id: "f-l3", anchorX: cutXLeft(24.5), anchorY: 24.5, baseOffsetX: -0.7, baseOffsetY: 1.5, halfWidth: 0.95, sway: 3.1, snapStart: 0.67, snapEnd: 0.78, layer: "front" },
  { id: "f-r3", anchorX: cutXRight(24.5), anchorY: 24.5, baseOffsetX: 0.7, baseOffsetY: 1.5, halfWidth: 0.92, sway: -3.0, snapStart: 0.69, snapEnd: 0.80, layer: "front" },
  { id: "f-l4", anchorX: cutXLeft(15.2), anchorY: 15.2, baseOffsetX: -0.6, baseOffsetY: 1.1, halfWidth: 0.85, sway: 4.1, snapStart: 0.59, snapEnd: 0.71, layer: "front" },
  { id: "f-r4", anchorX: cutXRight(15.2), anchorY: 15.2, baseOffsetX: 0.6, baseOffsetY: 1.1, halfWidth: 0.82, sway: -4.0, snapStart: 0.61, snapEnd: 0.73, layer: "front" },
]

// 6 glossy melted cheese droplets left lingering after final snap
const DROPLETS: { anchorX: number; anchorY: number; r: number; target: "slice" | "base"; offsetY: number }[] = [
  { anchorX: 50, anchorY: 48.2, r: 2.1, target: "slice", offsetY: 1.5 },
  { anchorX: cutXLeft(40), anchorY: 40, r: 1.35, target: "slice", offsetY: 1.1 },
  { anchorX: cutXRight(40), anchorY: 40, r: 1.25, target: "slice", offsetY: 1.0 },
  { anchorX: 50, anchorY: 49.4, r: 1.9, target: "base", offsetY: -0.8 },
  { anchorX: cutXLeft(42), anchorY: 42, r: 1.2, target: "base", offsetY: -0.6 },
  { anchorX: cutXRight(42), anchorY: 42, r: 1.15, target: "base", offsetY: -0.5 },
]

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const k = clamp01((x - edge0) / Math.max(0.0001, edge1 - edge0))
  return k * k * (3 - 2 * k)
}

function transformAnchor(
  ax: number,
  ay: number,
  dx: number,
  dy: number,
  rotRad: number,
  scale: number
): [number, number] {
  const px = (ax - 50) * scale
  const py = (ay - 50) * scale
  const cos = Math.cos(rotRad)
  const sin = Math.sin(rotRad)
  return [50 + px * cos - py * sin + dx, 50 + px * sin + py * cos + dy]
}

function buildRibbon(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  rootW: number,
  waistW: number,
  tipW: number,
  sway: number
): { body: string; gloss: string; fiber: string } {
  const vx = x1 - x0
  const vy = y1 - y0
  const len = Math.max(0.001, Math.hypot(vx, vy))
  const nx = -vy / len
  const ny = vx / len

  const mx = (x0 + x1) * 0.5 + nx * sway
  const my = (y0 + y1) * 0.5 + ny * sway

  const q1x = x0 + vx * 0.28 + nx * sway * 0.62
  const q1y = y0 + vy * 0.28 + ny * sway * 0.62
  const q2x = x0 + vx * 0.72 + nx * sway * 0.62
  const q2y = y0 + vy * 0.72 + ny * sway * 0.62

  const bxL = x0 - nx * rootW
  const byL = y0 - ny * rootW
  const bxR = x0 + nx * rootW
  const byR = y0 + ny * rootW

  const txL = x1 - nx * tipW
  const tyL = y1 - ny * tipW
  const txR = x1 + nx * tipW
  const tyR = y1 + ny * tipW

  const wxL = mx - nx * waistW
  const wyL = my - ny * waistW
  const wxR = mx + nx * waistW
  const wyR = my + ny * waistW

  const body =
    `M ${bxL.toFixed(2)} ${byL.toFixed(2)} ` +
    `C ${(q1x - nx * waistW * 1.18).toFixed(2)} ${(q1y - ny * waistW * 1.18).toFixed(2)} ` +
    `${(wxL - nx * waistW * 0.08).toFixed(2)} ${(wyL - ny * waistW * 0.08).toFixed(2)} ` +
    `${wxL.toFixed(2)} ${wyL.toFixed(2)} ` +
    `C ${(wxL - nx * waistW * 0.08).toFixed(2)} ${(wyL - ny * waistW * 0.08).toFixed(2)} ` +
    `${(q2x - nx * waistW * 1.18).toFixed(2)} ${(q2y - ny * waistW * 1.18).toFixed(2)} ` +
    `${txL.toFixed(2)} ${tyL.toFixed(2)} ` +
    `L ${txR.toFixed(2)} ${tyR.toFixed(2)} ` +
    `C ${(q2x + nx * waistW * 1.18).toFixed(2)} ${(q2y + ny * waistW * 1.18).toFixed(2)} ` +
    `${(wxR + nx * waistW * 0.08).toFixed(2)} ${(wyR + ny * waistW * 0.08).toFixed(2)} ` +
    `${wxR.toFixed(2)} ${wyR.toFixed(2)} ` +
    `C ${(wxR + nx * waistW * 0.08).toFixed(2)} ${(wyR + ny * waistW * 0.08).toFixed(2)} ` +
    `${(q1x + nx * waistW * 1.18).toFixed(2)} ${(q1y + ny * waistW * 1.18).toFixed(2)} ` +
    `${bxR.toFixed(2)} ${byR.toFixed(2)} Z`

  const gOff = -0.26
  const gloss =
    `M ${(x0 + nx * rootW * gOff).toFixed(2)} ${(y0 + ny * rootW * gOff).toFixed(2)} ` +
    `Q ${(mx + nx * waistW * gOff).toFixed(2)} ${(my + ny * waistW * gOff).toFixed(2)} ` +
    `${(x1 + nx * tipW * gOff).toFixed(2)} ${(y1 + ny * tipW * gOff).toFixed(2)}`

  const fOff = 0.28
  const fiber =
    `M ${(x0 + nx * rootW * fOff).toFixed(2)} ${(y0 + ny * rootW * fOff).toFixed(2)} ` +
    `Q ${(mx + nx * waistW * fOff).toFixed(2)} ${(my + ny * waistW * fOff).toFixed(2)} ` +
    `${(x1 + nx * tipW * fOff).toFixed(2)} ${(y1 + ny * tipW * fOff).toFixed(2)}`

  return { body, gloss, fiber }
}

function buildCurtain(
  blX: number, blY: number,
  brX: number, brY: number,
  slX: number, slY: number,
  srX: number, srY: number,
  pinch: number
): string {
  const mlX = (blX + slX) * 0.5 + pinch * 4.4
  const mlY = (blY + slY) * 0.5
  const mrX = (brX + srX) * 0.5 - pinch * 4.4
  const mrY = (brY + srY) * 0.5
  return (
    `M ${blX.toFixed(2)} ${blY.toFixed(2)} ` +
    `Q ${mlX.toFixed(2)} ${mlY.toFixed(2)} ${slX.toFixed(2)} ${slY.toFixed(2)} ` +
    `L ${srX.toFixed(2)} ${srY.toFixed(2)} ` +
    `Q ${mrX.toFixed(2)} ${mrY.toFixed(2)} ${brX.toFixed(2)} ${brY.toFixed(2)} Z`
  )
}

function recoilFactor(t: number): number {
  const x = clamp01(t)
  return Math.max(0.06, Math.exp(-4.6 * x) * (1 - 0.16 * Math.sin(x * Math.PI * 3)))
}

export default function CheesePullSection({
  pizzaImage = "/src/assets/images/pizza_triple_cheese_pull_1798132687972.jpg",
  pizzaAlt = "Extra-cheesy triple mozzarella wood-fired pepperoni pizza with molten cheese pull",
}: CheesePullSectionProps) {
  const trackRef = React.useRef<HTMLDivElement | null>(null)
  const closedBaseRef = React.useRef<HTMLImageElement | null>(null)
  const cavityRef = React.useRef<HTMLDivElement | null>(null)
  const sliceRef = React.useRef<HTMLDivElement | null>(null)
  const sliceShadowRef = React.useRef<HTMLDivElement | null>(null)
  const stretchFillRef = React.useRef<HTMLDivElement | null>(null)
  const stretchLabelRef = React.useRef<HTMLSpanElement | null>(null)
  const stretchPctRef = React.useRef<HTMLSpanElement | null>(null)
  const svgOverlayRef = React.useRef<SVGSVGElement | null>(null)
  const curtainOuterRef = React.useRef<SVGPathElement | null>(null)
  const curtainInnerRef = React.useRef<SVGPathElement | null>(null)
  const baseApronRef = React.useRef<SVGPathElement | null>(null)
  const sliceApronRef = React.useRef<SVGPathElement | null>(null)
  const strandBodyRefs = React.useRef<(SVGPathElement | null)[]>([])
  const strandGlossRefs = React.useRef<(SVGPathElement | null)[]>([])
  const strandFiberRefs = React.useRef<(SVGPathElement | null)[]>([])
  const strandSnapBaseRefs = React.useRef<(SVGPathElement | null)[]>([])
  const strandSnapSliceRefs = React.useRef<(SVGPathElement | null)[]>([])
  const dropletRefs = React.useRef<(SVGCircleElement | null)[]>([])
  const garnishBasilRef = React.useRef<HTMLImageElement | null>(null)
  const garnishSprigRef = React.useRef<HTMLImageElement | null>(null)
  const garnishChiliTopRef = React.useRef<HTMLImageElement | null>(null)
  const garnishChiliSideRef = React.useRef<HTMLImageElement | null>(null)
  const jumpTweenRef = React.useRef<gsap.core.Tween | null>(null)
  const reducedRef = React.useRef(false)
  const lastPhaseRef = React.useRef("")
  const lastPctRef = React.useRef(-1)

  const applyPull = React.useCallback((pRaw: number) => {
    const p = clamp01(pRaw)
    const lift = smoothstep(0.03, 0.94, p)
    const openVis = smoothstep(0.005, 0.05, p)
    const still = reducedRef.current

    const dx = still ? 0 : -2.0 * lift
    const dy = -42.5 * lift
    const rotDeg = still ? 0 : -4.8 * lift
    const rotRad = (rotDeg * Math.PI) / 180
    const sc = 1 + 0.068 * smoothstep(0.03, 0.62, p)

    if (closedBaseRef.current) {
      closedBaseRef.current.style.opacity = p < 0.008 ? "1" : "0"
    }
    if (cavityRef.current) {
      cavityRef.current.style.opacity = openVis.toFixed(3)
    }
    if (sliceRef.current) {
      sliceRef.current.style.transform = `translate3d(${dx.toFixed(2)}%, ${dy.toFixed(2)}%, 0) rotate(${rotDeg.toFixed(2)}deg) scale(${sc.toFixed(4)})`
    }
    if (sliceShadowRef.current) {
      const shY = dy * 0.72 + 2.8 * lift
      sliceShadowRef.current.style.opacity = (openVis * 0.85).toFixed(3)
      sliceShadowRef.current.style.transform = `translate3d(${(dx + 1.4 * lift).toFixed(2)}%, ${shY.toFixed(2)}%, 0) rotate(${rotDeg.toFixed(2)}deg) scale(${(sc * 0.99).toFixed(4)})`
    }
    if (stretchFillRef.current) {
      stretchFillRef.current.style.transform = `scaleX(${p.toFixed(4)})`
    }

    const pct = Math.round(p * 100)
    if (stretchPctRef.current && lastPctRef.current !== pct) {
      lastPctRef.current = pct
      stretchPctRef.current.textContent = `${pct}%`
    }
    const phase =
      p < 0.04 ? "Joined" : p < 0.34 ? "Cracking" : p < 0.78 ? "Triple Stretch" : p < 0.95 ? "Thinning" : "Released"
    if (stretchLabelRef.current && lastPhaseRef.current !== phase) {
      lastPhaseRef.current = phase
      stretchLabelRef.current.textContent = phase
    }

    // Crisp garnish counter-parallax (zero software blur)
    if (!still) {
      if (garnishBasilRef.current) {
        garnishBasilRef.current.style.transform = `translate3d(${(-lift * 14).toFixed(1)}px, ${(lift * 22).toFixed(1)}px, 0) rotate(${(-24 - lift * 14).toFixed(1)}deg)`
      }
      if (garnishSprigRef.current) {
        garnishSprigRef.current.style.transform = `translate3d(${(lift * 14).toFixed(1)}px, ${(lift * 16).toFixed(1)}px, 0) rotate(${(18 + lift * 16).toFixed(1)}deg)`
      }
      if (garnishChiliTopRef.current) {
        garnishChiliTopRef.current.style.transform = `translate3d(${(-lift * 18).toFixed(1)}px, ${(-lift * 26).toFixed(1)}px, 0) rotate(${(28 + lift * 18).toFixed(1)}deg)`
      }
      if (garnishChiliSideRef.current) {
        garnishChiliSideRef.current.style.transform = `translate3d(${(lift * 18).toFixed(1)}px, ${(-lift * 16).toFixed(1)}px, 0) rotate(${(-18 - lift * 20).toFixed(1)}deg)`
      }
    }

    if (svgOverlayRef.current) {
      svgOverlayRef.current.style.visibility = p > 0.008 ? "visible" : "hidden"
    }
    if (p <= 0.008) return

    // 1. Thick melted golden-white mozzarella tear aprons hugging BOTH cut edges
    const apronVis = openVis * (1 - 0.14 * smoothstep(0.86, 1, p))
    if (baseApronRef.current) {
      baseApronRef.current.setAttribute(
        "d",
        `M ${cutXLeft(21).toFixed(2)} 21 ` +
        `Q ${cutXLeft(34) + 1.8} 35 44.5 46.8 ` +
        `Q 50 53.5 55.5 46.8 ` +
        `Q ${cutXRight(34) - 1.8} 35 ${cutXRight(21).toFixed(2)} 21 ` +
        `Q ${cutXRight(34) + 2.2} 39 56.2 51.0 ` +
        `Q 50 57.5 43.8 51.0 ` +
        `Q ${cutXLeft(34) - 2.2} 39 ${cutXLeft(21).toFixed(2)} 21 Z`
      )
      baseApronRef.current.style.opacity = apronVis.toFixed(3)
    }

    const [slAX, slAY] = transformAnchor(cutXLeft(21), 21, dx, dy, rotRad, sc)
    const [srAX, srAY] = transformAnchor(cutXRight(21), 21, dx, dy, rotRad, sc)
    const [stX, stY] = transformAnchor(50, 48.2, dx, dy, rotRad, sc)
    const [mlX, mlY] = transformAnchor(cutXLeft(36) - 1.2, 36, dx, dy, rotRad, sc)
    const [mrX, mrY] = transformAnchor(cutXRight(36) + 1.2, 36, dx, dy, rotRad, sc)
    if (sliceApronRef.current) {
      sliceApronRef.current.setAttribute(
        "d",
        `M ${slAX.toFixed(2)} ${slAY.toFixed(2)} ` +
        `Q ${mlX.toFixed(2)} ${mlY.toFixed(2)} ${(stX - 2.2).toFixed(2)} ${(stY + 2.8).toFixed(2)} ` +
        `Q ${stX.toFixed(2)} ${(stY + 4.8).toFixed(2)} ${(stX + 2.2).toFixed(2)} ${(stY + 2.8).toFixed(2)} ` +
        `Q ${mrX.toFixed(2)} ${mrY.toFixed(2)} ${srAX.toFixed(2)} ${srAY.toFixed(2)} ` +
        `L ${stX.toFixed(2)} ${(stY - 1.2).toFixed(2)} Z`
      )
      sliceApronRef.current.style.opacity = apronVis.toFixed(3)
    }

    // 2. Full-width dense molten cheese curtains stretching seamlessly across the pulled V gap
    const pinch = smoothstep(0.08, 0.78, p)
    const outerWebVis = openVis * (1 - smoothstep(0.68, 0.86, p))
    const innerWebVis = openVis * (1 - smoothstep(0.80, 0.94, p))

    if (curtainOuterRef.current) {
      const [oLX, oLY] = transformAnchor(cutXLeft(24), 24, dx, dy, rotRad, sc)
      const [oRX, oRY] = transformAnchor(cutXRight(24), 24, dx, dy, rotRad, sc)
      curtainOuterRef.current.setAttribute(
        "d",
        buildCurtain(cutXLeft(24) - 0.5, 25.5, cutXRight(24) + 0.5, 25.5, oLX, oLY, oRX, oRY, pinch)
      )
      curtainOuterRef.current.style.opacity = (outerWebVis * 0.78).toFixed(3)
    }
    if (curtainInnerRef.current) {
      const [iLX, iLY] = transformAnchor(cutXLeft(36), 36, dx, dy, rotRad, sc)
      const [iRX, iRY] = transformAnchor(cutXRight(36), 36, dx, dy, rotRad, sc)
      curtainInnerRef.current.setAttribute(
        "d",
        buildCurtain(cutXLeft(36) - 0.6, 38.5, cutXRight(36) + 0.6, 38.5, iLX, iLY, iRX, iRY, pinch * 0.78)
      )
      curtainInnerRef.current.style.opacity = (innerWebVis * 0.88).toFixed(3)
    }

    // 3. Update all 24 overlapping creamy molten mozzarella ribbons
    for (let i = 0; i < CHEESE_STRANDS.length; i++) {
      const s = CHEESE_STRANDS[i]
      const bodyEl = strandBodyRefs.current[i]
      const glossEl = strandGlossRefs.current[i]
      const fiberEl = strandFiberRefs.current[i]
      const snapBaseEl = strandSnapBaseRefs.current[i]
      const snapSliceEl = strandSnapSliceRefs.current[i]

      const bx = s.anchorX + s.baseOffsetX
      const by = s.anchorY + s.baseOffsetY
      const [sx, sy] = transformAnchor(s.anchorX + (s.sliceSkewX ?? 0), s.anchorY, dx, dy, rotRad, sc)

      if (p < s.snapStart) {
        const localStretch = clamp01((p - 0.03) / Math.max(0.05, s.snapStart - 0.03))
        const tension = Math.pow(localStretch, 0.84)
        const rootW = s.halfWidth * (1.38 - 0.30 * tension)
        const tipW = s.halfWidth * (1.26 - 0.28 * tension)
        const minWaist = s.layer === "back" ? 0.30 : s.layer === "mid" ? 0.20 : 0.12
        const waistW = s.halfWidth * Math.max(minWaist, 0.92 - 0.68 * tension)
        const swayNow = s.sway * Math.sin(localStretch * Math.PI) * 0.92

        const { body, gloss, fiber } = buildRibbon(bx, by, sx, sy, rootW, waistW, tipW, swayNow)
        if (bodyEl) {
          bodyEl.setAttribute("d", body)
          bodyEl.style.opacity = openVis.toFixed(3)
        }
        if (glossEl) {
          glossEl.setAttribute("d", gloss)
          glossEl.setAttribute("stroke-width", Math.max(0.32, waistW * 0.42).toFixed(2))
          const gAlpha = s.layer === "front" ? 0.92 : s.layer === "mid" ? 0.72 : 0.42
          glossEl.style.opacity = (openVis * gAlpha).toFixed(3)
        }
        if (fiberEl) {
          fiberEl.setAttribute("d", fiber)
          fiberEl.setAttribute("stroke-width", Math.max(0.24, waistW * 0.28).toFixed(2))
          fiberEl.style.opacity = (openVis * 0.56).toFixed(3)
        }
        if (snapBaseEl) snapBaseEl.style.opacity = "0"
        if (snapSliceEl) snapSliceEl.style.opacity = "0"
      } else {
        if (bodyEl) bodyEl.style.opacity = "0"
        if (glossEl) glossEl.style.opacity = "0"
        if (fiberEl) fiberEl.style.opacity = "0"

        const sn = clamp01((p - s.snapStart) / Math.max(0.01, s.snapEnd - s.snapStart))
        const rec = recoilFactor(sn)
        const stubLen = 0.45 * rec
        const fadeOut = 1 - smoothstep(0.68, 1, sn)

        const bEndX = bx + (sx - bx) * stubLen
        const bEndY = by + (sy - by) * stubLen
        const sEndX = sx + (bx - sx) * stubLen
        const sEndY = sy + (by - sy) * stubLen

        if (snapBaseEl) {
          const { body } = buildRibbon(bx, by, bEndX, bEndY, s.halfWidth * 0.96, s.halfWidth * 0.38, 0.2, s.sway * 0.3 * rec)
          snapBaseEl.setAttribute("d", body)
          snapBaseEl.style.opacity = fadeOut.toFixed(3)
        }
        if (snapSliceEl) {
          const { body } = buildRibbon(sx, sy, sEndX, sEndY, s.halfWidth * 0.88, s.halfWidth * 0.34, 0.2, -s.sway * 0.3 * rec)
          snapSliceEl.setAttribute("d", body)
          snapSliceEl.style.opacity = fadeOut.toFixed(3)
        }
      }
    }

    // 4. Glossy melted cheese droplets clinging along slice tip & pie cavity after final release
    const dropVis = smoothstep(0.84, 0.94, p)
    for (let i = 0; i < DROPLETS.length; i++) {
      const d = DROPLETS[i]
      const el = dropletRefs.current[i]
      if (!el) continue
      if (d.target === "slice") {
        const [tx, ty] = transformAnchor(d.anchorX, d.anchorY, dx, dy, rotRad, sc)
        el.setAttribute("cx", tx.toFixed(2))
        el.setAttribute("cy", (ty + d.offsetY).toFixed(2))
      } else {
        el.setAttribute("cx", d.anchorX.toFixed(2))
        el.setAttribute("cy", (d.anchorY + d.offsetY).toFixed(2))
      }
      el.style.opacity = dropVis.toFixed(3)
    }
  }, [])

  const scrollToPull = React.useCallback((targetProgress: number) => {
    const track = trackRef.current
    if (!track) return
    const rect = track.getBoundingClientRect()
    const trackTop = window.scrollY + rect.top
    const scrollable = Math.max(1, track.offsetHeight - window.innerHeight)
    const targetY = trackTop + scrollable * clamp01(targetProgress)

    if (jumpTweenRef.current) {
      jumpTweenRef.current.kill()
      jumpTweenRef.current = null
    }
    if (reducedRef.current) {
      window.scrollTo({ top: targetY, behavior: "auto" })
      applyPull(targetProgress)
      return
    }
    const proxy = { y: window.scrollY }
    jumpTweenRef.current = gsap.to(proxy, {
      y: targetY,
      duration: 0.72,
      ease: "power3.inOut",
      onUpdate: () => window.scrollTo(0, proxy.y),
      onComplete: () => {
        window.scrollTo(0, targetY)
        jumpTweenRef.current = null
      },
    })
  }, [applyPull])

  React.useEffect(() => {
    const track = trackRef.current
    if (!track) return

    const cancelJump = (e?: Event) => {
      if (e?.target instanceof Element && e.target.closest("[data-pull-btn]")) return
      if (jumpTweenRef.current) {
        jumpTweenRef.current.kill()
        jumpTweenRef.current = null
      }
    }

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    reducedRef.current = mq.matches
    const onMq = (e: MediaQueryListEvent) => {
      reducedRef.current = e.matches
      applyPull(e.matches ? 0.56 : 0)
    }
    mq.addEventListener("change", onMq)

    const ctx = gsap.context(() => {
      if (reducedRef.current) {
        applyPull(0.56)
        return
      }
      const st = ScrollTrigger.create({
        trigger: track,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.22,
        onUpdate: (self) => applyPull(self.progress),
        onRefresh: (self) => applyPull(self.progress),
      })
      applyPull(st.progress)
    }, track)

    window.addEventListener("wheel", cancelJump, { passive: true })
    window.addEventListener("touchstart", cancelJump, { passive: true })

    return () => {
      cancelJump()
      window.removeEventListener("wheel", cancelJump)
      window.removeEventListener("touchstart", cancelJump)
      mq.removeEventListener("change", onMq)
      ctx.revert()
    }
  }, [applyPull])

  return (
    <section
      id="cheese-pull"
      aria-labelledby="cheese-pull-heading"
      className="relative z-10 w-full overflow-x-clip text-[#f7f1e8]"
      style={{ backgroundColor: "#1c1115" }}
    >
      {/* Seamless top bridge from Our Craft (#171110) into deep roasted espresso-plum (#1c1115) */}
      <div
        aria-hidden="true"
        className="w-full h-20 sm:h-28"
        style={{
          background: "linear-gradient(180deg, #171110 0%, #1a1112 52%, #1c1115 100%)",
        }}
      />

      {/* Sticky Pinned Triple Cheese-Pull Track */}
      <div ref={trackRef} className="relative w-full h-[310svh]">
        <div className="sticky top-0 w-full h-[100svh] overflow-hidden flex items-center">
          {/* Warm amber wood-oven halo illuminating behind the pizza */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(50% 60% at 72% 54%, rgba(192, 124, 46, 0.38) 0%, rgba(120, 58, 22, 0.16) 46%, rgba(28, 17, 21, 0) 78%)",
            }}
          />

          {/* Subtle dark vignette grounding the edges for cinema depth */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(110% 95% at 50% 50%, rgba(0,0,0,0) 58%, rgba(8,3,5,0.48) 100%)",
            }}
          />

          <div className="relative z-10 w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 xl:px-20 grid grid-cols-1 lg:grid-cols-[44%_56%] items-center gap-6 lg:gap-4">
            {/* LEFT: Elevated Pistachio-Cream Editorial Column + Live Tension Gauge & Controls */}
            <div className="order-2 lg:order-1 flex flex-col items-start text-left lg:pr-8">
              <div className="flex items-center gap-3 mb-3 sm:mb-4">
                <span aria-hidden="true" className="w-7 h-[1px] bg-[#dce89e]/70" />
                <p className="font-sans text-[12px] sm:text-[13px] font-semibold tracking-[0.18em] uppercase text-white/78">
                  The Experience
                </p>
              </div>

              <h2
                id="cheese-pull-heading"
                className="font-display text-[clamp(3.2rem,6.8vw,6.8rem)] font-black uppercase leading-[0.84] tracking-[-0.02em] text-[#dce89e] [text-wrap:balance]"
              >
                <span className="block">This Is</span>
                <span className="block">What</span>
                <span className="block">Cravings</span>
                <span className="block">Look Like.</span>
              </h2>

              <p className="mt-4 sm:mt-6 font-sans text-[14px] sm:text-[16px] leading-[1.52] text-[#f7f1e8]/84 max-w-[36ch]">
                Keep scrolling and pull the first slice. Triple-layer fior di latte stretches thick, webs wide, and finally lets go.
              </p>

              {/* Hairline STRETCH tension gauge with live percent & phase */}
              <div className="mt-6 sm:mt-8 w-full max-w-[340px]">
                <div className="flex items-baseline justify-between gap-4 mb-2">
                  <span className="font-sans text-[11px] font-semibold tracking-[0.16em] uppercase text-white/68">
                    Stretch
                  </span>
                  <span className="font-sans text-[12px] font-medium text-[#dce89e] tabular-nums">
                    <span ref={stretchLabelRef}>Joined</span>
                    <span className="text-white/35 mx-1.5">·</span>
                    <span ref={stretchPctRef}>0%</span>
                  </span>
                </div>
                <div className="relative w-full h-[2.5px] bg-white/20 overflow-hidden rounded-full" aria-hidden="true">
                  <div
                    ref={stretchFillRef}
                    className="h-full w-full bg-[#dce89e] origin-left will-change-transform"
                    style={{ transform: "scaleX(0)" }}
                  />
                </div>

                {/* Tactile unboxed quick-pull controls synced to the ScrollTrigger track */}
                <div className="mt-4 flex items-center gap-5 text-[12px] font-sans font-medium">
                  <button
                    type="button"
                    data-pull-btn="true"
                    onClick={() => scrollToPull(0.56)}
                    className="text-[#dce89e] hover:text-white transition-colors cursor-pointer underline underline-offset-4 decoration-[#dce89e]/45 hover:decoration-white focus-visible:outline-2 focus-visible:outline-[#dce89e] focus-visible:outline-offset-3"
                  >
                    Pull Slice
                  </button>
                  <button
                    type="button"
                    data-pull-btn="true"
                    onClick={() => scrollToPull(0.98)}
                    className="text-white/68 hover:text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#dce89e] focus-visible:outline-offset-3"
                  >
                    Snap It
                  </button>
                  <button
                    type="button"
                    data-pull-btn="true"
                    onClick={() => scrollToPull(0.0)}
                    className="text-white/52 hover:text-white/90 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#dce89e] focus-visible:outline-offset-3"
                  >
                    Reset
                  </button>
                </div>
              </div>

              {/* Clean unboxed culinary spec strip */}
              <p className="mt-6 sm:mt-8 pt-4 border-t border-white/14 font-sans text-[12px] sm:text-[13px] text-white/68 flex flex-wrap items-center gap-2 tabular-nums">
                <span>3× Fior di Latte</span>
                <span aria-hidden="true" className="text-white/32">·</span>
                <span>485°C Oak Oven</span>
                <span aria-hidden="true" className="text-white/32">·</span>
                <span>Pulled Fresh</span>
              </p>
            </div>

            {/* RIGHT: Extra-Cheesy Overhead Pepperoni Pizza + Triple-Layer Molten Mozzarella Pull */}
            <div className="order-1 lg:order-2 relative flex items-center justify-center lg:justify-end pt-14 sm:pt-20 lg:pt-28">
              {/* Crisp botanical culinary accents floating around the peel (zero filter blur) */}
              <img
                ref={garnishBasilRef}
                src="/src/assets/images/garnish_basil_leaf.png"
                alt=""
                aria-hidden="true"
                draggable={false}
                referrerPolicy="no-referrer"
                className="pointer-events-none hidden sm:block absolute left-[2%] lg:left-[6%] bottom-[6%] w-[clamp(56px,5.6vw,84px)] h-auto will-change-transform z-20"
                style={{ transform: "translate3d(0,0,0) rotate(-24deg)" }}
              />
              <img
                ref={garnishSprigRef}
                src="/src/assets/images/garnish_basil_sprig.png"
                alt=""
                aria-hidden="true"
                draggable={false}
                referrerPolicy="no-referrer"
                className="pointer-events-none hidden sm:block absolute right-[0%] lg:right-[2%] bottom-[2%] w-[clamp(54px,5.2vw,78px)] h-auto will-change-transform z-20"
                style={{ transform: "translate3d(0,0,0) rotate(18deg)" }}
              />
              <img
                ref={garnishChiliTopRef}
                src="/src/assets/images/garnish_chili_slice.png"
                alt=""
                aria-hidden="true"
                draggable={false}
                referrerPolicy="no-referrer"
                className="pointer-events-none hidden sm:block absolute left-[16%] lg:left-[22%] top-[2%] w-[clamp(44px,4.2vw,66px)] h-auto will-change-transform z-20"
                style={{ transform: "translate3d(0,0,0) rotate(28deg)" }}
              />
              <img
                ref={garnishChiliSideRef}
                src="/src/assets/images/garnish_tomato_half.png"
                alt=""
                aria-hidden="true"
                draggable={false}
                referrerPolicy="no-referrer"
                className="pointer-events-none hidden sm:block absolute right-[-2%] lg:right-[1%] top-[8%] w-[clamp(50px,4.8vw,74px)] h-auto will-change-transform z-20"
                style={{ transform: "translate3d(0,0,0) rotate(-18deg)" }}
              />

              {/* Circular Pizza & Matte Cast-Iron Peel Stage */}
              <div className="relative w-[min(76vw,310px)] sm:w-[min(58vw,400px)] lg:w-[min(40vw,54svh,500px)] aspect-square">
                {/* Outer matte serving peel with subtle warm rim ring */}
                <div
                  aria-hidden="true"
                  className="absolute inset-[-6%] rounded-full bg-[#0d0708] shadow-[0_30px_70px_rgba(0,0,0,0.68)] border border-white/[0.08]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-[-2.2%] rounded-full border border-[#dce89e]/[0.08] pointer-events-none"
                />

                {/* Recessed Dark Cavity inside the removed wedge */}
                <div
                  ref={cavityRef}
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full overflow-hidden pointer-events-none"
                  style={{ opacity: 0 }}
                >
                  <div
                    className="w-full h-full"
                    style={{
                      clipPath: SLICE_CLIP,
                      background:
                        "radial-gradient(64% 64% at 50% 42%, #2e120b 0%, #100708 66%, #050203 100%)",
                    }}
                  />
                </div>

                {/* Base Pie with Top Wedge Clipped Out */}
                <div
                  className="absolute inset-0 rounded-full overflow-hidden"
                  style={{ clipPath: BASE_CLIP }}
                >
                  <img
                    src={pizzaImage}
                    alt={pizzaAlt}
                    draggable={false}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                    style={{ transform: "scale(1.135)" }}
                  />
                </div>

                {/* Unclipped Seamless Closed Pie (zero hairline seam when joined at p = 0) */}
                <img
                  ref={closedBaseRef}
                  src={pizzaImage}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full rounded-full object-cover pointer-events-none"
                  style={{ transform: "scale(1.135)", opacity: 1 }}
                />

                {/* TRIPLE-LAYER MOLTEN MOZZARELLA SVG OVERLAY (curtains + aprons + 24 ribbons + droplets) */}
                <svg
                  ref={svgOverlayRef}
                  viewBox="0 -56 100 156"
                  aria-hidden="true"
                  className="pointer-events-none absolute left-0 w-full z-10 overflow-visible"
                  style={{ top: "-56%", height: "156%", visibility: "hidden" }}
                >
                  <defs>
                    <linearGradient id="nf-mozz-back" gradientUnits="userSpaceOnUse" x1="34" y1="0" x2="66" y2="0">
                      <stop offset="0%" stopColor="#c18121" />
                      <stop offset="22%" stopColor="#ecc86b" />
                      <stop offset="50%" stopColor="#fcf0c2" />
                      <stop offset="78%" stopColor="#e8c05d" />
                      <stop offset="100%" stopColor="#b5741a" />
                    </linearGradient>
                    <linearGradient id="nf-mozz-mid" gradientUnits="userSpaceOnUse" x1="36" y1="0" x2="64" y2="0">
                      <stop offset="0%" stopColor="#d79b38" />
                      <stop offset="20%" stopColor="#f9e398" />
                      <stop offset="50%" stopColor="#fffce8" />
                      <stop offset="80%" stopColor="#f4d77e" />
                      <stop offset="100%" stopColor="#c88627" />
                    </linearGradient>
                    <linearGradient id="nf-mozz-front" gradientUnits="userSpaceOnUse" x1="38" y1="0" x2="62" y2="0">
                      <stop offset="0%" stopColor="#e8be62" />
                      <stop offset="35%" stopColor="#fff8d9" />
                      <stop offset="50%" stopColor="#ffffff" />
                      <stop offset="65%" stopColor="#fff5cc" />
                      <stop offset="100%" stopColor="#dfb04e" />
                    </linearGradient>
                    <linearGradient id="nf-mozz-curtain" gradientUnits="userSpaceOnUse" x1="34" y1="0" x2="66" y2="0">
                      <stop offset="0%" stopColor="#d99c3c" stopOpacity="0.68" />
                      <stop offset="28%" stopColor="#f8e096" stopOpacity="0.88" />
                      <stop offset="50%" stopColor="#fffbe4" stopOpacity="0.96" />
                      <stop offset="72%" stopColor="#f3d277" stopOpacity="0.88" />
                      <stop offset="100%" stopColor="#c88628" stopOpacity="0.68" />
                    </linearGradient>
                    <radialGradient id="nf-mozz-apron" cx="50%" cy="50%" r="52%">
                      <stop offset="0%" stopColor="#fffbe6" />
                      <stop offset="64%" stopColor="#f5d882" />
                      <stop offset="100%" stopColor="#c98827" />
                    </radialGradient>
                  </defs>

                  {/* Full-width molten cheese curtains bridging behind the 24 ribbons */}
                  <path ref={curtainOuterRef} fill="url(#nf-mozz-curtain)" style={{ opacity: 0 }} />
                  <path ref={curtainInnerRef} fill="url(#nf-mozz-curtain)" style={{ opacity: 0 }} />

                  {/* Thick melted cheese tear aprons clinging to base cavity & slice underside */}
                  <path ref={baseApronRef} fill="url(#nf-mozz-apron)" style={{ opacity: 0 }} />
                  <path ref={sliceApronRef} fill="url(#nf-mozz-apron)" style={{ opacity: 0 }} />

                  {/* 24 Layered Elastic Ribbons (rendered back -> mid -> front for true volume) */}
                  {CHEESE_STRANDS.map((s, idx) => {
                    const fillUrl =
                      s.layer === "back"
                        ? "url(#nf-mozz-back)"
                        : s.layer === "mid"
                        ? "url(#nf-mozz-mid)"
                        : "url(#nf-mozz-front)"
                    return (
                      <g key={s.id}>
                        <path
                          ref={(el) => { strandBodyRefs.current[idx] = el }}
                          fill={fillUrl}
                          stroke="rgba(128, 72, 14, 0.22)"
                          strokeWidth={s.layer === "back" ? "0.24" : "0.18"}
                          strokeLinejoin="round"
                          style={{ opacity: 0 }}
                        />
                        <path
                          ref={(el) => { strandFiberRefs.current[idx] = el }}
                          fill="none"
                          stroke="rgba(208, 152, 54, 0.68)"
                          strokeLinecap="round"
                          style={{ opacity: 0 }}
                        />
                        <path
                          ref={(el) => { strandGlossRefs.current[idx] = el }}
                          fill="none"
                          stroke="rgba(255, 255, 250, 0.9)"
                          strokeLinecap="round"
                          style={{ opacity: 0 }}
                        />
                        <path
                          ref={(el) => { strandSnapBaseRefs.current[idx] = el }}
                          fill={fillUrl}
                          stroke="rgba(128, 72, 14, 0.18)"
                          strokeWidth="0.18"
                          style={{ opacity: 0 }}
                        />
                        <path
                          ref={(el) => { strandSnapSliceRefs.current[idx] = el }}
                          fill={fillUrl}
                          stroke="rgba(128, 72, 14, 0.18)"
                          strokeWidth="0.18"
                          style={{ opacity: 0 }}
                        />
                      </g>
                    )
                  })}

                  {/* 6 Glossy melted droplets clinging to tip & base after final snap */}
                  {DROPLETS.map((d, idx) => (
                    <circle
                      key={idx}
                      ref={(el) => { dropletRefs.current[idx] = el }}
                      r={d.r}
                      fill="url(#nf-mozz-apron)"
                      stroke="rgba(148, 92, 22, 0.26)"
                      strokeWidth="0.22"
                      style={{ opacity: 0 }}
                    />
                  ))}
                </svg>

                {/* Soft Projected Drop Shadow Beneath Lifted Wedge */}
                <div
                  ref={sliceShadowRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-full overflow-hidden will-change-transform z-[11]"
                  style={{ opacity: 0, transformOrigin: "50% 50%" }}
                >
                  <div className="w-full h-full bg-black/62" style={{ clipPath: SLICE_CLIP }} />
                </div>

                {/* Lifted Top Wedge Slice (pixel-matched to base pie) */}
                <div
                  ref={sliceRef}
                  className="pointer-events-none absolute inset-0 rounded-full overflow-hidden will-change-transform z-[12]"
                  style={{ transformOrigin: "50% 50%", transform: "translate3d(0,0,0)" }}
                >
                  <div className="w-full h-full" style={{ clipPath: SLICE_CLIP }}>
                    <img
                      src={pizzaImage}
                      alt=""
                      aria-hidden="true"
                      draggable={false}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                      style={{ transform: "scale(1.135)" }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Crisp bottom margin ending espresso stage cleanly before the light-studio Pizza Builder */}
      <div aria-hidden="true" className="w-full h-14 sm:h-20" />
    </section>
  )
}
