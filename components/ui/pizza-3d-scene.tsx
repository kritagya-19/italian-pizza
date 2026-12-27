"use client"

import * as React from "react"
import * as THREE from "three"
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js"
import { createPizzaTextures, hydratePizzaTextures } from "./pizza-3d-textures"

export type Pizza3DSceneProps = {
  scrollProgressRef: React.MutableRefObject<number>
  fallbackImage?: string
  className?: string
}

const TEXTURE_URLS = {
  dough: "/src/assets/images/tex_pizza_dough_1797920182398.jpg",
  sauce: "/src/assets/images/tex_san_marzano_sauce_1797920180948.jpg",
  cheese: "/src/assets/images/tex_mozzarella_melted_1797920182494.jpg",
  basil: "/src/assets/images/garnish_basil_leaf.png",
}

// Pre-allocated math helpers (zero GC inside render loop)
const _color = new THREE.Color()

const CAMERA_FOV = 34
const HALF_FOV_RAD = THREE.MathUtils.degToRad(CAMERA_FOV * 0.5)
const TAN_HALF_FOV = Math.tan(HALF_FOV_RAD)

function smooth(a: number, b: number, x: number): number {
  const t = THREE.MathUtils.clamp((x - a) / Math.max(0.0001, b - a), 0, 1)
  return t * t * (3 - 2 * t)
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

/**
 * Hand-stretched Neapolitan dough + puffed airy cornicione with organic multi-harmonic
 * oven blisters and TRUE arc-length wrapped UVs matching the polar-unwrapped real dough photo.
 */
function buildDoughGeometry(): THREE.BufferGeometry {
  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0.001, -0.075),
    new THREE.Vector2(1.42, -0.072),
    new THREE.Vector2(1.86, -0.052),
    new THREE.Vector2(2.14, 0.016),
    new THREE.Vector2(2.33, 0.13),
    new THREE.Vector2(2.38, 0.25),
    new THREE.Vector2(2.31, 0.39),
    new THREE.Vector2(2.14, 0.47),
    new THREE.Vector2(1.92, 0.45),
    new THREE.Vector2(1.75, 0.31),
    new THREE.Vector2(1.64, 0.145),
    new THREE.Vector2(1.44, 0.088),
    new THREE.Vector2(0.001, 0.082),
  ]

  const arcLen: number[] = [0]
  for (let i = 1; i < profile.length; i++) {
    arcLen.push(arcLen[i - 1] + profile[i].distanceTo(profile[i - 1]))
  }
  const totalArc = Math.max(0.0001, arcLen[arcLen.length - 1])

  const segs = 128
  const geo = new THREE.LatheGeometry(profile, segs)
  const p = geo.attributes.position
  const uv = geo.attributes.uv
  const ringCount = profile.length

  for (let s = 0; s <= segs; s++) {
    const uFrac = s / segs
    for (let k = 0; k < ringCount; k++) {
      const idx = s * ringCount + k
      let x = p.getX(idx)
      let y = p.getY(idx)
      let z = p.getZ(idx)
      const r = Math.hypot(x, z)
      const ang = Math.atan2(z, x)

      // Subtle hand-stretched oval asymmetry + puffy air pockets along cornicione
      const rimMask = smooth(1.56, 2.02, r)
      const topMask = smooth(0.14, 0.42, y)
      const puffRadial =
        Math.sin(ang * 3 + 0.4) * 0.022 +
        Math.cos(ang * 6 - 0.8) * 0.018 +
        Math.sin(ang * 11 + 1.2) * 0.011 +
        Math.cos(ang * 17 - 0.3) * 0.006
      const puffHeight =
        (Math.sin(ang * 5 + 0.7) * 0.036 +
          Math.cos(ang * 8 - 0.5) * 0.028 +
          Math.sin(ang * 13 + 2.1) * 0.016) *
        rimMask *
        topMask

      // Gentle radial floor bubbles visible when exploded
      const floorMask = (1 - rimMask) * smooth(0.02, 0.08, y)
      const floorBubble =
        (Math.sin(x * 3.8 + 0.5) * Math.cos(z * 3.6 - 0.3) * 0.012 +
          Math.sin(r * 6.2) * 0.005) *
        floorMask

      const scaleR = 1 + puffRadial * rimMask
      x *= scaleR
      z *= scaleR
      y += puffHeight + floorBubble

      p.setXYZ(idx, x, y, z)
      // Align arc-length V with our polar-unwrapped dough strip
      uv.setXY(idx, uFrac, arcLen[k] / totalArc)
    }
  }
  geo.computeVertexNormals()
  geo.computeBoundingSphere()
  return geo
}

