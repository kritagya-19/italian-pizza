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

function clamp01(x: number): number {
  return x < 0 ? 0 : x > 1 ? 1 : x
}

function smoothstep(a: number, b: number, x: number): number {
  const t = clamp01((x - a) / Math.max(0.0001, b - a))
  return t * t * (3 - 2 * t)
}

function makeCanvas(w: number, h = w): HTMLCanvasElement {
  const c = document.createElement("canvas")
  c.width = w
  c.height = h
  return c
}

function configureTex(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  anisotropy: number,
  wrapX: THREE.Wrapping,
  wrapY: THREE.Wrapping
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace
  tex.anisotropy = Math.max(1, anisotropy)
  tex.wrapS = wrapX
  tex.wrapT = wrapY
  tex.needsUpdate = true
  return tex
}

/**
 * Derive a crisp tangent-space OpenGL normal map from a grayscale height array [0..1].
 * Wraps horizontally when `wrapX` is true so cylindrical/lathe crusts have zero seam.
 */
function writeNormalFromHeight(
  height: Float32Array,
  w: number,
  h: number,
  strength: number,
  wrapX: boolean,
  outCanvas: HTMLCanvasElement
) {
  const ctx = outCanvas.getContext("2d")!
  const img = ctx.createImageData(w, h)
  const d = img.data

  const at = (x: number, y: number) => {
    const sx = wrapX ? ((x % w) + w) % w : Math.max(0, Math.min(w - 1, x))
    const sy = Math.max(0, Math.min(h - 1, y))
    return height[sy * w + sx]
  }

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      // 3x3 Sobel gradients
      const tl = at(x - 1, y - 1)
      const t = at(x, y - 1)
      const tr = at(x + 1, y - 1)
      const l = at(x - 1, y)
      const r = at(x + 1, y)
      const bl = at(x - 1, y + 1)
      const b = at(x, y + 1)
      const br = at(x + 1, y + 1)

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength
      const dz = 1.0
      const invLen = 1.0 / Math.hypot(dx, dy, dz)

      const i = (y * w + x) * 4
      d[i] = Math.round((-dx * invLen * 0.5 + 0.5) * 255)
      d[i + 1] = Math.round((-dy * invLen * 0.5 + 0.5) * 255)
      d[i + 2] = Math.round((dz * invLen * 0.5 + 0.5) * 255)
      d[i + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.decoding = "async"
    img.referrerPolicy = "no-referrer"
    img.onload = () => {
      if (img.naturalWidth > 0) resolve(img)
      else reject(new Error("Empty image"))
    }
    img.onerror = () => reject(new Error(`Failed to load ${url}`))
    img.src = url
  })
}

export type PizzaTextureUrls = {
  dough: string
  sauce: string
  cheese: string
  basil: string
}

export type PizzaTextureSet = {
  doughMap: THREE.CanvasTexture
  doughNormal: THREE.CanvasTexture
  doughRoughness: THREE.CanvasTexture
  sauceMap: THREE.CanvasTexture
  sauceNormal: THREE.CanvasTexture
  sauceRoughness: THREE.CanvasTexture
  cheeseMap: THREE.CanvasTexture
  cheeseNormal: THREE.CanvasTexture
  cheeseRoughness: THREE.CanvasTexture
  basilMap: THREE.CanvasTexture
  basilNormal: THREE.CanvasTexture
  basilRoughness: THREE.CanvasTexture
  oilAlpha: THREE.CanvasTexture
  shadowMap: THREE.CanvasTexture
  dispose: () => void
}

/**
 * Create initialized PBR texture set (albedo + Sobel normalMap + calibrated roughnessMap)
 * using realistic warm placeholder colors while photo assets decode asynchronously.
 */
