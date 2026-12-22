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
  doughBump: THREE.CanvasTexture
  sauceMap: THREE.CanvasTexture
  sauceBump: THREE.CanvasTexture
  cheeseMap: THREE.CanvasTexture
  cheeseBump: THREE.CanvasTexture
  basilMap: THREE.CanvasTexture
  basilBump: THREE.CanvasTexture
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

/** Generate high-contrast procedural fallback textures ready on frame 1 (zero flash, zero 404). */
export function createPizzaTextures(maxAnisotropy: number): PizzaTextureSet {
  const aniso = Math.max(1, maxAnisotropy)
  const rng = createRng(1734)

  // 1. RICH GOLDEN-BROWN BLISTERED DOUGH & CORNICIONE
  const dSize = 512
  const doughCanvas = document.createElement("canvas")
  doughCanvas.width = dSize
  doughCanvas.height = dSize
  const dCtx = doughCanvas.getContext("2d")!

  const doughBumpCanvas = document.createElement("canvas")
  doughBumpCanvas.width = dSize
  doughBumpCanvas.height = dSize
  const dbCtx = doughBumpCanvas.getContext("2d")!

  const cx = dSize / 2
  const cy = dSize / 2
  const radGrad = dCtx.createRadialGradient(cx, cy, dSize * 0.08, cx, cy, dSize * 0.5)
  radGrad.addColorStop(0, "#c8924d")
  radGrad.addColorStop(0.62, "#bc7e38")
  radGrad.addColorStop(0.82, "#9c5c22")
  radGrad.addColorStop(0.94, "#7a4014")
  radGrad.addColorStop(1, "#54260b")
  dCtx.fillStyle = radGrad
  dCtx.fillRect(0, 0, dSize, dSize)

  dbCtx.fillStyle = "#808080"
  dbCtx.fillRect(0, 0, dSize, dSize)

  for (let i = 0; i < 420; i++) {
    const angle = rng() * Math.PI * 2
    const dist = Math.sqrt(rng()) * dSize * 0.49
    const x = cx + Math.cos(angle) * dist
    const y = cy + Math.sin(angle) * dist
    const r = 3 + rng() * 14
    const light = rng() > 0.5

    dCtx.beginPath()
    dCtx.arc(x, y, r, 0, Math.PI * 2)
    dCtx.fillStyle = light
      ? `rgba(224, 184, 122, ${0.12 + rng() * 0.14})`
      : `rgba(88, 42, 12, ${0.16 + rng() * 0.2})`
    dCtx.fill()

    dbCtx.beginPath()
    dbCtx.arc(x, y, r * 0.9, 0, Math.PI * 2)
    const bv = light ? 165 + Math.floor(rng() * 55) : 78 - Math.floor(rng() * 32)
    dbCtx.fillStyle = `rgba(${bv},${bv},${bv},0.4)`
    dbCtx.fill()
  }

  // Intense authentic Neapolitan leopard-spotted oven char
  for (let i = 0; i < 240; i++) {
    const angle = rng() * Math.PI * 2
    const dist = dSize * (0.33 + rng() * 0.16)
    const x = cx + Math.cos(angle) * dist
    const y = cy + Math.sin(angle) * dist
    const rx = 2.5 + rng() * 12
    const ry = 2 + rng() * 9
    const rot = rng() * Math.PI

    dCtx.save()
    dCtx.translate(x, y)
    dCtx.rotate(rot)
    const g = dCtx.createRadialGradient(0, 0, 0.5, 0, 0, rx)
    const darkAlpha = 0.68 + rng() * 0.3
    g.addColorStop(0, `rgba(18, 9, 5, ${darkAlpha})`)
    g.addColorStop(0.55, `rgba(52, 22, 8, ${darkAlpha * 0.78})`)
    g.addColorStop(1, "rgba(102, 46, 14, 0)")
    dCtx.fillStyle = g
    dCtx.scale(1, ry / rx)
    dCtx.beginPath()
    dCtx.arc(0, 0, rx, 0, Math.PI * 2)
    dCtx.fill()
    dCtx.restore()

    dbCtx.beginPath()
    dbCtx.arc(x, y, rx * 0.78, 0, Math.PI * 2)
    dbCtx.fillStyle = "rgba(242,242,242,0.52)"
    dbCtx.fill()
  }

  // 2. DEEP RUBY-RED SAN MARZANO DOP SAUCE
  const sSize = 512
  const sauceCanvas = document.createElement("canvas")
  sauceCanvas.width = sSize
  sauceCanvas.height = sSize
  const sCtx = sauceCanvas.getContext("2d")!

  const sauceBumpCanvas = document.createElement("canvas")
  sauceBumpCanvas.width = sSize
  sauceBumpCanvas.height = sSize
  const sbCtx = sauceBumpCanvas.getContext("2d")!

  const sGrad = sCtx.createRadialGradient(cx, cy, 12, cx, cy, sSize * 0.5)
  sGrad.addColorStop(0, "#b80d0b")
  sGrad.addColorStop(0.62, "#8f0708")
  sGrad.addColorStop(1, "#570304")
  sCtx.fillStyle = sGrad
  sCtx.fillRect(0, 0, sSize, sSize)

  sbCtx.fillStyle = "#7e7e7e"
  sbCtx.fillRect(0, 0, sSize, sSize)

  for (let i = 0; i < 540; i++) {
    const angle = rng() * Math.PI * 2
    const dist = Math.sqrt(rng()) * sSize * 0.49
    const x = cx + Math.cos(angle) * dist
    const y = cy + Math.sin(angle) * dist
    const r = 3 + rng() * 17
    const bright = rng() > 0.5
    sCtx.beginPath()
    sCtx.arc(x, y, r, 0, Math.PI * 2)
    sCtx.fillStyle = bright
      ? `rgba(204, 24, 16, ${0.24 + rng() * 0.28})`
      : `rgba(74, 4, 5, ${0.28 + rng() * 0.3})`
    sCtx.fill()

    const bv = bright ? 175 + Math.floor(rng() * 65) : 55 + Math.floor(rng() * 35)
    sbCtx.beginPath()
    sbCtx.arc(x, y, r * 0.85, 0, Math.PI * 2)
    sbCtx.fillStyle = `rgba(${bv},${bv},${bv},0.46)`
    sbCtx.fill()
  }

  // Tomato seeds & torn herbs
  for (let i = 0; i < 160; i++) {
    const angle = rng() * Math.PI * 2
    const dist = Math.sqrt(rng()) * sSize * 0.45
    const x = cx + Math.cos(angle) * dist
    const y = cy + Math.sin(angle) * dist
    sCtx.save()
    sCtx.translate(x, y)
    sCtx.rotate(rng() * Math.PI * 2)
    sCtx.fillStyle = rng() > 0.24 ? "rgba(232, 174, 78, 0.72)" : "rgba(24, 58, 18, 0.76)"
    sCtx.beginPath()
    sCtx.ellipse(0, 0, 2.5, 1.2, 0, 0, Math.PI * 2)
    sCtx.fill()
    sCtx.restore()
  }

  // 3. WARM CREAMY FIOR DI LATTE MOZZARELLA
  const cSize = 256
  const cheeseCanvas = document.createElement("canvas")
  cheeseCanvas.width = cSize
  cheeseCanvas.height = cSize
  const cCtx = cheeseCanvas.getContext("2d")!

  const cheeseBumpCanvas = document.createElement("canvas")
  cheeseBumpCanvas.width = cSize
  cheeseBumpCanvas.height = cSize
  const cbCtx = cheeseBumpCanvas.getContext("2d")!

  cCtx.fillStyle = "#efe0c4"
  cCtx.fillRect(0, 0, cSize, cSize)
  cbCtx.fillStyle = "#848484"
  cbCtx.fillRect(0, 0, cSize, cSize)

  for (let i = 0; i < 120; i++) {
    const x = rng() * cSize
    const y = rng() * cSize
    const r = 4 + rng() * 19
    const toasted = rng() > 0.76
    cCtx.beginPath()
    cCtx.arc(x, y, r, 0, Math.PI * 2)
    cCtx.fillStyle = toasted
      ? `rgba(182, 118, 46, ${0.22 + rng() * 0.28})`
      : `rgba(255, 246, 224, ${0.24 + rng() * 0.26})`
    cCtx.fill()

    const bv = toasted ? 96 : 162 + Math.floor(rng() * 44)
    cbCtx.beginPath()
    cbCtx.arc(x, y, r * 0.8, 0, Math.PI * 2)
    cbCtx.fillStyle = `rgba(${bv},${bv},${bv},0.34)`
    cbCtx.fill()
  }

  // 4. DEEP EMERALD ITALIAN SWEET BASIL LEAF
  const bSize = 256
  const basilCanvas = document.createElement("canvas")
  basilCanvas.width = bSize
  basilCanvas.height = bSize
  const bCtx = basilCanvas.getContext("2d")!

  const basilBumpCanvas = document.createElement("canvas")
  basilBumpCanvas.width = bSize
  basilBumpCanvas.height = bSize
  const bbCtx = basilBumpCanvas.getContext("2d")!

  const bGrad = bCtx.createLinearGradient(0, 0, bSize, bSize)
  bGrad.addColorStop(0, "#2f8f32")
  bGrad.addColorStop(0.5, "#196623")
  bGrad.addColorStop(1, "#0b3812")
  bCtx.fillStyle = bGrad
  bCtx.fillRect(0, 0, bSize, bSize)

  bbCtx.fillStyle = "#808080"
  bbCtx.fillRect(0, 0, bSize, bSize)

  bCtx.strokeStyle = "rgba(112, 198, 86, 0.65)"
  bCtx.lineWidth = 4
  bCtx.beginPath()
  bCtx.moveTo(bSize * 0.5, 0)
  bCtx.lineTo(bSize * 0.5, bSize)
  bCtx.stroke()

  bbCtx.strokeStyle = "#e0e0e0"
  bbCtx.lineWidth = 5
  bbCtx.beginPath()
  bbCtx.moveTo(bSize * 0.5, 0)
  bbCtx.lineTo(bSize * 0.5, bSize)
  bbCtx.stroke()

  for (let i = 1; i <= 6; i++) {
    const y0 = (i / 7) * bSize
    for (const dir of [-1, 1]) {
      bCtx.strokeStyle = "rgba(104, 190, 78, 0.42)"
      bCtx.lineWidth = 2
      bCtx.beginPath()
      bCtx.moveTo(bSize * 0.5, y0)
      bCtx.quadraticCurveTo(
        bSize * 0.5 + dir * bSize * 0.22,
        y0 - 12,
        bSize * 0.5 + dir * bSize * 0.46,
        y0 - 34
      )
      bCtx.stroke()

      bbCtx.strokeStyle = "#c8c8c8"
      bbCtx.lineWidth = 3
      bbCtx.beginPath()
      bbCtx.moveTo(bSize * 0.5, y0)
      bbCtx.quadraticCurveTo(
        bSize * 0.5 + dir * bSize * 0.22,
        y0 - 12,
        bSize * 0.5 + dir * bSize * 0.46,
        y0 - 34
      )
      bbCtx.stroke()
    }
  }

  // 5. SOFT RADIAL CONTACT SHADOW (zero hard box edge)
  const shSize = 256
  const shadowCanvas = document.createElement("canvas")
  shadowCanvas.width = shSize
  shadowCanvas.height = shSize
  const shCtx = shadowCanvas.getContext("2d")!
  const shGrad = shCtx.createRadialGradient(
    shSize / 2,
    shSize / 2,
    12,
    shSize / 2,
    shSize / 2,
    shSize * 0.48
  )
  shGrad.addColorStop(0, "rgba(32, 0, 5, 0.68)")
  shGrad.addColorStop(0.55, "rgba(32, 0, 5, 0.30)")
  shGrad.addColorStop(1, "rgba(32, 0, 5, 0)")
  shCtx.fillStyle = shGrad
  shCtx.fillRect(0, 0, shSize, shSize)

  const doughMap = finalizeTexture(doughCanvas, true, aniso)
  const doughBump = finalizeTexture(doughBumpCanvas, false, aniso)
  const sauceMap = finalizeTexture(sauceCanvas, true, aniso)
  const sauceBump = finalizeTexture(sauceBumpCanvas, false, aniso)
  const cheeseMap = finalizeTexture(cheeseCanvas, true, aniso, true)
  const cheeseBump = finalizeTexture(cheeseBumpCanvas, false, aniso, true)
  const basilMap = finalizeTexture(basilCanvas, true, aniso)
  const basilBump = finalizeTexture(basilBumpCanvas, false, aniso)

  const shadowMap = new THREE.CanvasTexture(shadowCanvas)
  shadowMap.colorSpace = THREE.SRGBColorSpace
  shadowMap.needsUpdate = true

  return {
    doughMap,
    doughBump,
    sauceMap,
    sauceBump,
    cheeseMap,
    cheeseBump,
    basilMap,
    basilBump,
    shadowMap,
    dispose() {
      doughMap.dispose()
      doughBump.dispose()
      sauceMap.dispose()
      sauceBump.dispose()
      cheeseMap.dispose()
      cheeseBump.dispose()
      basilMap.dispose()
      basilBump.dispose()
      shadowMap.dispose()
    },
  }
}

