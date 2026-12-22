"use client"

import * as React from "react"
import * as THREE from "three"
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js"
import { createPizzaTextures, hydrateIngredientTextures } from "./pizza-3d-textures"

export type Pizza3DSceneProps = {
  scrollProgressRef: React.MutableRefObject<number>
  fallbackImage?: string
  className?: string
}

const DOUGH_TEX_URL = "/src/assets/images/tex_pizza_dough_1797920182398.jpg"
const SAUCE_TEX_URL = "/src/assets/images/tex_san_marzano_sauce_1797920180948.jpg"
const CHEESE_TEX_URL = "/src/assets/images/tex_mozzarella_melted_1797920182494.jpg"
const BASIL_TEX_URL = "/src/assets/images/garnish_basil_leaf.png"

// Pre-allocated math helpers (zero GC inside render loop)
const _mat4 = new THREE.Matrix4()
const _pos = new THREE.Vector3()
const _quat = new THREE.Quaternion()
const _scale = new THREE.Vector3()
const _euler = new THREE.Euler()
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

/** Sculpted airy Neapolitan dough + blistered puffed cornicione with organic hand-stretched waves. */
function buildDoughGeometry(): THREE.BufferGeometry {
  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0.001, -0.09),
    new THREE.Vector2(1.48, -0.09),
    new THREE.Vector2(1.94, -0.06),
    new THREE.Vector2(2.26, 0.04),
    new THREE.Vector2(2.42, 0.19),
    new THREE.Vector2(2.40, 0.37),
    new THREE.Vector2(2.23, 0.49),
    new THREE.Vector2(1.98, 0.50),
    new THREE.Vector2(1.80, 0.37),
    new THREE.Vector2(1.68, 0.17),
    new THREE.Vector2(1.50, 0.10),
    new THREE.Vector2(0.001, 0.09),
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
    const rimMask = smooth(1.60, 2.12, r)
    const wobble =
      Math.sin(ang * 5 + 0.4) * 0.036 +
      Math.cos(ang * 9 - 1.1) * 0.022 +
      Math.sin(ang * 13 + 2.2) * 0.015
    const scaleR = 1 + wobble * rimMask
    x *= scaleR
    z *= scaleR
    if (y > 0.12) {
      y +=
        (Math.sin(ang * 7 + 0.8) * 0.036 +
          Math.cos(ang * 11 - 0.5) * 0.025 +
          Math.sin(ang * 19 + 0.2) * 0.014) *
        rimMask
    }
    p.setXYZ(i, x, y, z)
    // Planar top-down UVs matched cleanly inside our cropped dough-only photo texture
    uv.setXY(i, x / 5.02 + 0.5, z / 5.02 + 0.5)
  }
  geo.computeVertexNormals()
  geo.computeBoundingSphere()
  return geo
}

/** Organic slightly domed San Marzano tomato sauce disc tucked cleanly inside the crust well. */
function buildSauceGeometry(): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(1.80, 1.77, 0.085, 84, 1)
  const p = geo.attributes.position
  const uv = geo.attributes.uv
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i)
    let y = p.getY(i)
    let z = p.getZ(i)
    const r = Math.hypot(x, z)
    const ang = Math.atan2(z, x)
    const edge = smooth(1.36, 1.80, r)
    const wave = Math.sin(ang * 6 + 0.5) * 0.03 + Math.cos(ang * 10 - 0.2) * 0.018
    x *= 1 + wave * edge
    z *= 1 + wave * edge
    if (y > 0) {
      y += Math.sin(x * 3.1) * Math.cos(z * 2.8) * 0.022 + Math.cos(r * 4.5) * 0.008
    }
    p.setXYZ(i, x, y, z)
    uv.setXY(i, x / 3.72 + 0.5, z / 3.72 + 0.5)
  }
  geo.computeVertexNormals()
  geo.computeBoundingSphere()
  return geo
}