export function createPizzaTextures(maxAnisotropy: number): PizzaTextureSet {
  const aniso = Math.max(1, maxAnisotropy)
  const rng = createRng(1889)

  // Dough (1024x512 polar strip)
  const doughMapC = makeCanvas(1024, 512)
  const doughNormC = makeCanvas(1024, 512)
  const doughRoughC = makeCanvas(1024, 512)
  {
    const ctx = doughMapC.getContext("2d")!
    const g = ctx.createLinearGradient(0, 512, 0, 0)
    g.addColorStop(0.0, "#b89f7e")
    g.addColorStop(0.45, "#e2d0b2")
    g.addColorStop(0.75, "#d4be9b")
    g.addColorStop(1.0, "#dbc7a8")
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 1024, 512)
    const rCtx = doughRoughC.getContext("2d")!
    rCtx.fillStyle = "#d8d8d8"
    rCtx.fillRect(0, 0, 1024, 512)
    const nCtx = doughNormC.getContext("2d")!
    nCtx.fillStyle = "#8080ff"
    nCtx.fillRect(0, 0, 1024, 512)
  }

  // Sauce (512x512)
  const sauceMapC = makeCanvas(512, 512)
  const sauceNormC = makeCanvas(512, 512)
  const sauceRoughC = makeCanvas(512, 512)
  {
    const ctx = sauceMapC.getContext("2d")!
    ctx.fillStyle = "#8c1a0e"
    ctx.fillRect(0, 0, 512, 512)
    sauceRoughC.getContext("2d")!.fillStyle = "#787878"
    sauceRoughC.getContext("2d")!.fillRect(0, 0, 512, 512)
    sauceNormC.getContext("2d")!.fillStyle = "#8080ff"
    sauceNormC.getContext("2d")!.fillRect(0, 0, 512, 512)
  }

  // Cheese (512x512)
  const cheeseMapC = makeCanvas(512, 512)
  const cheeseNormC = makeCanvas(512, 512)
  const cheeseRoughC = makeCanvas(512, 512)
  {
    const ctx = cheeseMapC.getContext("2d")!
    ctx.fillStyle = "#e8dcc4"
    ctx.fillRect(0, 0, 512, 512)
    cheeseRoughC.getContext("2d")!.fillStyle = "#6c6c6c"
    cheeseRoughC.getContext("2d")!.fillRect(0, 0, 512, 512)
    cheeseNormC.getContext("2d")!.fillStyle = "#8080ff"
    cheeseNormC.getContext("2d")!.fillRect(0, 0, 512, 512)
  }

  // Basil (512x512)
  const basilMapC = makeCanvas(512, 512)
  const basilNormC = makeCanvas(512, 512)
  const basilRoughC = makeCanvas(512, 512)
  {
    const ctx = basilMapC.getContext("2d")!
    ctx.clearRect(0, 0, 512, 512)
    ctx.fillStyle = "#2f6b28"
    ctx.beginPath()
    ctx.ellipse(256, 256, 130, 195, 0, 0, Math.PI * 2)
    ctx.fill()
    basilRoughC.getContext("2d")!.fillStyle = "#787878"
    basilRoughC.getContext("2d")!.fillRect(0, 0, 512, 512)
    basilNormC.getContext("2d")!.fillStyle = "#8080ff"
    basilNormC.getContext("2d")!.fillRect(0, 0, 512, 512)
  }

  // Organic olive-oil droplet alpha mask (ultra-thin glistening shimmer, NOT yellow spheres)
  const oilAlphaC = makeCanvas(128, 128)
  {
    const ctx = oilAlphaC.getContext("2d")!
    const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 58)
    grad.addColorStop(0.0, "rgba(255,255,255,0.92)")
    grad.addColorStop(0.55, "rgba(255,255,255,0.72)")
    grad.addColorStop(0.85, "rgba(255,255,255,0.22)")
    grad.addColorStop(1.0, "rgba(255,255,255,0.0)")
    ctx.fillStyle = grad
    ctx.beginPath()
    for (let i = 0; i <= 32; i++) {
      const a = (i / 32) * Math.PI * 2
      const r = 46 + Math.sin(a * 3 + 0.5) * 6 + Math.cos(a * 5 - 0.8) * 4 + (rng() - 0.5) * 1.5
      const px = 64 + Math.cos(a) * r
      const py = 64 + Math.sin(a) * r
      if (i === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.closePath()
    ctx.fill()
  }

  // Rich soft contact shadow under the dough
  const shadowC = makeCanvas(256, 256)
  {
    const ctx = shadowC.getContext("2d")!
    const g = ctx.createRadialGradient(128, 128, 14, 128, 128, 122)
    g.addColorStop(0.0, "rgba(18, 0, 4, 0.72)")
    g.addColorStop(0.45, "rgba(24, 0, 5, 0.42)")
    g.addColorStop(0.75, "rgba(32, 0, 6, 0.14)")
    g.addColorStop(1.0, "rgba(32, 0, 6, 0)")
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 256, 256)
  }

  const doughMap = configureTex(doughMapC, true, aniso, THREE.RepeatWrapping, THREE.ClampToEdgeWrapping)
  const doughNormal = configureTex(doughNormC, false, aniso, THREE.RepeatWrapping, THREE.ClampToEdgeWrapping)
  const doughRoughness = configureTex(doughRoughC, false, aniso, THREE.RepeatWrapping, THREE.ClampToEdgeWrapping)

  const sauceMap = configureTex(sauceMapC, true, aniso, THREE.ClampToEdgeWrapping, THREE.ClampToEdgeWrapping)
  const sauceNormal = configureTex(sauceNormC, false, aniso, THREE.ClampToEdgeWrapping, THREE.ClampToEdgeWrapping)
  const sauceRoughness = configureTex(sauceRoughC, false, aniso, THREE.ClampToEdgeWrapping, THREE.ClampToEdgeWrapping)

  const cheeseMap = configureTex(cheeseMapC, true, aniso, THREE.RepeatWrapping, THREE.RepeatWrapping)
  const cheeseNormal = configureTex(cheeseNormC, false, aniso, THREE.RepeatWrapping, THREE.RepeatWrapping)
  const cheeseRoughness = configureTex(cheeseRoughC, false, aniso, THREE.RepeatWrapping, THREE.RepeatWrapping)

  const basilMap = configureTex(basilMapC, true, aniso, THREE.ClampToEdgeWrapping, THREE.ClampToEdgeWrapping)
  const basilNormal = configureTex(basilNormC, false, aniso, THREE.ClampToEdgeWrapping, THREE.ClampToEdgeWrapping)
  const basilRoughness = configureTex(basilRoughC, false, aniso, THREE.ClampToEdgeWrapping, THREE.ClampToEdgeWrapping)

  const oilAlpha = configureTex(oilAlphaC, false, aniso, THREE.ClampToEdgeWrapping, THREE.ClampToEdgeWrapping)
  const shadowMap = configureTex(shadowC, true, 1, THREE.ClampToEdgeWrapping, THREE.ClampToEdgeWrapping)

  return {
    doughMap,
    doughNormal,
    doughRoughness,
    sauceMap,
    sauceNormal,
    sauceRoughness,
    cheeseMap,
    cheeseNormal,
    cheeseRoughness,
    basilMap,
    basilNormal,
    basilRoughness,
    oilAlpha,
    shadowMap,
    dispose() {
      doughMap.dispose()
      doughNormal.dispose()
      doughRoughness.dispose()
      sauceMap.dispose()
      sauceNormal.dispose()
      sauceRoughness.dispose()
      cheeseMap.dispose()
      cheeseNormal.dispose()
      cheeseRoughness.dispose()
      basilMap.dispose()
      basilNormal.dispose()
      basilRoughness.dispose()
      oilAlpha.dispose()
      shadowMap.dispose()
    },
  }
}