/** Smoothly beveled organic San Marzano crushed tomato passata disc with ladle-swirl relief. */
function buildSauceGeometry(): THREE.BufferGeometry {
  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0.001, -0.028),
    new THREE.Vector2(1.69, -0.028),
    new THREE.Vector2(1.78, -0.010),
    new THREE.Vector2(1.795, 0.012),
    new THREE.Vector2(1.75, 0.030),
    new THREE.Vector2(1.60, 0.038),
    new THREE.Vector2(0.001, 0.042),
  ]
  const geo = new THREE.LatheGeometry(profile, 96)
  const p = geo.attributes.position
  const uv = geo.attributes.uv
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i)
    let y = p.getY(i)
    let z = p.getZ(i)
    const r = Math.hypot(x, z)
    const ang = Math.atan2(z, x)
    const edge = smooth(1.18, 1.78, r)
    const wave =
      Math.sin(ang * 4 + 0.35) * 0.026 +
      Math.cos(ang * 7 - 0.8) * 0.018 +
      Math.sin(ang * 11 + 1.5) * 0.009
    x *= 1 + wave * edge
    z *= 1 + wave * edge

    if (y > 0) {
      // Concentric ladle-swirl ridge + natural crushed pulp undulation
      const swirl = Math.sin(r * 5.2 + ang * 0.5) * 0.007 + Math.sin(x * 3.1) * Math.cos(z * 2.9) * 0.011
      y += swirl * (1 - edge * 0.45)
    }

    p.setXYZ(i, x, y, z)
    uv.setXY(i, x / 3.72 + 0.5, z / 3.72 + 0.5)
  }
  geo.computeVertexNormals()
  geo.computeBoundingSphere()
  return geo
}

/**
 * Flat-organic melted fior di latte pool (ExtrudeGeometry with feathered rounded bevels)
 * and gently domed molten surface with properly scaled UVs for the real melted mozzarella photo.
 */
function buildMozzarellaPool(variant: number): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = []
  const count = 16
  const baseRx = variant === 0 ? 0.52 : variant === 1 ? 0.44 : variant === 2 ? 0.38 : 0.30
  const baseRy = variant === 0 ? 0.38 : variant === 1 ? 0.40 : variant === 2 ? 0.29 : 0.24
  const p1 = variant * 1.7 + 0.35
  const p2 = variant * 2.9 - 0.7

  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2
    const k =
      1 +
      Math.sin(a * 2 + p1) * 0.16 +
      Math.cos(a * 3 + p2) * 0.13 +
      Math.sin(a * 5 + variant) * 0.05
    pts.push(new THREE.Vector2(Math.cos(a) * baseRx * k, Math.sin(a) * baseRy * k))
  }

  const curve = new THREE.SplineCurve([...pts, pts[0]])
  const sampled = curve.getPoints(44)
  const shape = new THREE.Shape(sampled)

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.026,
    bevelSize: 0.045,
    bevelSegments: 6,
    curveSegments: 16,
  })
  geo.rotateX(-Math.PI / 2)

  // Gentle molten top-surface organic dimples + normalized world UVs so cheese photo maps crisp
  const p = geo.attributes.position
  const uv = geo.attributes.uv
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    let y = p.getY(i)
    const z = p.getZ(i)
    if (y > 0.01) {
      const distNorm = Math.hypot(x / baseRx, z / baseRy)
      const dome = Math.max(0, 1 - distNorm * distNorm) * 0.016
      const ripple = Math.sin(x * 7.2 + variant * 1.3) * Math.cos(z * 6.8 - variant) * 0.004
      y += dome + ripple
      p.setY(i, y)
    }
    uv.setXY(i, x * 0.85 + 0.5 + variant * 0.17, z * 0.85 + 0.5 - variant * 0.11)
  }

  geo.computeVertexNormals()
  geo.computeBoundingSphere()
  return geo
}

/**
 * Natural doubly-curved botanical basil leaf carrier (3 subtle curl variants).
 * Paired with our straightened photographic basil leaf cutout, vein normalMap & waxy roughnessMap.
 */