/** Build an irregular, hand-torn melted fior di latte mozzarella puddle variant. */
function buildMozzarellaBlob(seed: number): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.43, 28, 18)
  const p = geo.attributes.position
  const uv = geo.attributes.uv
  const ph1 = seed * 1.73
  const ph2 = seed * 2.91
  const ph3 = seed * 4.17
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i)
    let y = p.getY(i)
    let z = p.getZ(i)
    const ang = Math.atan2(z, x)
    const r = Math.hypot(x, z)
    const blob =
      1 +
      Math.sin(ang * 2 + ph1) * 0.16 +
      Math.cos(ang * 3 + ph2) * 0.13 +
      Math.sin(ang * 5 + ph3) * 0.07
    x *= blob
    z *= blob
    // Soft flat underside sitting naturally on sauce; puffy undulating molten dome on top
    y = y < 0 ? y * 0.16 : y * 0.34 + Math.sin(r * 5.2 + ph1) * 0.018
    p.setXYZ(i, x, y, z)
    uv.setXY(i, x * 0.8 + 0.5, z * 0.8 + 0.5)
  }
  geo.computeVertexNormals()
  geo.computeBoundingSphere()
  return geo
}

/** Gently cupped and arched basil leaf carrier for the crisp real transparent basil leaf PNG cutout. */
function buildBasilCardGeometry(): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(0.88, 1.02, 12, 14)
  const p = geo.attributes.position
  for (let i = 0; i < p.count; i++) {
    const ux = THREE.MathUtils.clamp(p.getX(i) / 0.44, -1, 1)
    const uy = THREE.MathUtils.clamp(p.getY(i) / 0.51, -1, 1)
    const v = THREE.MathUtils.clamp((uy + 1) * 0.5, 0, 1)
    const arch = Math.sin(v * Math.PI) * 0.13 - v * v * 0.04
    const cup = ux * ux * 0.075
    p.setXYZ(i, ux * 0.44, arch + cup, (v - 0.5) * 1.02)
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
  emberBoost: number
  spinSpeed: number
}