/**
 * Sample the real top-down wood-fired dough photo into a seamless polar-unwrapped strip
 * (U around circumference, V from underside -> outer puffed wall -> cornicione crown -> inner well).
 * Eliminates vertical rim stretching while keeping 100% authentic leopard charring and flour blisters.
 */
function buildPolarDoughFromPhoto(img: HTMLImageElement, textures: PizzaTextureSet) {
  const srcC = makeCanvas(img.naturalWidth, img.naturalHeight)
  const srcCtx = srcC.getContext("2d")!
  srcCtx.drawImage(img, 0, 0)
  const sw = srcC.width
  const sh = srcC.height
  const srcData = srcCtx.getImageData(0, 0, sw, sh).data

  const sampleRgb = (fx: number, fy: number): [number, number, number] => {
    const px = Math.max(0, Math.min(sw - 1, Math.round(fx * (sw - 1))))
    const py = Math.max(0, Math.min(sh - 1, Math.round(fy * (sh - 1))))
    const idx = (py * sw + px) * 4
    return [srcData[idx], srcData[idx + 1], srcData[idx + 2]]
  }

  const outC = textures.doughMap.image as HTMLCanvasElement
  const normC = textures.doughNormal.image as HTMLCanvasElement
  const roughC = textures.doughRoughness.image as HTMLCanvasElement
  const w = outC.width
  const h = outC.height

  const outCtx = outC.getContext("2d")!
  const roughCtx = roughC.getContext("2d")!
  const outImg = outCtx.createImageData(w, h)
  const roughImg = roughCtx.createImageData(w, h)
  const od = outImg.data
  const rd = roughImg.data
  const heightArr = new Float32Array(w * h)

  // Center & radii of the pizza crust inside tex_pizza_dough_1797920182398.jpg
  const cx = 0.50
  const cy = 0.495
  const rOuterRim = 0.415
  const rInnerWell = 0.285
  const rCenter = 0.03

  const sampleStrip = (u: number, v: number): [number, number, number] => {
    // Three.js flipY=true: canvas row y=0 is v=1 (inner well center), y=h-1 is v=0 (bottom underside)
    const ang = u * Math.PI * 2
    // Subtle outer wobble tracking the organic crust edge in the photo
    let sampleR: number
    let shade = 1.0
    let warmToast = 1.0

    if (v < 0.36) {
      // Bottom underside -> lower outer puffed wall (warm softly baked crust base)
      const t = v / 0.36
      sampleR = rOuterRim * (0.93 + 0.055 * t)
      shade = 0.72 + 0.28 * smoothstep(0.0, 0.95, t)
      warmToast = 1.0 + (1 - t) * 0.02
    } else if (v < 0.72) {
      // Outer rim wall -> rounded cornicione crown -> inner lip
      const t = (v - 0.36) / 0.36
      sampleR = rOuterRim + (rInnerWell - rOuterRim) * t
      shade = 0.98 + Math.sin(t * Math.PI) * 0.04
    } else {
      // Inner baked floor under sauce (visible when layers explode!)
      const t = (v - 0.72) / 0.28
      sampleR = rInnerWell + (rCenter - rInnerWell) * t
      shade = 0.94 + 0.04 * (1 - t)
    }

    const fx = cx + Math.cos(ang) * sampleR
    const fy = cy + Math.sin(ang) * sampleR
    let [r, g, b] = sampleRgb(fx, fy)

    // Keep authentic subtle dough color warmth (only tiny 12% soften — never grey muddy putty!)
    const rawLuma = 0.299 * r + 0.587 * g + 0.114 * b
    r = r * 0.88 + rawLuma * 0.12
    g = g * 0.88 + rawLuma * 0.12
    b = b * 0.88 + rawLuma * 0.12

    // Keep only a few sparse natural toasted spots around the cornicione (remove heavy burnt patches)
    const luma = rawLuma / 255
    const spotPattern =
      Math.sin(ang * 3 + 0.9) * Math.cos(ang * 2 - 0.4) * 0.5 +
      Math.sin((v - 0.52) * 14 + ang * 5) * 0.5
    const keepNaturalSpot =
      smoothstep(0.48, 0.82, spotPattern) *
      smoothstep(0.32, 0.46, v) *
      smoothstep(0.76, 0.60, v)

    // Smoothly heal dark burned spots toward clean pale biscuit-wheat baked dough
    const burnMask = smoothstep(0.50, 0.18, luma)
    const healStrength = burnMask * (1 - keepNaturalSpot * 0.68)
    if (healStrength > 0) {
      const targetR = 224 - (1 - v) * 12
      const targetG = 203 - (1 - v) * 13
      const targetB = 171 - (1 - v) * 14
      r = r * (1 - healStrength * 0.90) + targetR * (healStrength * 0.90)
      g = g * (1 - healStrength * 0.90) + targetG * (healStrength * 0.90)
      b = b * (1 - healStrength * 0.90) + targetB * (healStrength * 0.90)
    }

    // Sparse kept spots stay appetizing warm caramel-brown (not harsh black char or grey ash)
    if (keepNaturalSpot > 0 && burnMask > 0) {
      const soften = burnMask * 0.44
      r = r + (116 - r) * soften
      g = g + (78 - g) * soften
      b = b + (46 - b) * soften
    }

    // Clean light-biscuit Neapolitan Tipo 00 baked crust balance
    r = Math.pow(clamp01(r / 255), 1.00) * 234
    g = Math.pow(clamp01(g / 255), 1.03) * 218
    b = Math.pow(clamp01(b / 255), 1.06) * 190

    r = Math.min(234, r * shade * warmToast)
    g = Math.min(218, g * shade * warmToast)
    b = Math.min(190, b * shade * warmToast)

    return [r, g, b]
  }

  for (let y = 0; y < h; y++) {
    const v = 1 - y / (h - 1)
    for (let x = 0; x < w; x++) {
      const u = x / w
      let [r, g, b] = sampleStrip(u, v)

      // Smooth periodic crossfade over the U wrap seam (u in [0..0.06] and [0.94..1.0])
      const seamBlend = smoothstep(0.92, 1.0, u)
      if (seamBlend > 0) {
        const [r2, g2, b2] = sampleStrip(u - 1.0, v)
        r = r * (1 - seamBlend) + r2 * seamBlend
        g = g * (1 - seamBlend) + g2 * seamBlend
        b = b * (1 - seamBlend) + b2 * seamBlend
      }

      const i = (y * w + x) * 4
      od[i] = Math.round(r)
      od[i + 1] = Math.round(g)
      od[i + 2] = Math.round(b)
      od[i + 3] = 255

      const luma = (0.299 * r + 0.587 * g + 0.114 * b) / 255
      heightArr[y * w + x] = luma

      // Physically calibrated dough roughness:
      // - Black leopard char: dry crisp matte (0.94)
      // - Golden toasted crust: slightly crisp olive-oil sheen (0.72)
      // - Pale floury crumb: dry matte (0.90)
      const isChar = smoothstep(0.32, 0.14, luma)
      const isGolden = smoothstep(0.28, 0.52, luma) * smoothstep(0.84, 0.58, luma)
      const rough = clamp01(0.89 - isGolden * 0.17 + isChar * 0.06)
      const rv = Math.round(rough * 255)
      rd[i] = rv
      rd[i + 1] = rv
      rd[i + 2] = rv
      rd[i + 3] = 255
    }
  }

  outCtx.putImageData(outImg, 0, 0)
  roughCtx.putImageData(roughImg, 0, 0)
  writeNormalFromHeight(heightArr, w, h, 2.35, true, normC)

  textures.doughMap.needsUpdate = true
  textures.doughNormal.needsUpdate = true
  textures.doughRoughness.needsUpdate = true
}

