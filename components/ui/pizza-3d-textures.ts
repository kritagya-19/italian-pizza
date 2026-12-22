import * as THREE from "three"

function createRng(seed: number) {
  let s = seed >>> 0
  return () => {
    s += 0x6d2b79f5
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export type PizzaTextureSet = {
  doughMap: THREE.CanvasTexture
  doughNormal: THREE.CanvasTexture
  doughRough: THREE.CanvasTexture
  sauceMap: THREE.CanvasTexture
  sauceNormal: THREE.CanvasTexture
  sauceRough: THREE.CanvasTexture
  cheeseMap: THREE.CanvasTexture
  cheeseNormal: THREE.CanvasTexture
  cheeseRough: THREE.CanvasTexture
  basilMap: THREE.CanvasTexture
  basilNormal: THREE.CanvasTexture
  shadowMap: THREE.CanvasTexture
  dispose: () => void
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  anisotropy: number,
  repeat = false
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace
  tex.anisotropy = anisotropy
  tex.wrapS = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping
  tex.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping
  tex.needsUpdate = true
  return tex
}

/**
 * Derive a tangent-space Sobel normal map and calibrated linear roughness map
 * from a source albedo canvas so PBR directional lighting sculpts real micro-relief.
 */
function bakeNormalAndRoughness(
  srcCanvas: HTMLCanvasElement,
  normalCanvas: HTMLCanvasElement,
  roughCanvas: HTMLCanvasElement,
  strength: number,
  roughMin: number,
  roughMax: number,
  invertHeightForRough: boolean
) {
  const s = srcCanvas.width
  const sCtx = srcCanvas.getContext("2d")
  const nCtx = normalCanvas.getContext("2d")
  const rCtx = roughCanvas.getContext("2d")
  if (!sCtx || !nCtx || !rCtx) return

  const src = sCtx.getImageData(0, 0, s, s).data
  const lum = new Float32Array(s * s)
  for (let i = 0, p = 0; i < src.length; i += 4, p++) {
    lum[p] = (src[i] * 0.299 + src[i + 1] * 0.587 + src[i + 2] * 0.114) / 255
  }

  const nImg = nCtx.createImageData(s, s)
  const rImg = rCtx.createImageData(s, s)
  const nd = nImg.data
  const rd = rImg.data

  for (let y = 0; y < s; y++) {
    const ym = y > 0 ? y - 1 : 0
    const yp = y < s - 1 ? y + 1 : s - 1
    for (let x = 0; x < s; x++) {
      const xm = x > 0 ? x - 1 : 0
      const xp = x < s - 1 ? x + 1 : s - 1

      const tl = lum[ym * s + xm]
      const t = lum[ym * s + x]
      const tr = lum[ym * s + xp]
      const l = lum[y * s + xm]
      const r = lum[y * s + xp]
      const bl = lum[yp * s + xm]
      const b = lum[yp * s + x]
      const br = lum[yp * s + xp]

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength
      const dz = 1.0
      const invLen = 1 / Math.hypot(dx, dy, dz)

      const idx = (y * s + x) * 4
      nd[idx] = Math.round((-dx * invLen * 0.5 + 0.5) * 255)
      nd[idx + 1] = Math.round((-dy * invLen * 0.5 + 0.5) * 255)
      nd[idx + 2] = Math.round((dz * invLen * 0.5 + 0.5) * 255)
      nd[idx + 3] = 255

      const h = lum[y * s + x]
      const rn = invertHeightForRough ? 1 - h : h
      const rv = Math.round(THREE.MathUtils.clamp(roughMin + (roughMax - roughMin) * rn, 0, 1) * 255)
      rd[idx] = rv
      rd[idx + 1] = rv
      rd[idx + 2] = rv
      rd[idx + 3] = 255
    }
  }

  nCtx.putImageData(nImg, 0, 0)
  rCtx.putImageData(rImg, 0, 0)
}

function makeCanvas(size: number): HTMLCanvasElement {
  const c = document.createElement("canvas")
  c.width = size
  c.height = size
  return c
}

/** Generate high-contrast fallback textures ready on frame 1 (zero flash). */
export function createPizzaTextures(maxAnisotropy: number): PizzaTextureSet {
  const aniso = Math.max(1, maxAnisotropy)
  const rng = createRng(1734)

  // 1. DOUGH & BLISTERED CORNICIONE
  const dSize = 512
  const doughCanvas = makeCanvas(dSize)
  const doughNormalCanvas = makeCanvas(dSize)
  const doughRoughCanvas = makeCanvas(dSize)
  const dCtx = doughCanvas.getContext("2d")!

  const cx = dSize / 2
  const cy = dSize / 2
  const dGrad = dCtx.createRadialGradient(cx, cy, dSize * 0.08, cx, cy, dSize * 0.5)
  dGrad.addColorStop(0, "#d4a668")
  dGrad.addColorStop(0.65, "#c48a46")
  dGrad.addColorStop(0.84, "#a66828")
  dGrad.addColorStop(1, "#6b3812")
  dCtx.fillStyle = dGrad
  dCtx.fillRect(0, 0, dSize, dSize)

  for (let i = 0; i < 240; i++) {
    const ang = rng() * Math.PI * 2
    const dist = dSize * (0.34 + rng() * 0.16)
    const rx = 3 + rng() * 12
    const x = cx + Math.cos(ang) * dist
    const y = cy + Math.sin(ang) * dist
    const g = dCtx.createRadialGradient(x, y, 0.5, x, y, rx)
    g.addColorStop(0, `rgba(20,10,5,${0.65 + rng() * 0.3})`)
    g.addColorStop(1, "rgba(72,34,12,0)")
    dCtx.fillStyle = g
    dCtx.beginPath()
    dCtx.arc(x, y, rx, 0, Math.PI * 2)
    dCtx.fill()
  }
  bakeNormalAndRoughness(doughCanvas, doughNormalCanvas, doughRoughCanvas, 2.2, 0.62, 0.94, false)

  // 2. SAN MARZANO SAUCE
  const sSize = 512
  const sauceCanvas = makeCanvas(sSize)
  const sauceNormalCanvas = makeCanvas(sSize)
  const sauceRoughCanvas = makeCanvas(sSize)
  const sCtx = sauceCanvas.getContext("2d")!
  const sGrad = sCtx.createRadialGradient(cx, cy, 12, cx, cy, sSize * 0.5)
  sGrad.addColorStop(0, "#be110d")
  sGrad.addColorStop(0.7, "#910808")
  sGrad.addColorStop(1, "#5c0304")
  sCtx.fillStyle = sGrad
  sCtx.fillRect(0, 0, sSize, sSize)
  bakeNormalAndRoughness(sauceCanvas, sauceNormalCanvas, sauceRoughCanvas, 1.8, 0.12, 0.38, true)

  // 3. FIOR DI LATTE MOZZARELLA
  const cSize = 512
  const cheeseCanvas = makeCanvas(cSize)
  const cheeseNormalCanvas = makeCanvas(cSize)
  const cheeseRoughCanvas = makeCanvas(cSize)
  const cCtx = cheeseCanvas.getContext("2d")!
  cCtx.fillStyle = "#f4e8ce"
  cCtx.fillRect(0, 0, cSize, cSize)
  bakeNormalAndRoughness(cheeseCanvas, cheeseNormalCanvas, cheeseRoughCanvas, 1.4, 0.22, 0.42, true)

  // 4. REAL ALPHA-CUTOUT SWEET BASIL (transparent until real PNG hydrates)
  const bSize = 512
  const basilCanvas = makeCanvas(bSize)
  const basilNormalCanvas = makeCanvas(bSize)
  const basilRoughCanvas = makeCanvas(bSize) // temp unused
  const bCtx = basilCanvas.getContext("2d")!
  bCtx.clearRect(0, 0, bSize, bSize)
  bCtx.fillStyle = "#1c7527"
  bCtx.beginPath()
  bCtx.ellipse(bSize / 2, bSize / 2, bSize * 0.32, bSize * 0.44, 0, 0, Math.PI * 2)
  bCtx.fill()
  bakeNormalAndRoughness(basilCanvas, basilNormalCanvas, basilRoughCanvas, 1.8, 0.24, 0.42, true)

  // 5. SOFT RADIAL CONTACT SHADOW
  const shSize = 256
  const shadowCanvas = makeCanvas(shSize)
  const shCtx = shadowCanvas.getContext("2d")!
  const shGrad = shCtx.createRadialGradient(
    shSize / 2,
    shSize / 2,
    12,
    shSize / 2,
    shSize / 2,
    shSize * 0.48
  )
  shGrad.addColorStop(0, "rgba(28, 0, 5, 0.68)")
  shGrad.addColorStop(0.55, "rgba(28, 0, 5, 0.28)")
  shGrad.addColorStop(1, "rgba(28, 0, 5, 0)")
  shCtx.fillStyle = shGrad
  shCtx.fillRect(0, 0, shSize, shSize)

  const doughMap = finalizeTexture(doughCanvas, true, aniso)
  const doughNormal = finalizeTexture(doughNormalCanvas, false, aniso)
  const doughRough = finalizeTexture(doughRoughCanvas, false, aniso)

  const sauceMap = finalizeTexture(sauceCanvas, true, aniso)
  const sauceNormal = finalizeTexture(sauceNormalCanvas, false, aniso)
  const sauceRough = finalizeTexture(sauceRoughCanvas, false, aniso)

  const cheeseMap = finalizeTexture(cheeseCanvas, true, aniso, true)
  const cheeseNormal = finalizeTexture(cheeseNormalCanvas, false, aniso, true)
  const cheeseRough = finalizeTexture(cheeseRoughCanvas, false, aniso, true)

  const basilMap = finalizeTexture(basilCanvas, true, aniso)
  const basilNormal = finalizeTexture(basilNormalCanvas, false, aniso)

  const shadowMap = new THREE.CanvasTexture(shadowCanvas)
  shadowMap.colorSpace = THREE.SRGBColorSpace
  shadowMap.needsUpdate = true

  return {
    doughMap,
    doughNormal,
    doughRough,
    sauceMap,
    sauceNormal,
    sauceRough,
    cheeseMap,
    cheeseNormal,
    cheeseRough,
    basilMap,
    basilNormal,
    shadowMap,
    dispose() {
      doughMap.dispose()
      doughNormal.dispose()
      doughRough.dispose()
      sauceMap.dispose()
      sauceNormal.dispose()
      sauceRough.dispose()
      cheeseMap.dispose()
      cheeseNormal.dispose()
      cheeseRough.dispose()
      basilMap.dispose()
      basilNormal.dispose()
      shadowMap.dispose()
    },
  }
}

export type LayerTextureUrls = {
  dough: string
  sauce: string
  cheese: string
  basil: string
}

/**
 * Load all 4 dedicated photorealistic ingredient maps and bake crisp
 * tangent-space Sobel normal maps + calibrated linear roughness maps onto
 * the active WebGL textures (zero material swap, zero external 404s).
 */
export function hydrateIngredientTextures(
  textures: PizzaTextureSet,
  urls: LayerTextureUrls,
  isCancelled: () => boolean
) {
  // 1. REAL BAKED DOUGH & BLISTERED CORNICIONE (tightly cropped inside round pie to exclude wood table)
  const doughImg = new Image()
  doughImg.decoding = "async"
  doughImg.referrerPolicy = "no-referrer"
  doughImg.onload = () => {
    if (isCancelled() || !doughImg.naturalWidth) return
    const dc = textures.doughMap.image as HTMLCanvasElement
    const dn = textures.doughNormal.image as HTMLCanvasElement
    const dr = textures.doughRough.image as HTMLCanvasElement
    const ctx = dc.getContext("2d")
    if (!ctx) return

    const s = dc.width
    const iw = doughImg.naturalWidth
    const ih = doughImg.naturalHeight
    // Exact crop hugging the round baked cornicione edge so zero wood table shows on rim/underside
    const sx = iw * 0.088
    const sy = ih * 0.072
    const sw = iw * 0.824
    const sh = ih * 0.828

    ctx.save()
    // Rich baked crust backing for safe edge bleed on rounded rim/underside
    ctx.fillStyle = "#8c5324"
    ctx.fillRect(0, 0, s, s)
    ctx.beginPath()
    ctx.arc(s * 0.5, s * 0.5, s * 0.495, 0, Math.PI * 2)
    ctx.clip()
    ctx.filter = "contrast(1.10) saturate(1.10) brightness(0.98)"
    ctx.drawImage(doughImg, sx, sy, sw, sh, 0, 0, s, s)
    ctx.filter = "none"
    ctx.restore()

    bakeNormalAndRoughness(dc, dn, dr, 2.8, 0.58, 0.94, false)
    textures.doughMap.needsUpdate = true
    textures.doughNormal.needsUpdate = true
    textures.doughRough.needsUpdate = true
  }
  doughImg.src = urls.dough

  // 2. REAL HAND-CRUSHED SAN MARZANO DOP SAUCE
  const sauceImg = new Image()
  sauceImg.decoding = "async"
  sauceImg.referrerPolicy = "no-referrer"
  sauceImg.onload = () => {
    if (isCancelled() || !sauceImg.naturalWidth) return
    const sc = textures.sauceMap.image as HTMLCanvasElement
    const sn = textures.sauceNormal.image as HTMLCanvasElement
    const sr = textures.sauceRough.image as HTMLCanvasElement
    const ctx = sc.getContext("2d")
    if (!ctx) return

    const s = sc.width
    ctx.save()
    ctx.clearRect(0, 0, s, s)
    ctx.filter = "contrast(1.12) saturate(1.18) brightness(0.94)"
    ctx.drawImage(sauceImg, 0, 0, sauceImg.naturalWidth, sauceImg.naturalHeight, 0, 0, s, s)
    ctx.filter = "none"
    ctx.restore()

    bakeNormalAndRoughness(sc, sn, sr, 2.6, 0.12, 0.36, true)
    textures.sauceMap.needsUpdate = true
    textures.sauceNormal.needsUpdate = true
    textures.sauceRough.needsUpdate = true
  }
  sauceImg.src = urls.sauce

  // 3. REAL MELTED FIOR DI LATTE MOZZARELLA
  const cheeseImg = new Image()
  cheeseImg.decoding = "async"
  cheeseImg.referrerPolicy = "no-referrer"
  cheeseImg.onload = () => {
    if (isCancelled() || !cheeseImg.naturalWidth) return
    const cc = textures.cheeseMap.image as HTMLCanvasElement
    const cn = textures.cheeseNormal.image as HTMLCanvasElement
    const cr = textures.cheeseRough.image as HTMLCanvasElement
    const ctx = cc.getContext("2d")
    if (!ctx) return

    const s = cc.width
    ctx.save()
    ctx.clearRect(0, 0, s, s)
    ctx.filter = "contrast(1.06) saturate(1.08) brightness(0.98)"
    ctx.drawImage(cheeseImg, 0, 0, cheeseImg.naturalWidth, cheeseImg.naturalHeight, 0, 0, s, s)
    ctx.filter = "none"
    ctx.restore()

    bakeNormalAndRoughness(cc, cn, cr, 1.8, 0.20, 0.42, true)
    textures.cheeseMap.needsUpdate = true
    textures.cheeseNormal.needsUpdate = true
    textures.cheeseRough.needsUpdate = true
  }
  cheeseImg.src = urls.cheese

  // 4. REAL TRANSPARENT ALPHA-CUTOUT SWEET BASIL LEAF
  const basilImg = new Image()
  basilImg.decoding = "async"
  basilImg.referrerPolicy = "no-referrer"
  basilImg.onload = () => {
    if (isCancelled() || !basilImg.naturalWidth) return
    const bc = textures.basilMap.image as HTMLCanvasElement
    const bn = textures.basilNormal.image as HTMLCanvasElement
    const dummyRough = makeCanvas(bc.width)
    const ctx = bc.getContext("2d")
    if (!ctx) return

    const s = bc.width
    ctx.save()
    // Preserve full crisp transparency so alphaTest cuts the EXACT real basil leaf silhouette
    ctx.clearRect(0, 0, s, s)
    ctx.filter = "contrast(1.10) saturate(1.16) brightness(0.95)"
    ctx.drawImage(basilImg, s * 0.04, s * 0.04, s * 0.92, s * 0.92)
    ctx.filter = "none"
    ctx.restore()

    bakeNormalAndRoughness(bc, bn, dummyRough, 2.2, 0.22, 0.40, true)
    textures.basilMap.needsUpdate = true
    textures.basilNormal.needsUpdate = true
  }
  basilImg.src = urls.basil
}