function buildBasilCardGeometry(variant: number): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(0.84, 0.96, 14, 16)
  const p = geo.attributes.position
  const foldSign = variant === 1 ? 1.25 : variant === 2 ? 0.85 : 1.0
  const tipDroop = variant === 2 ? 0.11 : variant === 1 ? 0.04 : 0.07
  const twistAmp = variant === 1 ? 0.06 : variant === 2 ? -0.05 : 0.02

  for (let i = 0; i < p.count; i++) {
    const ux = THREE.MathUtils.clamp(p.getX(i) / 0.42, -1, 1)
    const uy = THREE.MathUtils.clamp(p.getY(i) / 0.48, -1, 1)
    const v = THREE.MathUtils.clamp((uy + 1) * 0.5, 0, 1)
    const arch = Math.sin(v * Math.PI) * 0.105 - Math.pow(v, 1.8) * tipDroop
    const midribFold = Math.abs(ux) * 0.055 * foldSign
    const cup = ux * ux * 0.045
    const edgeWave = Math.sin(v * Math.PI * 3.0 + variant) * 0.012 * Math.abs(ux)
    const twist = ux * (v - 0.5) * twistAmp
    p.setXYZ(i, ux * 0.42, arch + midribFold + cup + edgeWave + twist, (v - 0.5) * 0.96)
  }
  geo.computeVertexNormals()
  geo.computeBoundingSphere()
  return geo
}

type LayerTargets = {
  doughY: number
  sauceY: number
  cheeseY: number
  basilY: number
  polar: number
  radius: number
  lookY: number
  spinSpeed: number
}

// Smooth 4-layer explode keyframes locked 1:1 to vertical Our Craft chapter stops (0.18 / 0.40 / 0.62 / 0.82 / 1.00)
const KEYFRAMES: { t: number; pose: LayerTargets }[] = [
  {
    t: 0.0,
    pose: {
      doughY: 0,
      sauceY: 0,
      cheeseY: 0,
      basilY: 0,
      polar: 0.44,
      radius: 7.4,
      lookY: 0.0,
      spinSpeed: 0.10,
    },
  },
  {
    // 01 Dough — low cornicione inspection angle highlighting airy blistered rim
    t: 0.18,
    pose: {
      doughY: -0.62,
      sauceY: 0.58,
      cheeseY: 1.30,
      basilY: 2.02,
      polar: 1.24,
      radius: 8.4,
      lookY: -0.02,
      spinSpeed: 0.12,
    },
  },
  {
    // 02 Sauce — mid-elevated split exposing velvety San Marzano crushed tomato disc
    t: 0.40,
    pose: {
      doughY: -1.04,
      sauceY: 0.08,
      cheeseY: 1.18,
      basilY: 1.98,
      polar: 0.90,
      radius: 8.2,
      lookY: 0.16,
      spinSpeed: 0.14,
    },
  },
  {
    // 03 Cheese — slightly overhead wide split spotlighting creamy fior di latte pools & oil sheen
    t: 0.62,
    pose: {
      doughY: -1.36,
      sauceY: -0.30,
      cheeseY: 0.72,
      basilY: 1.88,
      polar: 0.72,
      radius: 8.1,
      lookY: 0.34,
      spinSpeed: 0.16,
    },
  },
  {
    // 04 Fire — dramatic full exploded hero pose showcasing oven-blistered finish & lifted basil
    t: 0.82,
    pose: {
      doughY: -1.56,
      sauceY: -0.36,
      cheeseY: 0.76,
      basilY: 1.84,
      polar: 1.14,
      radius: 9.1,
      lookY: 0.14,
      spinSpeed: 0.21,
    },
  },
  {
    t: 1.0,
    pose: {
      doughY: 0,
      sauceY: 0,
      cheeseY: 0,
      basilY: 0,
      polar: 0.84,
      radius: 7.3,
      lookY: 0.04,
      spinSpeed: 0.12,
    },
  },
]