/**
 * Process the real San Marzano crushed tomato sauce photo:
 * Suppresses baked-in harsh white camera glare (which made it look like marbled meat under 3D lights)
 * while converting those exact wetness pockets into low-roughness PBR reflections!
 */
function buildSauceFromPhoto(img: HTMLImageElement, textures: PizzaTextureSet) {
  const outC = textures.sauceMap.image as HTMLCanvasElement
  const normC = textures.sauceNormal.image as HTMLCanvasElement
  const roughC = textures.sauceRoughness.image as HTMLCanvasElement
  const w = outC.width
  const h = outC.height

  const outCtx = outC.getContext("2d")!
  const roughCtx = roughC.getContext("2d")!
  outCtx.drawImage(img, 0, 0, w, h)

  const imgData = outCtx.getImageData(0, 0, w, h)
  const roughImg = roughCtx.createImageData(w, h)
  const d = imgData.data
  const rd = roughImg.data
  const heightArr = new Float32Array(w * h)

  const cx = w * 0.5
  const cy = h * 0.5
  const maxR = w * 0.5

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4
      let r = d[i] / 255
      let g = d[i + 1] / 255
      let b = d[i + 2] / 255

      const luma = 0.299 * r + 0.587 * g + 0.114 * b
      const isSeed = r > 0.45 && g > 0.30 && b < 0.36 && r - g < 0.30 && g - b > 0.12
      const isHerb = g > r * 0.92 && g > b * 1.15 && luma < 0.48

      // Detect baked-in white studio highlight glare on the wet sauce photo
      const whiteness = Math.min(g, b)
      const glare = isSeed || isHerb ? 0 : smoothstep(0.22, 0.56, whiteness) * smoothstep(0.36, 0.76, luma)

      // Replace white baked glare with fresh natural San Marzano tomato pulp (not dark maroon)
      if (glare > 0) {
        r = r * (1 - glare * 0.90) + 0.78 * (glare * 0.90)
        g = g * (1 - glare * 0.94) + 0.16 * (glare * 0.94)
        b = b * (1 - glare * 0.94) + 0.10 * (glare * 0.94)
      }

      // Authentic fresh bright-rich San Marzano tomato red (original, appetizing, never dark or pale pink)
      if (!isSeed && !isHerb) {
        r = Math.pow(clamp01(r), 0.94) * 1.04
        g = Math.pow(clamp01(g), 1.08) * 0.92
        b = Math.pow(clamp01(b), 1.14) * 0.82
      }

      // Very gentle ladle-edge shading so outer rim stays vibrant tomato red
      const dist = Math.hypot(x - cx, y - cy) / maxR
      const rimAO = 1 - smoothstep(0.80, 1.0, dist) * 0.14
      r *= rimAO
      g *= rimAO
      b *= rimAO

      d[i] = Math.round(clamp01(r) * 255)
      d[i + 1] = Math.round(clamp01(g) * 255)
      d[i + 2] = Math.round(clamp01(b) * 255)

      // Height combines original pulp relief + gentle wet sheen lift
      heightArr[y * w + x] = clamp01(luma * 0.85 + glare * 0.25)

      // Real wet tomato roughness:
      // - Former glare/oil pockets: glossy wet sheen (0.20)
      // - Crushed tomato pulp: damp cooked puree (0.44 - 0.56)
      // - Tiny herb flakes: matte (0.82)
      let rough = 0.52 - glare * 0.32 - smoothstep(0.45, 0.20, luma) * 0.08
      if (isHerb) rough = 0.82
      if (isSeed) rough = 0.42
      const rv = Math.round(clamp01(rough) * 255)
      rd[i] = rv
      rd[i + 1] = rv
      rd[i + 2] = rv
      rd[i + 3] = 255
    }
  }

  outCtx.putImageData(imgData, 0, 0)
  roughCtx.putImageData(roughImg, 0, 0)
  writeNormalFromHeight(heightArr, w, h, 2.75, false, normC)

  textures.sauceMap.needsUpdate = true
  textures.sauceNormal.needsUpdate = true
  textures.sauceRoughness.needsUpdate = true
}

