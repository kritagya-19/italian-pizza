"use client"

import * as React from "react"
import * as THREE from "three"
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js"
import { createPizzaTextures, hydrateMargheritaPhotoTextures } from "./pizza-3d-textures"

export type PizzaViewPreset = "scroll" | "assembled" | "dough" | "sauce" | "exploded"

export type Pizza3DSceneProps = {
  scrollProgressRef: React.MutableRefObject<number>
  preset: PizzaViewPreset
  fallbackImage?: string
  basilImage?: string
  className?: string
}

// Pre-allocated math helpers (zero GC inside animation loop)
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

/** Build a sculpted, pillowy Neapolitan dough + blistered cornicione LatheGeometry with planar UVs. */
function buildDoughGeometry(): THREE.BufferGeometry {
  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0.001, -0.07),
    new THREE.Vector2(1.48, -0.07),
    new THREE.Vector2(1.94, -0.05),
    new THREE.Vector2(2.26, 0.04),
    new THREE.Vector2(2.40, 0.17),
    new THREE.Vector2(2.38, 0.34),
    new THREE.Vector2(2.22, 0.45),
    new THREE.Vector2(2.00, 0.47),
    new THREE.Vector2(1.82, 0.36),
    new THREE.Vector2(1.70, 0.17),
    new THREE.Vector2(1.52, 0.10),
    new THREE.Vector2(0.001, 0.09),
  ]
  const geo = new THREE.LatheGeometry(profile, 84)

  const p = geo.attributes.position
  const uv = geo.attributes.uv
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i)
    let y = p.getY(i)
    let z = p.getZ(i)
    const r = Math.hypot(x, z)
    const ang = Math.atan2(z, x)
    const rimMask = smooth(1.62, 2.12, r)
    const wobble =
      Math.sin(ang * 5 + 0.4) * 0.036 +
      Math.cos(ang * 9 - 1.1) * 0.022 +
      Math.sin(ang * 13 + 2.2) * 0.014
    const scaleR = 1 + wobble * rimMask
    x *= scaleR
    z *= scaleR
    if (y > 0.12) {
      y +=
        (Math.sin(ang * 7 + 0.8) * 0.034 +
          Math.cos(ang * 11 - 0.5) * 0.024 +
          Math.sin(ang * 19 + 0.2) * 0.012) *
        rimMask
    }
    p.setXYZ(i, x, y, z)
    // Planar top-down UVs matched closely to the real Margherita photo rim
    uv.setXY(i, x / 4.86 + 0.5, z / 4.86 + 0.5)
  }
  geo.computeVertexNormals()
  return geo
}

/** Build an organic slightly domed San Marzano tomato sauce disc with planar UVs. */
function buildSauceGeometry(): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(1.86, 1.82, 0.075, 72, 1)
  const p = geo.attributes.position
  const uv = geo.attributes.uv
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i)
    let y = p.getY(i)
    let z = p.getZ(i)
    const r = Math.hypot(x, z)
    const ang = Math.atan2(z, x)
    const edge = smooth(1.4, 1.85, r)
    const wave = Math.sin(ang * 6 + 0.5) * 0.028 + Math.cos(ang * 10) * 0.018
    x *= 1 + wave * edge
    z *= 1 + wave * edge
    if (y > 0) {
      y += Math.sin(x * 3.1) * Math.cos(z * 2.8) * 0.018
    }
    p.setXYZ(i, x, y, z)
    uv.setXY(i, x / 3.88 + 0.5, z / 3.88 + 0.5)
  }
  geo.computeVertexNormals()
  return geo
}

/** Build a soft organic melted fior di latte mozzarella medallion. */
function buildMozzarellaGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.42, 26, 18)
  const p = geo.attributes.position
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i)
    let y = p.getY(i)
    let z = p.getZ(i)
    const ang = Math.atan2(z, x)
    const r = Math.hypot(x, z)
    const blob = 1 + Math.sin(ang * 3 + 0.6) * 0.14 + Math.cos(ang * 5 - 0.3) * 0.08
    x *= blob
    z *= blob
    y = y < 0 ? y * 0.14 : y * 0.34 + Math.sin(r * 4) * 0.012
    p.setXYZ(i, x, y, z)
  }
  geo.computeVertexNormals()
  return geo
}