function getPoseFromScroll(rawP: number): LayerTargets {
  const p = THREE.MathUtils.clamp(rawP, 0, 1)
  let k0 = KEYFRAMES[0]
  let k1 = KEYFRAMES[KEYFRAMES.length - 1]
  for (let i = 0; i < KEYFRAMES.length - 1; i++) {
    if (p >= KEYFRAMES[i].t && p <= KEYFRAMES[i + 1].t) {
      k0 = KEYFRAMES[i]
      k1 = KEYFRAMES[i + 1]
      break
    }
  }
  const span = Math.max(0.0001, k1.t - k0.t)
  const s = smooth(0, 1, (p - k0.t) / span)
  return {
    doughY: lerp(k0.pose.doughY, k1.pose.doughY, s),
    sauceY: lerp(k0.pose.sauceY, k1.pose.sauceY, s),
    cheeseY: lerp(k0.pose.cheeseY, k1.pose.cheeseY, s),
    basilY: lerp(k0.pose.basilY, k1.pose.basilY, s),
    polar: lerp(k0.pose.polar, k1.pose.polar, s),
    radius: lerp(k0.pose.radius, k1.pose.radius, s),
    lookY: lerp(k0.pose.lookY, k1.pose.lookY, s),
    spinSpeed: lerp(k0.pose.spinSpeed, k1.pose.spinSpeed, s),
  }
}