/**
 * Process the real melted fior di latte mozzarella photo:
 * Gently pulls harsh pure-white baked highlights down to warm creamy dairy ivory
 * so real 3D specular reflections shape molten dimples and caramelized cheese blisters.
 */
function buildCheeseFromPhoto(img: HTMLImageElement, textures: PizzaTextureSet) {
  const outC = textures.cheeseMap.image as HTMLCanvasElement
  const normC = textures.cheeseNormal.image as HTMLCanvasElement
  const roughC = textures.cheeseRoughness.image as HTMLCanvasElement
  const w = outC.width
  const h = outC.height

  const outCtx = outC.getContext("2d")!
  const roughCtx = roughC.getContext("2d")!
  outCtx.drawImage(img, 0, 0, w, h)

  const imgData = outCtx.getImageData(0, 0, w, h)
  const roughImg = roughCtx.createImageData(w, h)
  const d = imgData.data
  const rd = roughImg.data
  const heightArr = new Float32Array(w * h)

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4
      let r = d[i] / 255
      let g = d[i + 1] / 255
      let b = d[i + 2] / 255

      const luma = 0.299 * r + 0.587 * g + 0.114 * b
      const isBlister = r - b > 0.26 && g < 0.72

      // Warm oven-baked creamy fior di latte (eliminates stark paper-white blobs)
      r = Math.pow(clamp01(r), 1.24) * 0.78
      g = Math.pow(clamp01(g), 1.28) * 0.71
      b = Math.pow(clamp01(b), 1.40) * 0.58

      d[i] = Math.round(clamp01(r) * 255)
      d[i + 1] = Math.round(clamp01(g) * 255)
      d[i + 2] = Math.round(clamp01(b) * 255)

      heightArr[y * w + x] = luma

      // Molten cheese roughness: smooth glossy milkfat ridges (0.28..0.38), soft matte valleys (0.54)
      let rough = 0.54 - smoothstep(0.55, 0.94, luma) * 0.22
      if (isBlister) rough = 0.26
      const rv = Math.round(clamp01(rough) * 255)
      rd[i] = rv
      rd[i + 1] = rv
      rd[i + 2] = rv
      rd[i + 3] = 255
    }
  }

  outCtx.putImageData(imgData, 0, 0)
  roughCtx.putImageData(roughImg, 0, 0)
  writeNormalFromHeight(heightArr, w, h, 2.0, true, normC)

  textures.cheeseMap.needsUpdate = true
  textures.cheeseNormal.needsUpdate = true
  textures.cheeseRoughness.needsUpdate = true
}