/**
 * Load real Margherita photography & basil leaf cutout artwork and bake
 * rich, high-contrast photo-derived albedo + linear bump maps directly onto
 * the live procedural CanvasTexture slots (zero extra material swaps, zero flash).
 */
export function hydrateMargheritaPhotoTextures(
  textures: PizzaTextureSet,
  pizzaPhotoSrc: string,
  basilPhotoSrc: string,
  isCancelled: () => boolean
) {
  const pizzaImg = new Image()
  pizzaImg.decoding = "async"
  pizzaImg.referrerPolicy = "no-referrer"
  pizzaImg.onload = () => {
    if (isCancelled() || !pizzaImg.naturalWidth) return
    const pw = pizzaImg.naturalWidth
    const ph = pizzaImg.naturalHeight
    const side = Math.min(pw, ph)
    const sx = (pw - side) * 0.5
    const sy = (ph - side) * 0.5

    // 1. REAL PHOTO DOUGH & CORNICIONE MAP (full top-down Margherita pie gives real blistered leopard crust rim)
    const dCanvas = textures.doughMap.image as HTMLCanvasElement
    const dCtx = dCanvas.getContext("2d")
    const dbCanvas = textures.doughBump.image as HTMLCanvasElement
    const dbCtx = dbCanvas.getContext("2d")
    if (dCtx && dbCtx) {
      const s = dCanvas.width
      dCtx.save()
      dCtx.clearRect(0, 0, s, s)
      // Slightly zoom so the real charred outer crust hugs the LatheGeometry rim seamlessly
      const cropPad = side * 0.065
      dCtx.filter = "contrast(1.18) saturate(1.16) brightness(0.92)"
      dCtx.drawImage(pizzaImg, sx + cropPad, sy + cropPad, side - cropPad * 2, side - cropPad * 2, 0, 0, s, s)
      dCtx.filter = "none"

      // Warm golden baked inner-base tone so when layers explode, the dough floor looks freshly baked & clean
      const floorGrad = dCtx.createRadialGradient(s / 2, s / 2, s * 0.05, s / 2, s / 2, s * 0.36)
      floorGrad.addColorStop(0, "rgba(186, 118, 52, 0.72)")
      floorGrad.addColorStop(0.68, "rgba(176, 102, 42, 0.52)")
      floorGrad.addColorStop(1, "rgba(176, 102, 42, 0)")
      dCtx.fillStyle = floorGrad
      dCtx.fillRect(0, 0, s, s)
      dCtx.restore()

      // Derive high-relief bump from luminance of photo crust
      const imgData = dCtx.getImageData(0, 0, s, s)
      const bData = dbCtx.createImageData(s, s)
      const d = imgData.data
      const b = bData.data
      for (let i = 0; i < d.length; i += 4) {
        const lum = d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114
        // Invert dark blister spots slightly for realistic puffed char relief
        const v = Math.min(255, Math.max(0, 255 - lum * 0.75 + 48))
        b[i] = v
        b[i + 1] = v
        b[i + 2] = v
        b[i + 3] = 255
      }
      dbCtx.putImageData(bData, 0, 0)
      textures.doughMap.needsUpdate = true
      textures.doughBump.needsUpdate = true
    }

    // 2. REAL PHOTO SAN MARZANO SAUCE MAP (tight inner crop + rich ruby saturation grade)
    const sCanvas = textures.sauceMap.image as HTMLCanvasElement
    const sCtx = sCanvas.getContext("2d")
    const sbCanvas = textures.sauceBump.image as HTMLCanvasElement
    const sbCtx = sbCanvas.getContext("2d")
    if (sCtx && sbCtx) {
      const s = sCanvas.width
      sCtx.save()
      sCtx.clearRect(0, 0, s, s)
      const cropPad = side * 0.18
      sCtx.filter = "contrast(1.26) saturate(1.42) brightness(0.84)"
      sCtx.drawImage(pizzaImg, sx + cropPad, sy + cropPad, side - cropPad * 2, side - cropPad * 2, 0, 0, s, s)
      sCtx.filter = "none"

      // Blend deep ruby crushed tomato wash softly to unify any bright mozzarella pixels into juicy sauce
      sCtx.globalCompositeOperation = "multiply"
      const ruby = sCtx.createRadialGradient(s / 2, s / 2, s * 0.05, s / 2, s / 2, s * 0.52)
      ruby.addColorStop(0, "rgba(210, 26, 20, 0.92)")
      ruby.addColorStop(0.75, "rgba(182, 16, 14, 0.96)")
      ruby.addColorStop(1, "rgba(120, 6, 8, 1)")
      sCtx.fillStyle = ruby
      sCtx.fillRect(0, 0, s, s)
      sCtx.globalCompositeOperation = "source-over"
      sCtx.restore()

      const imgData = sCtx.getImageData(0, 0, s, s)
      const bData = sbCtx.createImageData(s, s)
      const d = imgData.data
      const b = bData.data
      for (let i = 0; i < d.length; i += 4) {
        const lum = d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114
        const v = Math.min(255, Math.max(0, lum * 2.1 + 32))
        b[i] = v
        b[i + 1] = v
        b[i + 2] = v
        b[i + 3] = 255
      }
      sbCtx.putImageData(bData, 0, 0)
      textures.sauceMap.needsUpdate = true
      textures.sauceBump.needsUpdate = true
    }

    // 3. REAL PHOTO FIOR DI LATTE MOZZARELLA TEXTURE (creamy golden patch sampled from pie center)
    const cCanvas = textures.cheeseMap.image as HTMLCanvasElement
    const cCtx = cCanvas.getContext("2d")
    const cbCanvas = textures.cheeseBump.image as HTMLCanvasElement
    const cbCtx = cbCanvas.getContext("2d")
    if (cCtx && cbCtx) {
      const s = cCanvas.width
      cCtx.save()
      cCtx.clearRect(0, 0, s, s)
      const patch = side * 0.24
      cCtx.filter = "contrast(1.12) saturate(0.82) brightness(1.06)"
      cCtx.drawImage(pizzaImg, sx + side * 0.36, sy + side * 0.36, patch, patch, 0, 0, s, s)
      cCtx.filter = "none"
      // Warm creamy milk veil so every medallion stays unmistakably rich melted mozzarella
      cCtx.fillStyle = "rgba(252, 240, 214, 0.52)"
      cCtx.fillRect(0, 0, s, s)
      // Subtle toasted golden oven spots
      const rng = createRng(99)
      for (let i = 0; i < 40; i++) {
        const rx = rng() * s
        const ry = rng() * s
        const rr = 3 + rng() * 14
        const g = cCtx.createRadialGradient(rx, ry, 0.5, rx, ry, rr)
        g.addColorStop(0, `rgba(196, 128, 44, ${0.28 + rng() * 0.22})`)
        g.addColorStop(1, "rgba(196, 128, 44, 0)")
        cCtx.fillStyle = g
        cCtx.beginPath()
        cCtx.arc(rx, ry, rr, 0, Math.PI * 2)
        cCtx.fill()
      }
      cCtx.restore()

      const imgData = cCtx.getImageData(0, 0, s, s)
      const bData = cbCtx.createImageData(s, s)
      const d = imgData.data
      const b = bData.data
      for (let i = 0; i < d.length; i += 4) {
        const lum = d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114
        const v = Math.min(255, Math.max(0, lum))
        b[i] = v
        b[i + 1] = v
        b[i + 2] = v
        b[i + 3] = 255
      }
      cbCtx.putImageData(bData, 0, 0)
      textures.cheeseMap.needsUpdate = true
      textures.cheeseBump.needsUpdate = true
    }
  }
  pizzaImg.src = pizzaPhotoSrc

  // 4. REAL PHOTO BASIL LEAF CUTOUT TEXTURE
  const basilImg = new Image()
  basilImg.decoding = "async"
  basilImg.referrerPolicy = "no-referrer"
  basilImg.onload = () => {
    if (isCancelled() || !basilImg.naturalWidth) return
    const bCanvas = textures.basilMap.image as HTMLCanvasElement
    const bCtx = bCanvas.getContext("2d")
    const bbCanvas = textures.basilBump.image as HTMLCanvasElement
    const bbCtx = bbCanvas.getContext("2d")
    if (bCtx && bbCtx) {
      const s = bCanvas.width
      // Fill base with rich deep basil green first so transparent cutout edges blend naturally
      bCtx.save()
      bCtx.fillStyle = "#175e21"
      bCtx.fillRect(0, 0, s, s)
      bCtx.filter = "contrast(1.16) saturate(1.25) brightness(0.92)"
      bCtx.drawImage(basilImg, -s * 0.12, -s * 0.12, s * 1.24, s * 1.24)
      bCtx.filter = "none"
      bCtx.restore()

      const imgData = bCtx.getImageData(0, 0, s, s)
      const bData = bbCtx.createImageData(s, s)
      const d = imgData.data
      const b = bData.data
      for (let i = 0; i < d.length; i += 4) {
        const lum = d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114
        const v = Math.min(255, Math.max(0, lum * 1.45))
        b[i] = v
        b[i + 1] = v
        b[i + 2] = v
        b[i + 3] = 255
      }
      bbCtx.putImageData(bData, 0, 0)
      textures.basilMap.needsUpdate = true
      textures.basilBump.needsUpdate = true
    }
  }
  basilImg.src = basilPhotoSrc
}