export default function Pizza3DScene({
  scrollProgressRef,
  fallbackImage = "/src/assets/images/pizza_margherita_topdown_1797847361751.jpg",
  className,
}: Pizza3DSceneProps) {
  const mountRef = React.useRef<HTMLDivElement | null>(null)
  const [webglFailed, setWebglFailed] = React.useState(false)

  React.useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches

    // Detect software WebGL strictly for rendering cost (identical scene & lighting for all users)
    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement("canvas").getContext("webgl2")
        if (!probe) return true
        const ext = probe.getExtension("WEBGL_debug_renderer_info")
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER
        const gpu = String(probe.getParameter(param))
        probe.getExtension("WEBGL_lose_context")?.loseContext()
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu)
      } catch {
        return true
      }
    })()

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: "high-performance",
      })
    } catch {
      setWebglFailed(true)
      return
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 0.78
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2))
    renderer.shadowMap.enabled = !isSoftwareGl
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.setClearColor(0x000000, 0)

    const width = Math.max(1, mount.clientWidth)
    const height = Math.max(1, mount.clientHeight)
    renderer.domElement.style.display = "block"
    renderer.domElement.style.width = "100%"
    renderer.domElement.style.height = "100%"
    renderer.setSize(width, height, false)
    mount.appendChild(renderer.domElement)

    const onContextLost = (e: Event) => {
      e.preventDefault()
    }
    const onContextRestored = () => {
      setWebglFailed(false)
    }
    renderer.domElement.addEventListener("webglcontextlost", onContextLost)
    renderer.domElement.addEventListener("webglcontextrestored", onContextRestored)

    const scene = new THREE.Scene()

    // Studio Environment Reflection for authentic wet sauce, melted dairy, and basil cuticle catches
    const pmremGenerator = new THREE.PMREMGenerator(renderer)
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04)
    scene.environment = envRT.texture
    pmremGenerator.dispose()

    const camera = new THREE.PerspectiveCamera(CAMERA_FOV, width / height, 0.1, 60)
    camera.position.set(0, 6.2, 2.2)
    camera.lookAt(0, 0, 0)

    // Clean Natural Food-Photography Rig (balanced daylight key — true wheat dough, red sauce, creamy cheese)
    const hemi = new THREE.HemisphereLight(0xf5f0e8, 0x2a0408, 0.24)
    scene.add(hemi)

    const keyLight = new THREE.DirectionalLight(0xfff3e2, 1.56)
    keyLight.position.set(5.2, 5.4, 3.6)
    keyLight.castShadow = !isSoftwareGl
    keyLight.shadow.mapSize.set(isSoftwareGl ? 512 : 2048, isSoftwareGl ? 512 : 2048)
    keyLight.shadow.radius = 3.5
    keyLight.shadow.camera.near = 1
    keyLight.shadow.camera.far = 24
    keyLight.shadow.camera.left = -4.8
    keyLight.shadow.camera.right = 4.8
    keyLight.shadow.camera.top = 4.8
    keyLight.shadow.camera.bottom = -4.8
    keyLight.shadow.bias = -0.0004
    keyLight.shadow.normalBias = 0.02
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight(0xffdfbe, 0.56)
    rimLight.position.set(-4.4, 3.6, -4.8)
    scene.add(rimLight)

    const fillLight = new THREE.DirectionalLight(0xf4ece6, 0.16)
    fillLight.position.set(-4.6, 2.0, 4.4)
    scene.add(fillLight)

    const maxAniso = renderer.capabilities.getMaxAnisotropy()
    const textures = createPizzaTextures(maxAniso)
    let disposed = false
    hydratePizzaTextures(textures, TEXTURE_URLS, () => disposed)

    const geometries: THREE.BufferGeometry[] = []
    const materials: THREE.Material[] = []

    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g)
      return g
    }
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m)
      return m
    }

    // Master Pizza Assembly (positioned cleanly right of center while camera looks at x=0)
    const stageOffsetGroup = new THREE.Group()
    scene.add(stageOffsetGroup)

    const rootGroup = new THREE.Group()
    stageOffsetGroup.add(rootGroup)

    // Soft radial contact shadow plane beneath the crust
    const shadowGeo = trackGeo(new THREE.PlaneGeometry(6.9, 6.9))
    const shadowMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: textures.shadowMap,
        transparent: true,
        depthWrite: false,
        opacity: 0.62,
      })
    )
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat)
    shadowPlane.rotation.x = -Math.PI / 2
    shadowPlane.position.y = -0.56
    rootGroup.add(shadowPlane)

    // 1. WOOD-FIRED ARTISAN DOUGH & CORNICIONE (polar photo strip + Sobel normal + crisp matte roughnessMap)
    const doughGroup = new THREE.Group()
    const doughGeo = trackGeo(buildDoughGeometry())
    const doughMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: textures.doughMap,
        normalMap: textures.doughNormal,
        normalScale: new THREE.Vector2(1.4, 1.4),
        roughnessMap: textures.doughRoughness,
        roughness: 1.0,
        metalness: 0.0,
        envMapIntensity: 0.04,
      })
    )
    const doughMesh = new THREE.Mesh(doughGeo, doughMat)
    doughMesh.castShadow = !isSoftwareGl
    doughMesh.receiveShadow = !isSoftwareGl
    doughGroup.add(doughMesh)
    rootGroup.add(doughGroup)

    // 2. CRUSHED SAN MARZANO DOP SAUCE (deep ruby-brick pulp, veil-free wet roughnessMap)
    const sauceGroup = new THREE.Group()
    const sauceGeo = trackGeo(buildSauceGeometry())
    const sauceMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: textures.sauceMap,
        normalMap: textures.sauceNormal,
        normalScale: new THREE.Vector2(1.3, 1.3),
        roughnessMap: textures.sauceRoughness,
        roughness: 1.0,
        metalness: 0.0,
        envMapIntensity: 0.10,
      })
    )
    const sauceMesh = new THREE.Mesh(sauceGeo, sauceMat)
    sauceMesh.position.y = 0.13
    sauceMesh.castShadow = !isSoftwareGl
    sauceMesh.receiveShadow = !isSoftwareGl
    sauceGroup.add(sauceMesh)

    // Subtle organic extra-virgin olive oil sheen puddles (zero bright white box reflections)
    const oilGeo = trackGeo(new THREE.PlaneGeometry(0.42, 0.42))
    const oilMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x8f660a,
        alphaMap: textures.oilAlpha,
        transparent: true,
        opacity: 0.24,
        roughness: 0.16,
        metalness: 0.0,
        clearcoat: 0.25,
        clearcoatRoughness: 0.22,
        envMapIntensity: 0.24,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    )
    const oilPlacements = [
      { x: 0.42, z: -0.42, s: 1.15, rot: 0.4 },
      { x: -0.52, z: 0.26, s: 0.92, rot: 2.1 },
      { x: 0.28, z: 0.68, s: 0.85, rot: 1.2 },
      { x: -0.18, z: -0.66, s: 0.72, rot: 2.8 },
    ]
    oilPlacements.forEach((o) => {
      const puddle = new THREE.Mesh(oilGeo, oilMat)
      puddle.rotation.x = -Math.PI / 2
      puddle.rotation.z = o.rot
      puddle.position.set(o.x, 0.172, o.z)
      puddle.scale.setScalar(o.s)
      sauceGroup.add(puddle)
    })
    rootGroup.add(sauceGroup)

    // 3. MELTED FIOR DI LATTE MOZZARELLA POOLS (warm creamy ivory, zero white clearcoat haze)
    const cheeseGroup = new THREE.Group()
    const mozzGeos = [
      trackGeo(buildMozzarellaPool(0)),
      trackGeo(buildMozzarellaPool(1)),
      trackGeo(buildMozzarellaPool(2)),
      trackGeo(buildMozzarellaPool(3)),
    ]
    const mozzMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: textures.cheeseMap,
        normalMap: textures.cheeseNormal,
        normalScale: new THREE.Vector2(1.12, 1.12),
        roughnessMap: textures.cheeseRoughness,
        roughness: 1.0,
        metalness: 0.0,
        envMapIntensity: 0.08,
      })
    )
    const mozzPlacements: { x: number; z: number; sx: number; sz: number; rot: number; y: number; v: number }[] = [
      { x: 0.06, z: -0.04, sx: 1.06, sz: 0.94, rot: 0.4, y: 0.168, v: 0 },
      { x: 0.94, z: 0.24, sx: 0.92, sz: 0.88, rot: 1.5, y: 0.164, v: 1 },
      { x: 0.56, z: -0.84, sx: 0.90, sz: 1.02, rot: 2.3, y: 0.165, v: 2 },
      { x: -0.58, z: -0.90, sx: 0.98, sz: 0.86, rot: 0.9, y: 0.164, v: 1 },
      { x: -1.04, z: -0.04, sx: 0.90, sz: 0.94, rot: 2.8, y: 0.163, v: 0 },
      { x: -0.72, z: 0.82, sx: 0.94, sz: 0.88, rot: 1.8, y: 0.165, v: 2 },
      { x: 0.24, z: 1.02, sx: 0.92, sz: 0.84, rot: 0.6, y: 0.164, v: 0 },
      { x: 1.04, z: 0.72, sx: 0.78, sz: 0.82, rot: 2.5, y: 0.162, v: 3 },
      { x: -0.24, z: 0.46, sx: 0.76, sz: 0.78, rot: 1.1, y: 0.168, v: 3 },
      { x: 0.46, z: -0.34, sx: 0.70, sz: 0.68, rot: 1.9, y: 0.166, v: 3 },
    ]
    mozzPlacements.forEach((m, idx) => {
      const mat = idx % 3 === 0 ? mozzMat : trackMat(mozzMat.clone())
      if (idx % 3 === 0) {
        _color.setHex(0xe8d8bc)
        mat.color.copy(_color)
      } else if (idx % 3 === 1) {
        _color.setHex(0xf0e1c4)
        mat.color.copy(_color)
      } else {
        _color.setHex(0xd4ba8e)
        mat.color.copy(_color)
      }
      const piece = new THREE.Mesh(mozzGeos[m.v], mat)
      piece.position.set(m.x, m.y, m.z)
      piece.rotation.y = m.rot
      piece.scale.set(m.sx, 1, m.sz)
      piece.castShadow = !isSoftwareGl
      piece.receiveShadow = !isSoftwareGl
      cheeseGroup.add(piece)
    })
    rootGroup.add(cheeseGroup)

    // 4. FRESH SWEET BASIL LEAVES (deep lush garden-emerald cutout + vein normalMap, zero white haze)
    const basilGroup = new THREE.Group()
    const basilGeos = [
      trackGeo(buildBasilCardGeometry(0)),
      trackGeo(buildBasilCardGeometry(1)),
      trackGeo(buildBasilCardGeometry(2)),
    ]
    const basilMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: textures.basilMap,
        normalMap: textures.basilNormal,
        normalScale: new THREE.Vector2(1.22, 1.22),
        roughnessMap: textures.basilRoughness,
        roughness: 1.0,
        metalness: 0.0,
        alphaTest: 0.42,
        envMapIntensity: 0.06,
        side: THREE.DoubleSide,
      })
    )
    const basilPlacements: { x: number; z: number; rx: number; ry: number; rz: number; s: number; y: number; v: number }[] = [
      { x: 0.08, z: 0.04, rx: 0.14, ry: 0.35, rz: -0.06, s: 1.08, y: 0.232, v: 0 },
      { x: 0.86, z: -0.42, rx: -0.10, ry: 1.85, rz: 0.14, s: 0.90, y: 0.228, v: 1 },
      { x: -0.74, z: -0.52, rx: 0.14, ry: 2.75, rz: -0.10, s: 0.94, y: 0.230, v: 2 },
      { x: -0.86, z: 0.50, rx: -0.12, ry: -1.15, rz: 0.10, s: 0.86, y: 0.226, v: 1 },
      { x: 0.62, z: 0.74, rx: 0.10, ry: -0.42, rz: 0.12, s: 0.90, y: 0.229, v: 2 },
      { x: -0.12, z: -1.04, rx: -0.10, ry: 0.92, rz: -0.12, s: 0.84, y: 0.226, v: 0 },
      { x: 0.10, z: 0.94, rx: 0.14, ry: 2.18, rz: 0.10, s: 0.86, y: 0.228, v: 1 },
    ]
    const basilMeshes: THREE.Mesh[] = []
    basilPlacements.forEach((b) => {
      const leaf = new THREE.Mesh(basilGeos[b.v], basilMat)
      leaf.position.set(b.x, b.y, b.z)
      leaf.rotation.set(b.rx, b.ry, b.rz)
      leaf.scale.setScalar(b.s)
      leaf.castShadow = !isSoftwareGl
      leaf.receiveShadow = !isSoftwareGl
      basilGroup.add(leaf)
      basilMeshes.push(leaf)
    })
    rootGroup.add(basilGroup)

    if (!isSoftwareGl) {
      renderer.compile(scene, camera)
    }

    // Gentle pointer parallax
    let pointerX = 0
    let pointerY = 0
    let curPointerX = 0
    let curPointerY = 0
    const onPointerMove = (e: PointerEvent) => {
      const rect = mount.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      pointerX = THREE.MathUtils.clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1, 1)
      pointerY = THREE.MathUtils.clamp(((e.clientY - rect.top) / rect.height) * 2 - 1, -1, 1)
    }
    const onPointerLeave = () => {
      pointerX = 0
      pointerY = 0
    }
    window.addEventListener("pointermove", onPointerMove, { passive: true })
    mount.addEventListener("pointerleave", onPointerLeave)

    // rAF-deferred ResizeObserver with setSize(..., false)
    let lastW = width
    let lastH = height
    let lastDpr = renderer.getPixelRatio()
    let resizeRaf = 0
    const applyResize = () => {
      resizeRaf = 0
      if (disposed || !mount) return
      const w = Math.max(1, mount.clientWidth)
      const h = Math.max(1, mount.clientHeight)
      const dpr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2)
      if (w === lastW && h === lastH && dpr === lastDpr) return
      lastW = w
      lastH = h
      lastDpr = dpr
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setPixelRatio(dpr)
      renderer.setSize(w, h, false)
    }
    const ro = new ResizeObserver(() => {
      if (disposed || resizeRaf) return
      resizeRaf = requestAnimationFrame(applyResize)
    })
    ro.observe(mount)

    // Tight damped kinematic state locked smoothly to scroll timeline
    let dY = 0
    let sY = 0
    let cY = 0
    let bY = 0
    let curPolar = 0.44
    let curRadius = 7.4
    let curLookY = 0
    let curScrollSpin = 0
    let idleSpin = 0
    let elapsed = 0
    let lastTime = performance.now()
    let frameId = 0

    const updateFrame = (dt: number) => {
      elapsed += dt
      const p = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1)
      const target = getPoseFromScroll(p)

      const lambda = reducedMotion ? 24 : 8.8
      dY = THREE.MathUtils.damp(dY, target.doughY, lambda, dt)
      sY = THREE.MathUtils.damp(sY, target.sauceY, lambda, dt)
      cY = THREE.MathUtils.damp(cY, target.cheeseY, lambda, dt)
      bY = THREE.MathUtils.damp(bY, target.basilY, lambda, dt)
      curPolar = THREE.MathUtils.damp(curPolar, target.polar, 7.2, dt)
      curLookY = THREE.MathUtils.damp(curLookY, target.lookY, 7.2, dt)

      const desiredScrollSpin = reducedMotion ? 0 : p * Math.PI * 2.4
      curScrollSpin = THREE.MathUtils.damp(curScrollSpin, desiredScrollSpin, 7.0, dt)
      if (!reducedMotion) {
        idleSpin += dt * target.spinSpeed
      }

      const aspect = Math.max(0.5, lastW / Math.max(1, lastH))
      const isDesktopSplit = lastW >= 1024
      const fitWidthUnits = isDesktopSplit ? 10.6 : 6.0
      const fitHeightUnits = 5.9
      const minDistW = fitWidthUnits / (2 * TAN_HALF_FOV * aspect)
      const minDistH = fitHeightUnits / (2 * TAN_HALF_FOV)
      const desiredRadius = Math.max(target.radius, minDistW, minDistH)
      curRadius = THREE.MathUtils.damp(curRadius, desiredRadius, 7.2, dt)

      curPointerX = THREE.MathUtils.damp(curPointerX, pointerX, 4.0, dt)
      curPointerY = THREE.MathUtils.damp(curPointerY, pointerY, 4.0, dt)

      doughGroup.position.y = dY
      sauceGroup.position.y = sY
      cheeseGroup.position.y = cY
      basilGroup.position.y = bY

      shadowPlane.position.y = dY - 0.56
      shadowMat.opacity = THREE.MathUtils.clamp(0.62 - Math.abs(dY) * 0.14, 0.24, 0.64)

      rootGroup.rotation.y = curScrollSpin + idleSpin + curPointerX * 0.18
      rootGroup.rotation.x = curPointerY * 0.07

      basilMeshes.forEach((leaf, idx) => {
        const base = basilPlacements[idx]
        const wave = reducedMotion
          ? 0
          : Math.sin(elapsed * 1.35 + idx * 0.9) * 0.04 * Math.min(1, Math.max(0, bY))
        leaf.rotation.x = base.rx + wave
        leaf.position.y = base.y + wave * 0.4
      })

      // Camera stays centered at x=0; shift ONLY the pizza stage cleanly right (~72% from left on desktop)
      const visibleHalfW = curRadius * TAN_HALF_FOV * aspect
      const offsetX = isDesktopSplit ? Math.min(visibleHalfW * 0.44, visibleHalfW - 2.65) : 0
      stageOffsetGroup.position.set(Math.max(0, offsetX), 0, 0)

      const azim = Math.sin(elapsed * 0.16) * (reducedMotion ? 0 : 0.07)
      const sinP = Math.sin(curPolar)
      const cosP = Math.cos(curPolar)
      camera.position.set(
        Math.sin(azim) * sinP * curRadius,
        cosP * curRadius + curLookY,
        Math.cos(azim) * sinP * curRadius
      )
      camera.lookAt(0, curLookY, 0)
    }

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext
      if (gl && typeof gl.fenceSync === "function") {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
        gl.flush()
        const poll = () => {
          if (disposed) return
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS)
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5)
          } else {
            if (sync) gl.deleteSync(sync)
            frameId = window.setTimeout(cb, 80)
          }
        }
        frameId = window.setTimeout(poll, 5)
      } else {
        frameId = window.setTimeout(cb, 80)
      }
    }

    let isVisible = false

    function scheduleNext() {
      if (disposed || !isVisible) return
      if (isSoftwareGl) afterDraw(tick)
      else frameId = requestAnimationFrame(tick)
    }

    function tick() {
      if (disposed || !isVisible) return
      const now = performance.now()
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
      lastTime = now
      updateFrame(dt)
      renderer.render(scene, camera)
      scheduleNext()
    }

    function startLoop() {
      if (disposed || isVisible) return
      isVisible = true
      lastTime = performance.now()
      tick()
    }

    function stopLoop() {
      isVisible = false
      cancelAnimationFrame(frameId)
      clearTimeout(frameId)
    }

    // Only render WebGL when Our Craft is near or inside the viewport so Hero & Angled Showcase run at full 60fps
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (!entry) return
        if (entry.isIntersecting) startLoop()
        else stopLoop()
      },
      { rootMargin: "250px 0px 250px 0px", threshold: 0 }
    )
    io.observe(mount)

    // Paint one crisp initial frame immediately so first scroll entry has zero blank flash
    updateFrame(0.016)
    renderer.render(scene, camera)

    return () => {
      disposed = true
      stopLoop()
      io.disconnect()
      cancelAnimationFrame(resizeRaf)
      ro.disconnect()
      window.removeEventListener("pointermove", onPointerMove)
      mount.removeEventListener("pointerleave", onPointerLeave)
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost)
      renderer.domElement.removeEventListener("webglcontextrestored", onContextRestored)
      geometries.forEach((g) => g.dispose())
      materials.forEach((m) => m.dispose())
      textures.dispose()
      envRT.texture.dispose()
      envRT.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement)
      }
    }
  }, [scrollProgressRef])

  return (
    <div className={"relative w-full h-full " + (className ?? "")}>
      {webglFailed ? (
        <div className="w-full h-full flex items-center justify-center p-8 lg:justify-end lg:pr-[9vw]">
          <div className="w-full max-w-[440px] aspect-square rounded-full overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
            <img
              src={fallbackImage}
              alt="Neapolitan Margherita pizza"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover scale-[1.15]"
            />
          </div>
        </div>
      ) : (
        <div
          ref={mountRef}
          className="w-full h-full"
          aria-label="Interactive 3D exploding Neapolitan Margherita pizza"
        />
      )}
    </div>
  )
}