/** Build a gracefully curved, pointed Italian sweet basil leaf. */
function buildBasilLeafGeometry(): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(0.70, 0.98, 12, 16)
  const p = geo.attributes.position
  for (let i = 0; i < p.count; i++) {
    const ux = THREE.MathUtils.clamp(p.getX(i) / 0.35, -1, 1)
    const uy = THREE.MathUtils.clamp(p.getY(i) / 0.49, -1, 1)
    const v = THREE.MathUtils.clamp((uy + 1) * 0.5, 0, 1)
    const widthProfile = Math.sin(Math.pow(v, 0.82) * Math.PI)
    const x = ux * 0.35 * widthProfile
    const z = (v - 0.5) * 0.98
    const arch = Math.sin(v * Math.PI) * 0.14 - v * v * 0.05
    const cup = Math.abs(ux) * Math.abs(ux) * 0.09 * widthProfile
    p.setXYZ(i, x, arch + cup, z)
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

// Crisp milestone poses matched 1:1 with live DOM scroll anchors:
// 0.00 = Entry (assembled overhead matching hero dive)
// 0.25 = Chapter 01 (72-Hour Dough focus)
// 0.50 = Chapter 02 (San Marzano Sauce focus)
// 0.75 = Chapter 03 (485°C Wood Fire — full vertical exploded stack)
// 1.00 = Closing CTA (reassembled hot Margherita)
const KEYFRAMES: { t: number; pose: LayerTargets }[] = [
  {
    t: 0.0,
    pose: {
      doughY: 0,
      sauceY: 0,
      cheeseY: 0,
      basilY: 0,
      polar: 0.30,
      radius: 7.4,
      lookY: 0.0,
      emberBoost: 0.12,
      spinSpeed: 0.10,
    },
  },
  {
    t: 0.25,
    pose: {
      doughY: -0.22,
      sauceY: 0.72,
      cheeseY: 1.32,
      basilY: 1.88,
      polar: 1.18,
      radius: 7.8,
      lookY: 0.16,
      emberBoost: 0.25,
      spinSpeed: 0.15,
    },
  },
  {
    t: 0.50,
    pose: {
      doughY: -0.78,
      sauceY: 0.12,
      cheeseY: 1.02,
      basilY: 1.62,
      polar: 0.94,
      radius: 7.6,
      lookY: 0.20,
      emberBoost: 0.42,
      spinSpeed: 0.14,
    },
  },
  {
    t: 0.75,
    pose: {
      doughY: -1.16,
      sauceY: -0.26,
      cheeseY: 0.62,
      basilY: 1.48,
      polar: 1.10,
      radius: 8.6,
      lookY: 0.16,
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
      polar: 0.88,
      radius: 7.2,
      lookY: 0.02,
      emberBoost: 0.28,
      spinSpeed: 0.14,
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

function getPoseFromPreset(preset: PizzaViewPreset): LayerTargets {
  switch (preset) {
    case "assembled":
      return KEYFRAMES[4].pose
    case "dough":
      return KEYFRAMES[1].pose
    case "sauce":
      return KEYFRAMES[2].pose
    case "exploded":
    default:
      return KEYFRAMES[3].pose
  }
}

export default function Pizza3DScene({
  scrollProgressRef,
  preset,
  fallbackImage = "/src/assets/images/pizza_margherita_topdown_1797847361751.jpg",
  basilImage = "/src/assets/images/garnish_basil_leaf.png",
  className,
}: Pizza3DSceneProps) {
  const mountRef = React.useRef<HTMLDivElement | null>(null)
  const presetRef = React.useRef<PizzaViewPreset>(preset)
  const [webglFailed, setWebglFailed] = React.useState(false)
  presetRef.current = preset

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
    renderer.toneMappingExposure = 0.98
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

    // Studio Environment Reflection (every device) — kept subtle via per-material envMapIntensity
    const pmremGenerator = new THREE.PMREMGenerator(renderer)
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04)
    scene.environment = envRT.texture
    pmremGenerator.dispose()

    const camera = new THREE.PerspectiveCamera(CAMERA_FOV, width / height, 0.1, 60)
    camera.position.set(0, 6.2, 2.2)
    camera.lookAt(0, 0, 0)

    // Calibrated High-Contrast Warm Hearth Rig (eliminates milky/faded washout)
    const hemi = new THREE.HemisphereLight(0xffead2, 0x3b0209, 0.44)
    scene.add(hemi)

    const keyLight = new THREE.DirectionalLight(0xffdcb0, 2.25)
    keyLight.position.set(4.2, 6.8, 3.8)
    keyLight.castShadow = !isSoftwareGl
    keyLight.shadow.mapSize.set(1024, 1024)
    keyLight.shadow.camera.near = 1
    keyLight.shadow.camera.far = 22
    keyLight.shadow.camera.left = -4.6
    keyLight.shadow.camera.right = 4.6
    keyLight.shadow.camera.top = 4.6
    keyLight.shadow.camera.bottom = -4.6
    keyLight.shadow.bias = -0.0005
    keyLight.shadow.normalBias = 0.02
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight(0xff9b4a, 1.65)
    rimLight.position.set(-5.0, 3.4, -4.4)
    scene.add(rimLight)

    const fillLight = new THREE.DirectionalLight(0xffe6e6, 0.30)
    fillLight.position.set(-4.0, 1.2, 4.5)
    scene.add(fillLight)

    // Instant rich procedural fallback + async real Margherita photo hydration
    const maxAniso = renderer.capabilities.getMaxAnisotropy()
    const textures = createPizzaTextures(maxAniso)
    let disposed = false
    hydrateMargheritaPhotoTextures(textures, fallbackImage, basilImage, () => disposed)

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

    // Master Pizza Assembly (positioned freely on open right zone on desktop, centered on mobile)
    const stageOffsetGroup = new THREE.Group()
    scene.add(stageOffsetGroup)

    const rootGroup = new THREE.Group()
    stageOffsetGroup.add(rootGroup)

    // Soft radial contact shadow plane (zero visible box border)
    const shadowGeo = trackGeo(new THREE.PlaneGeometry(6.6, 6.6))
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

    // 1. PHOTO-TEXTURED DOUGH & BLISTERED CORNICIONE
    const doughGroup = new THREE.Group()
    const doughGeo = trackGeo(buildDoughGeometry())
    const doughMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: textures.doughMap,
        bumpMap: textures.doughBump,
        bumpScale: 0.085,
        roughness: 0.86,
        metalness: 0.02,
        envMapIntensity: 0.14,
      })
    )
    const doughMesh = new THREE.Mesh(doughGeo, doughMat)
    doughMesh.castShadow = !isSoftwareGl
    doughMesh.receiveShadow = !isSoftwareGl
    doughGroup.add(doughMesh)
    rootGroup.add(doughGroup)

    // 2. PHOTO-TEXTURED GLOSSY SAN MARZANO SAUCE
    const sauceGroup = new THREE.Group()
    const sauceGeo = trackGeo(buildSauceGeometry())
    const sauceMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        map: textures.sauceMap,
        bumpMap: textures.sauceBump,
        bumpScale: 0.055,
        roughness: 0.24,
        metalness: 0.02,
        clearcoat: 0.78,
        clearcoatRoughness: 0.14,
        envMapIntensity: 0.28,
      })
    )
    const sauceMesh = new THREE.Mesh(sauceGeo, sauceMat)
    sauceMesh.position.y = 0.12
    sauceMesh.castShadow = !isSoftwareGl
    sauceMesh.receiveShadow = !isSoftwareGl
    sauceGroup.add(sauceMesh)

    // Glistening golden extra-virgin olive oil pools
    const oilGeo = trackGeo(new THREE.SphereGeometry(0.11, 14, 10))
    const oilMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xd4a017,
        roughness: 0.08,
        metalness: 0.06,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.85,
        envMapIntensity: 0.7,
      })
    )
    const oilSpots: [number, number, number][] = [
      [0.84, 0.165, 0.44],
      [-0.64, 0.165, 0.86],
      [-1.08, 0.165, -0.34],
      [0.26, 0.165, -1.10],
      [1.20, 0.165, -0.58],
    ]
    oilSpots.forEach(([ox, oy, oz], idx) => {
      const drop = new THREE.Mesh(oilGeo, oilMat)
      drop.position.set(ox, oy, oz)
      drop.scale.set(1 + (idx % 3) * 0.24, 0.2, 0.92 + (idx % 2) * 0.26)
      sauceGroup.add(drop)
    })
    rootGroup.add(sauceGroup)

    // 3. PHOTO-TEXTURED FIOR DI LATTE MOZZARELLA MEDALLIONS
    const cheeseGroup = new THREE.Group()
    const mozzGeo = trackGeo(buildMozzarellaGeometry())
    const mozzMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        map: textures.cheeseMap,
        bumpMap: textures.cheeseBump,
        bumpScale: 0.035,
        color: 0xf7ebd2,
        roughness: 0.36,
        metalness: 0.0,
        clearcoat: 0.35,
        clearcoatRoughness: 0.28,
        envMapIntensity: 0.22,
      })
    )
    const mozzPlacements: { x: number; z: number; sx: number; sz: number; rot: number; y: number }[] = [
      { x: 0.0, z: 0.0, sx: 1.22, sz: 1.08, rot: 0.3, y: 0.19 },
      { x: 0.96, z: 0.14, sx: 1.04, sz: 0.90, rot: 1.2, y: 0.185 },
      { x: 0.62, z: -0.84, sx: 0.98, sz: 1.08, rot: 2.1, y: 0.188 },
      { x: -0.52, z: -0.96, sx: 1.14, sz: 0.92, rot: 0.8, y: 0.186 },
      { x: -1.14, z: -0.10, sx: 0.94, sz: 1.04, rot: 2.7, y: 0.184 },
      { x: -0.78, z: 0.84, sx: 1.08, sz: 0.96, rot: 1.7, y: 0.188 },
      { x: 0.24, z: 1.12, sx: 1.00, sz: 0.88, rot: 0.5, y: 0.186 },
      { x: 1.22, z: 0.72, sx: 0.80, sz: 0.84, rot: 2.4, y: 0.182 },
      { x: -0.26, z: 0.52, sx: 0.74, sz: 0.80, rot: 1.1, y: 0.192 },
      { x: 0.42, z: -0.34, sx: 0.72, sz: 0.68, rot: 1.9, y: 0.190 },
    ]
    mozzPlacements.forEach((m) => {
      const piece = new THREE.Mesh(mozzGeo, mozzMat)
      piece.position.set(m.x, m.y, m.z)
      piece.rotation.y = m.rot
      piece.scale.set(m.sx, 1, m.sz)
      piece.castShadow = !isSoftwareGl
      piece.receiveShadow = !isSoftwareGl
      cheeseGroup.add(piece)
    })
    rootGroup.add(cheeseGroup)

    // 4. PHOTO-TEXTURED SCULPTED ITALIAN SWEET BASIL LEAVES
    const basilGroup = new THREE.Group()
    const basilGeo = trackGeo(buildBasilLeafGeometry())
    const basilMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        map: textures.basilMap,
        bumpMap: textures.basilBump,
        bumpScale: 0.036,
        roughness: 0.34,
        metalness: 0.0,
        clearcoat: 0.46,
        clearcoatRoughness: 0.24,
        envMapIntensity: 0.24,
        side: THREE.DoubleSide,
      })
    )
    const basilPlacements: { x: number; z: number; rx: number; ry: number; rz: number; s: number; y: number }[] = [
      { x: 0.12, z: 0.05, rx: 0.14, ry: 0.4, rz: -0.1, s: 1.10, y: 0.29 },
      { x: 0.95, z: -0.45, rx: -0.12, ry: 1.9, rz: 0.18, s: 0.94, y: 0.285 },
      { x: -0.78, z: -0.58, rx: 0.18, ry: 2.8, rz: -0.14, s: 0.98, y: 0.288 },
      { x: -0.95, z: 0.54, rx: -0.16, ry: -1.1, rz: 0.15, s: 0.90, y: 0.284 },
      { x: 0.68, z: 0.82, rx: 0.12, ry: -0.4, rz: 0.16, s: 0.95, y: 0.286 },
      { x: -0.12, z: -1.18, rx: -0.14, ry: 0.9, rz: -0.18, s: 0.86, y: 0.282 },
      { x: 0.08, z: 1.05, rx: 0.2, ry: 2.2, rz: 0.12, s: 0.88, y: 0.286 },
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

    // 5. INSTANCED WOOD-FIRE EMBERS (48 glowing oak sparks orbiting the open pizza)
    const EMBER_COUNT = 48
    const emberGeo = trackGeo(new THREE.OctahedronGeometry(0.05, 0))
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
      const radius = 2.0 + ((i * 37) % 100) / 100 * 1.9
      const baseY = -1.6 + ((i * 53) % 100) / 100 * 3.8
      const speed = 0.22 + ((i * 29) % 100) / 100 * 0.45
      const scale = 0.45 + ((i * 41) % 100) / 100 * 1.15
      _color.setHex(i % 3 === 0 ? 0xff7b1a : i % 3 === 1 ? 0xffc857 : 0xffe8b3)
      embers.setColorAt(i, _color)
      return { angle, radius, baseY, speed, scale }
    })
    if (embers.instanceColor) embers.instanceColor.needsUpdate = true
    stageOffsetGroup.add(embers)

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

    // Resize observer deferred to rAF with setSize(..., false) to avoid ResizeObserver loop errors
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
    let curPolar = 0.30
    let curRadius = 7.4
    let curLookY = 0
    let curEmber = 0.12
    let spinAngle = 0
    let elapsed = 0
    let lastTime = performance.now()
    let frameId = 0

    const updateFrame = (dt: number) => {
      elapsed += dt
      const activePreset = presetRef.current
      const target =
        activePreset === "scroll"
          ? getPoseFromScroll(scrollProgressRef.current)
          : getPoseFromPreset(activePreset)

      // Tight damping keeps layer expansion responsive and synced to scroll
      const lambda = reducedMotion ? 24 : 9.5
      dY = THREE.MathUtils.damp(dY, target.doughY, lambda, dt)
      sY = THREE.MathUtils.damp(sY, target.sauceY, lambda, dt)
      cY = THREE.MathUtils.damp(cY, target.cheeseY, lambda, dt)
      bY = THREE.MathUtils.damp(bY, target.basilY, lambda, dt)
      curPolar = THREE.MathUtils.damp(curPolar, target.polar, 7.6, dt)
      curLookY = THREE.MathUtils.damp(curLookY, target.lookY, 7.6, dt)
      curEmber = THREE.MathUtils.damp(curEmber, target.emberBoost, 6.2, dt)

      // Aspect-aware unclipped camera fitting: ensures full pizza cornicione + layers NEVER clip
      const aspect = Math.max(0.5, lastW / Math.max(1, lastH))
      const isDesktopSplit = lastW >= 1024
      // Pizza occupies ~55% open right area on desktop or full width on mobile/tablet
      const fitWidthUnits = isDesktopSplit ? 9.6 : 5.9
      const fitHeightUnits = 5.4
      const minDistW = fitWidthUnits / (2 * TAN_HALF_FOV * aspect)
      const minDistH = fitHeightUnits / (2 * TAN_HALF_FOV)
      const desiredRadius = Math.max(target.radius, minDistW, minDistH)
      curRadius = THREE.MathUtils.damp(curRadius, desiredRadius, 7.6, dt)

      curPointerX = THREE.MathUtils.damp(curPointerX, pointerX, 4.0, dt)
      curPointerY = THREE.MathUtils.damp(curPointerY, pointerY, 4.0, dt)

      doughGroup.position.y = dY
      sauceGroup.position.y = sY
      cheeseGroup.position.y = cY
      basilGroup.position.y = bY

      shadowPlane.position.y = dY - 0.56
      shadowMat.opacity = THREE.MathUtils.clamp(0.62 - Math.abs(dY) * 0.14, 0.25, 0.64)

      if (!reducedMotion) {
        spinAngle += dt * target.spinSpeed
      }
      rootGroup.rotation.y = spinAngle + curPointerX * 0.22
      rootGroup.rotation.x = curPointerY * 0.08

      basilMeshes.forEach((leaf, idx) => {
        const base = basilPlacements[idx]
        const wave = reducedMotion
          ? 0
          : Math.sin(elapsed * 1.45 + idx * 0.9) * 0.05 * Math.min(1, Math.max(0, bY))
        leaf.rotation.x = base.rx + wave
        leaf.position.y = base.y + wave * 0.5
      })

      emberMat.opacity = THREE.MathUtils.clamp(0.24 + curEmber * 0.72, 0, 0.96)
      for (let i = 0; i < EMBER_COUNT; i++) {
        const ed = emberData[i]
        const drift = reducedMotion ? 0 : elapsed * ed.speed
        const ang = ed.angle + drift * 0.35
        const yLoop = ((ed.baseY + drift * 0.8 + 1.8) % 4.0) - 1.8
        const radial = ed.radius + Math.sin(elapsed * 1.1 + i) * 0.12
        _pos.set(Math.cos(ang) * radial, yLoop, Math.sin(ang) * radial)
        _euler.set(elapsed + i, elapsed * 1.3 + i, 0)
        _quat.setFromEuler(_euler)
        const s = ed.scale * (0.45 + curEmber * 0.85) * (0.7 + 0.3 * Math.sin(elapsed * 4 + i))
        _scale.set(s, s, s)
        _mat4.compose(_pos, _quat, _scale)
        embers.setMatrixAt(i, _mat4)
      }
      embers.instanceMatrix.needsUpdate = true

      // Shift pizza cleanly onto open right side of full-bleed viewport on desktop (zero box edge!)
      const visibleHalfW = curRadius * TAN_HALF_FOV * aspect
      const offsetX = isDesktopSplit ? Math.min(2.35, visibleHalfW * 0.42) : 0
      stageOffsetGroup.position.set(offsetX, 0, 0)

      // Smooth orbit camera position looking around full stage center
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
  }, [scrollProgressRef, fallbackImage, basilImage])

  return (
    <div className={"relative w-full h-full " + (className ?? "")}>
      {webglFailed ? (
        <div className="w-full h-full flex items-center justify-center p-8 lg:justify-end lg:pr-[12vw]">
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