/**
 * Orient the diagonal photographic basil leaf cutout straight (stem bottom, tip top)
 * and generate rich vein-driven normal & waxy cuticle roughness maps.
 */
function buildBasilFromPhoto(img: HTMLImageElement, textures: PizzaTextureSet) {
  const outC = textures.basilMap.image as HTMLCanvasElement
  const normC = textures.basilNormal.image as HTMLCanvasElement
  const roughC = textures.basilRoughness.image as HTMLCanvasElement
  const s = outC.width

  const outCtx = outC.getContext("2d")!
  const roughCtx = roughC.getContext("2d")!
  outCtx.save()
  outCtx.clearRect(0, 0, s, s)
  outCtx.translate(s * 0.5, s * 0.5)
  // Align stem (bottom-left) -> bottom-center, tip (top-right) -> top-center
  outCtx.rotate(-0.82)
  outCtx.filter = "saturate(1.18) brightness(0.66) contrast(1.24)"
  const drawW = s * 0.88
  const drawH = drawW * (img.naturalHeight / Math.max(1, img.naturalWidth))
  outCtx.drawImage(img, -drawW * 0.5, -drawH * 0.5, drawW, drawH)
  outCtx.filter = "none"

  // Deep garden-emerald richness strictly inside alpha mask
  outCtx.globalCompositeOperation = "source-atop"
  outCtx.fillStyle = "rgba(14, 42, 10, 0.24)"
  outCtx.fillRect(-s, -s, s * 2, s * 2)
  outCtx.globalCompositeOperation = "source-over"
  outCtx.restore()

  const imgData = outCtx.getImageData(0, 0, s, s)
  const roughImg = roughCtx.createImageData(s, s)
  const d = imgData.data
  const rd = roughImg.data
  const heightArr = new Float32Array(s * s)

  for (let y = 0; y < s; y++) {
    for (let x = 0; x < s; x++) {
      const i = (y * s + x) * 4
      const a = d[i + 3] / 255
      const luma = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255
      heightArr[y * s + x] = a > 0.15 ? luma : 0.45

      // Waxy botanical leaf cuticle: crisp droplets & raised pads (0.34), recessed veins (0.58)
      const rough = a > 0.15 ? clamp01(0.56 - smoothstep(0.28, 0.72, luma) * 0.22) : 0.55
      const rv = Math.round(rough * 255)
      rd[i] = rv
      rd[i + 1] = rv
      rd[i + 2] = rv
      rd[i + 3] = 255
    }
  }

  roughCtx.putImageData(roughImg, 0, 0)
  writeNormalFromHeight(heightArr, s, s, 2.2, false, normC)

  textures.basilMap.needsUpdate = true
  textures.basilNormal.needsUpdate = true
  textures.basilRoughness.needsUpdate = true
}

/**
 * Hydrate all 4 ingredient PBR stacks asynchronously from real photographs.
 */
export function hydratePizzaTextures(
  textures: PizzaTextureSet,
  urls: PizzaTextureUrls,
  isCancelled: () => boolean
) {
  loadImage(urls.dough)
    .then((img) => {
      if (!isCancelled()) buildPolarDoughFromPhoto(img, textures)
    })
    .catch(() => {})

  loadImage(urls.sauce)
    .then((img) => {
      if (!isCancelled()) buildSauceFromPhoto(img, textures)
    })
    .catch(() => {})

  loadImage(urls.cheese)
    .then((img) => {
      if (!isCancelled()) buildCheeseFromPhoto(img, textures)
    })
    .catch(() => {})

  loadImage(urls.basil)
    .then((img) => {
      if (!isCancelled()) buildBasilFromPhoto(img, textures)
    })
    .catch(() => {})
}