// Smooth dramatic 4-layer explode keyframes locked 1:1 to live DOM chapter centers:
// 0.00 = Entry (assembled overhead-to-3/4 matching the full-screen Margherita)
// 0.25 = Ch.01 (72-Hour Dough — upper layers soar cleanly upward revealing blistered crust)
// 0.50 = Ch.02 (San Marzano Sauce — dough drops, glistening ruby tomato sauce takes center)
// 0.75 = Ch.03 (485°C Wood Fire — full dramatic vertical 4-layer explode + embers)
// 1.00 = Closing CTA (reassembled hot glistening Margherita)
const KEYFRAMES: { t: number; pose: LayerTargets }[] = [
  {
    t: 0.0,
    pose: {
      doughY: 0,
      sauceY: 0,
      cheeseY: 0,
      basilY: 0,
      polar: 0.42,
      radius: 7.4,
      lookY: 0.0,
      emberBoost: 0.10,
      spinSpeed: 0.12,
    },
  },
  {
    t: 0.25,
    pose: {
      doughY: -0.38,
      sauceY: 0.88,
      cheeseY: 1.62,
      basilY: 2.32,
      polar: 1.18,
      radius: 8.6,
      lookY: 0.30,
      emberBoost: 0.28,
      spinSpeed: 0.18,
    },
  },
  {
    t: 0.50,
    pose: {
      doughY: -1.06,
      sauceY: 0.14,
      cheeseY: 1.24,
      basilY: 2.02,
      polar: 0.98,
      radius: 8.4,
      lookY: 0.24,
      emberBoost: 0.48,
      spinSpeed: 0.16,
    },
  },
  {
    t: 0.75,
    pose: {
      doughY: -1.62,
      sauceY: -0.36,
      cheeseY: 0.86,
      basilY: 2.02,
      polar: 1.14,
      radius: 9.6,
      lookY: 0.18,
      emberBoost: 1.0,
      spinSpeed: 0.24,
    },
  },
  {
    t: 1.0,
    pose: {
      doughY: 0,
      sauceY: 0,
      cheeseY: 0,
      basilY: 0,
      polar: 0.90,
      radius: 7.3,
      lookY: 0.04,
      emberBoost: 0.26,
      spinSpeed: 0.16,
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
    emberBoost: lerp(k0.pose.emberBoost, k1.pose.emberBoost, s),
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
    renderer.toneMappingExposure = 1.0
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

    // Studio Environment Reflection (every device) — dialed per material for appetizing contrast
    const pmremGenerator = new THREE.PMREMGenerator(renderer)
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04)
    scene.environment = envRT.texture
    pmremGenerator.dispose()

    const camera = new THREE.PerspectiveCamera(CAMERA_FOV, width / height, 0.1, 60)
    camera.position.set(0, 6.2, 2.2)
    camera.lookAt(0, 0, 0)

    // Warm Hearth Food-Photography Lighting Rig
    const hemi = new THREE.HemisphereLight(0xfff1dc, 0x380208, 0.48)
    scene.add(hemi)

    const keyLight = new THREE.DirectionalLight(0xffe1b8, 2.35)
    keyLight.position.set(4.5, 7.2, 4.0)
    keyLight.castShadow = !isSoftwareGl
    keyLight.shadow.mapSize.set(1024, 1024)
    keyLight.shadow.camera.near = 1
    keyLight.shadow.camera.far = 24
    keyLight.shadow.camera.left = -4.8
    keyLight.shadow.camera.right = 4.8
    keyLight.shadow.camera.top = 4.8
    keyLight.shadow.camera.bottom = -4.8
    keyLight.shadow.bias = -0.0005
    keyLight.shadow.normalBias = 0.02
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight(0xffa452, 1.75)
    rimLight.position.set(-5.2, 3.6, -4.6)
    scene.add(rimLight)

    const fillLight = new THREE.DirectionalLight(0xffe8e4, 0.34)
    fillLight.position.set(-4.2, 1.4, 4.8)
    scene.add(fillLight)

    // Instant rich fallback + dedicated photo-grade layer textures + Sobel normal/roughness maps
    const maxAniso = renderer.capabilities.getMaxAnisotropy()
    const textures = createPizzaTextures(maxAniso)
    let disposed = false
    hydrateIngredientTextures(
      textures,
      {
        dough: DOUGH_TEX_URL,
        sauce: SAUCE_TEX_URL,
        cheese: CHEESE_TEX_URL,
        basil: BASIL_TEX_URL,
      },
      () => disposed
    )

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

    // Master Pizza Assembly (positioned cleanly right of center on desktop, zero box edge!)
    const stageOffsetGroup = new THREE.Group()
    scene.add(stageOffsetGroup)

    const rootGroup = new THREE.Group()
    stageOffsetGroup.add(rootGroup)

    // Soft radial contact shadow plane
    const shadowGeo = trackGeo(new THREE.PlaneGeometry(6.8, 6.8))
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

    // 1. REAL BAKED DOUGH & BLISTERED CORNICIONE
    const doughGroup = new THREE.Group()
    const doughGeo = trackGeo(buildDoughGeometry())
    const doughMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: textures.doughMap,
        normalMap: textures.doughNormal,
        normalScale: new THREE.Vector2(1.15, 1.15),
        roughnessMap: textures.doughRough,
        roughness: 1.0,
        metalness: 0.02,
        envMapIntensity: 0.14,
      })
    )
    const doughMesh = new THREE.Mesh(doughGeo, doughMat)
    doughMesh.castShadow = !isSoftwareGl
    doughMesh.receiveShadow = !isSoftwareGl
    doughGroup.add(doughMesh)
    rootGroup.add(doughGroup)

    // 2. REAL HAND-CRUSHED SAN MARZANO DOP SAUCE
    const sauceGroup = new THREE.Group()
    const sauceGeo = trackGeo(buildSauceGeometry())
    const sauceMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        map: textures.sauceMap,
        normalMap: textures.sauceNormal,
        normalScale: new THREE.Vector2(1.25, 1.25),
        roughnessMap: textures.sauceRough,
        roughness: 1.0,
        metalness: 0.02,
        clearcoat: 0.85,
        clearcoatRoughness: 0.12,
        envMapIntensity: 0.34,
      })
    )
    const sauceMesh = new THREE.Mesh(sauceGeo, sauceMat)
    sauceMesh.position.y = 0.12
    sauceMesh.castShadow = !isSoftwareGl
    sauceMesh.receiveShadow = !isSoftwareGl
    sauceGroup.add(sauceMesh)

    // Glistening golden extra-virgin olive oil micro-pools
    const oilGeo = trackGeo(new THREE.SphereGeometry(0.11, 14, 10))
    const oilMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xd4a017,
        roughness: 0.06,
        metalness: 0.05,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.82,
        envMapIntensity: 0.72,
      })
    )
    const oilSpots: [number, number, number, number][] = [
      [0.82, 0.168, 0.44, 1.25],
      [-0.64, 0.168, 0.86, 1.05],
      [-1.08, 0.168, -0.34, 1.15],
      [0.26, 0.168, -1.10, 0.95],
      [1.18, 0.168, -0.58, 1.18],
      [-0.18, 0.168, 0.34, 0.88],
    ]
    oilSpots.forEach(([ox, oy, oz, sc]) => {
      const drop = new THREE.Mesh(oilGeo, oilMat)
      drop.position.set(ox, oy, oz)
      drop.scale.set(sc, 0.18, sc * 0.86)
      sauceGroup.add(drop)
    })
    rootGroup.add(sauceGroup)

    // 3. HAND-TORN MELTED FIOR DI LATTE MOZZARELLA (3 organic shapes × 11 placements)
    const cheeseGroup = new THREE.Group()
    const mozzGeos = [
      trackGeo(buildMozzarellaBlob(1)),
      trackGeo(buildMozzarellaBlob(2)),
      trackGeo(buildMozzarellaBlob(3)),
    ]
    const mozzMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        map: textures.cheeseMap,
        normalMap: textures.cheeseNormal,
        normalScale: new THREE.Vector2(0.85, 0.85),
        roughnessMap: textures.cheeseRough,
        roughness: 1.0,
        metalness: 0.0,
        clearcoat: 0.34,
        clearcoatRoughness: 0.26,
        envMapIntensity: 0.24,
      })
    )
    const mozzPlacements: { x: number; z: number; sx: number; sz: number; rot: number; y: number; v: number }[] = [
      { x: 0.02, z: -0.02, sx: 1.22, sz: 1.06, rot: 0.3, y: 0.19, v: 0 },
      { x: 0.96, z: 0.16, sx: 1.05, sz: 0.86, rot: 1.2, y: 0.186, v: 1 },
      { x: 0.62, z: -0.84, sx: 0.96, sz: 1.12, rot: 2.1, y: 0.188, v: 2 },
      { x: -0.52, z: -0.96, sx: 1.14, sz: 0.92, rot: 0.8, y: 0.186, v: 1 },
      { x: -1.14, z: -0.10, sx: 0.96, sz: 1.04, rot: 2.7, y: 0.184, v: 0 },
      { x: -0.78, z: 0.84, sx: 1.08, sz: 0.96, rot: 1.7, y: 0.188, v: 2 },
      { x: 0.26, z: 1.12, sx: 1.02, sz: 0.86, rot: 0.5, y: 0.186, v: 0 },
      { x: 1.20, z: 0.72, sx: 0.80, sz: 0.84, rot: 2.4, y: 0.182, v: 2 },
      { x: -0.26, z: 0.54, sx: 0.76, sz: 0.80, rot: 1.1, y: 0.192, v: 1 },
      { x: 0.42, z: -0.34, sx: 0.74, sz: 0.68, rot: 1.9, y: 0.190, v: 0 },
      { x: -0.82, z: -0.48, sx: 0.70, sz: 0.76, rot: 0.2, y: 0.185, v: 2 },
    ]
    mozzPlacements.forEach((m) => {
      const piece = new THREE.Mesh(mozzGeos[m.v], mozzMat)
      piece.position.set(m.x, m.y, m.z)
      piece.rotation.y = m.rot
      piece.scale.set(m.sx, 1, m.sz)
      piece.castShadow = !isSoftwareGl
      piece.receiveShadow = !isSoftwareGl
      cheeseGroup.add(piece)
    })
    rootGroup.add(cheeseGroup)

    // 4. REAL ALPHA-CUTOUT ITALIAN SWEET BASIL LEAVES
    const basilGroup = new THREE.Group()
    const basilGeo = trackGeo(buildBasilCardGeometry())
    const basilMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        map: textures.basilMap,
        normalMap: textures.basilNormal,
        normalScale: new THREE.Vector2(0.95, 0.95),
        alphaTest: 0.42,
        roughness: 0.30,
        metalness: 0.0,
        clearcoat: 0.44,
        clearcoatRoughness: 0.24,
        envMapIntensity: 0.24,
        side: THREE.DoubleSide,
      })
    )
    const basilPlacements: { x: number; z: number; rx: number; ry: number; rz: number; s: number; y: number }[] = [
      { x: 0.10, z: 0.06, rx: 0.14, ry: 0.4, rz: -0.08, s: 1.12, y: 0.30 },
      { x: 0.92, z: -0.46, rx: -0.14, ry: 1.9, rz: 0.18, s: 0.94, y: 0.295 },
      { x: -0.78, z: -0.58, rx: 0.16, ry: 2.8, rz: -0.14, s: 0.98, y: 0.298 },
      { x: -0.92, z: 0.54, rx: -0.14, ry: -1.1, rz: 0.14, s: 0.90, y: 0.294 },
      { x: 0.66, z: 0.80, rx: 0.12, ry: -0.4, rz: 0.15, s: 0.95, y: 0.296 },
      { x: -0.14, z: -1.16, rx: -0.12, ry: 0.9, rz: -0.16, s: 0.88, y: 0.292 },
      { x: 0.08, z: 1.04, rx: 0.18, ry: 2.2, rz: 0.12, s: 0.90, y: 0.296 },
      { x: 0.48, z: -0.16, rx: 0.10, ry: -2.4, rz: -0.12, s: 0.82, y: 0.302 },
    ]
    const basilMeshes: THREE.Mesh[] = []
    basilPlacements.forEach((b) => {
      const leaf = new THREE.Mesh(basilGeo, basilMat)
      leaf.position.set(b.x, b.y, b.z)
      leaf.rotation.set(b.rx, b.ry, b.rz)
      leaf.scale.setScalar(b.s)
      leaf.castShadow = !isSoftwareGl
      leaf.receiveShadow = !isSoftwareGl
      basilGroup.add(leaf)
      basilMeshes.push(leaf)
    })
    rootGroup.add(basilGroup)

    // 5. INSTANCED WOOD-FIRE EMBERS (52 glowing oak sparks rising through the open layers)
    const EMBER_COUNT = 52
    const emberGeo = trackGeo(new THREE.OctahedronGeometry(0.052, 0))
    const emberMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xffd28a,
        transparent: true,
        opacity: 0.9,
      })
    )
    const embers = new THREE.InstancedMesh(emberGeo, emberMat, EMBER_COUNT)
    embers.frustumCulled = false
    const emberData = Array.from({ length: EMBER_COUNT }, (_, i) => {
      const angle = (i / EMBER_COUNT) * Math.PI * 2 * 3.1
      const radius = 2.05 + ((i * 37) % 100) / 100 * 1.95
      const baseY = -1.9 + ((i * 53) % 100) / 100 * 4.4
      const speed = 0.24 + ((i * 29) % 100) / 100 * 0.48
      const scale = 0.45 + ((i * 41) % 100) / 100 * 1.2
      _color.setHex(i % 3 === 0 ? 0xff7b1a : i % 3 === 1 ? 0xffc857 : 0xffe8b3)
      embers.setColorAt(i, _color)
      return { angle, radius, baseY, speed, scale }
    })
    if (embers.instanceColor) embers.instanceColor.needsUpdate = true
    stageOffsetGroup.add(embers)

    if (!isSoftwareGl) {
      renderer.compile(scene, camera)
    }

    // Subtle pointer tilt parallax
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

    // rAF-deferred ResizeObserver with setSize(..., false) to prevent observer loop warnings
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
    let curPolar = 0.42
    let curRadius = 7.4
    let curLookY = 0
    let curEmber = 0.10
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
      curEmber = THREE.MathUtils.damp(curEmber, target.emberBoost, 6.0, dt)

      // Continuous scroll-coupled rotation + gentle alive spin all the way through Our Craft
      const desiredScrollSpin = reducedMotion ? 0 : p * Math.PI * 2.4
      curScrollSpin = THREE.MathUtils.damp(curScrollSpin, desiredScrollSpin, 7.0, dt)
      if (!reducedMotion) {
        idleSpin += dt * target.spinSpeed
      }

      // Aspect-aware camera distance guaranteeing zero right-edge clipping even shifted further right
      const aspect = Math.max(0.5, lastW / Math.max(1, lastH))
      const isDesktopSplit = lastW >= 1024
      const fitWidthUnits = isDesktopSplit ? 11.4 : 6.0
      const fitHeightUnits = 5.8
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

      rootGroup.rotation.y = curScrollSpin + idleSpin + curPointerX * 0.20
      rootGroup.rotation.x = curPointerY * 0.08

      basilMeshes.forEach((leaf, idx) => {
        const base = basilPlacements[idx]
        const wave = reducedMotion
          ? 0
          : Math.sin(elapsed * 1.45 + idx * 0.9) * 0.055 * Math.min(1, Math.max(0, bY))
        leaf.rotation.x = base.rx + wave
        leaf.position.y = base.y + wave * 0.5
      })

      emberMat.opacity = THREE.MathUtils.clamp(0.24 + curEmber * 0.72, 0, 0.96)
      for (let i = 0; i < EMBER_COUNT; i++) {
        const ed = emberData[i]
        const drift = reducedMotion ? 0 : elapsed * ed.speed
        const ang = ed.angle + drift * 0.35
        const yLoop = ((ed.baseY + drift * 0.85 + 1.9) % 4.4) - 1.9
        const radial = ed.radius + Math.sin(elapsed * 1.1 + i) * 0.14
        _pos.set(Math.cos(ang) * radial, yLoop, Math.sin(ang) * radial)
        _euler.set(elapsed + i, elapsed * 1.3 + i, 0)
        _quat.setFromEuler(_euler)
        const s = ed.scale * (0.45 + curEmber * 0.9) * (0.7 + 0.3 * Math.sin(elapsed * 4 + i))
        _scale.set(s, s, s)
        _mat4.compose(_pos, _quat, _scale)
        embers.setMatrixAt(i, _mat4)
      }
      embers.instanceMatrix.needsUpdate = true

      // Position the 3D pizza slightly further to the right on desktop with guaranteed margin
      const visibleHalfW = curRadius * TAN_HALF_FOV * aspect
      const offsetX = isDesktopSplit ? Math.min(3.15, visibleHalfW * 0.50) : 0
      stageOffsetGroup.position.set(offsetX, 0, 0)

      const azim = Math.sin(elapsed * 0.18) * (reducedMotion ? 0 : 0.10)
      const sinP = Math.sin(curPolar)
      const cosP = Math.cos(curPolar)
      camera.position.set(
        offsetX + Math.sin(azim) * sinP * curRadius,
        cosP * curRadius + curLookY,
        Math.cos(azim) * sinP * curRadius
      )
      camera.lookAt(offsetX, curLookY, 0)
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

    function tick() {
      if (disposed) return
      const now = performance.now()
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
      lastTime = now
      updateFrame(dt)
      renderer.render(scene, camera)
      if (isSoftwareGl) afterDraw(tick)
      else frameId = requestAnimationFrame(tick)
    }

    tick()

    return () => {
      disposed = true
      cancelAnimationFrame(frameId)
      cancelAnimationFrame(resizeRaf)
      clearTimeout(frameId)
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
