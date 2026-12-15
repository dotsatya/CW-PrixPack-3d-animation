import * as THREE from "three";

/** Fast deterministic pseudo-random generator for reproducible textures. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface PBRTextureSet {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  dispose: () => void;
}

/**
 * Generates paired 512x512 damp highway asphalt PBR maps.
 * Note on road UV layout: U (X axis 0..1) spans across road width,
 * V (Y axis) tiles continuously down the curved highway.
 */
export function createAsphaltPBRTextures(): PBRTextureSet {
  const size = 512;
  const rand = mulberry32(4109);

  const colorCanvas = document.createElement("canvas");
  const roughCanvas = document.createElement("canvas");
  const bumpCanvas = document.createElement("canvas");
  colorCanvas.width = roughCanvas.width = bumpCanvas.width = size;
  colorCanvas.height = roughCanvas.height = bumpCanvas.height = size;

  const cCtx = colorCanvas.getContext("2d")!;
  const rCtx = roughCanvas.getContext("2d")!;
  const bCtx = bumpCanvas.getContext("2d")!;

  // Base dark mineral asphalt tone & moderate-high roughness
  cCtx.fillStyle = "#191e1b";
  cCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = "#d8d8d8"; // ~0.85 roughness outside wheel paths
  rCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, size, size);

  // Fine mineral aggregate speckle
  for (let i = 0; i < 16000; i++) {
    const x = Math.floor(rand() * size);
    const y = Math.floor(rand() * size);
    const v = rand();
    const s = v > 0.85 ? 2 : 1;

    const lum = Math.floor(18 + v * 28);
    cCtx.fillStyle = `rgb(${lum}, ${lum + 3}, ${lum + 1})`;
    cCtx.fillRect(x, y, s, s);

    const bVal = Math.floor(95 + v * 65);
    bCtx.fillStyle = `rgb(${bVal}, ${bVal}, ${bVal})`;
    bCtx.fillRect(x, y, s, s);
  }

  // Polished dark wheel-track wear lanes along V axis (2 lanes x 2 tire tracks each)
  const trackCenters = [0.22, 0.36, 0.64, 0.78];
  for (const cxRatio of trackCenters) {
    const cx = cxRatio * size;
    const width = 44;

    const cGrad = cCtx.createLinearGradient(cx - width, 0, cx + width, 0);
    cGrad.addColorStop(0, "rgba(12, 15, 13, 0)");
    cGrad.addColorStop(0.5, "rgba(12, 15, 13, 0.55)");
    cGrad.addColorStop(1, "rgba(12, 15, 13, 0)");
    cCtx.fillStyle = cGrad;
    cCtx.fillRect(cx - width, 0, width * 2, size);

    // Wheel tracks are damp-polished (~0.42 roughness) so streetlights & headlights glint off them
    const rGrad = rCtx.createLinearGradient(cx - width, 0, cx + width, 0);
    rGrad.addColorStop(0, "rgba(105, 105, 105, 0)");
    rGrad.addColorStop(0.5, "rgba(98, 98, 98, 0.88)");
    rGrad.addColorStop(1, "rgba(105, 105, 105, 0)");
    rCtx.fillStyle = rGrad;
    rCtx.fillRect(cx - width, 0, width * 2, size);
  }

  // Subtle damp patches & tar seams for natural surface variation
  for (let i = 0; i < 14; i++) {
    const px = rand() * size;
    const py = rand() * size;
    const rad = 28 + rand() * 54;
    const patch = rCtx.createRadialGradient(px, py, 2, px, py, rad);
    patch.addColorStop(0, "rgba(75, 75, 75, 0.45)");
    patch.addColorStop(1, "rgba(75, 75, 75, 0)");
    rCtx.fillStyle = patch;
    rCtx.fillRect(px - rad, py - rad, rad * 2, rad * 2);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);

  map.colorSpace = THREE.SRGBColorSpace;
  for (const tex of [map, roughnessMap, bumpMap]) {
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
  }

  return {
    map,
    roughnessMap,
    bumpMap,
    dispose: () => {
      map.dispose();
      roughnessMap.dispose();
      bumpMap.dispose();
    },
  };
}

/** Generates crushed gravel shoulder PBR textures (color + bump + rough). */
export function createGravelPBRTextures(): PBRTextureSet {
  const size = 256;
  const rand = mulberry32(9271);

  const colorCanvas = document.createElement("canvas");
  const roughCanvas = document.createElement("canvas");
  const bumpCanvas = document.createElement("canvas");
  colorCanvas.width = roughCanvas.width = bumpCanvas.width = size;
  colorCanvas.height = roughCanvas.height = bumpCanvas.height = size;

  const cCtx = colorCanvas.getContext("2d")!;
  const rCtx = roughCanvas.getContext("2d")!;
  const bCtx = bumpCanvas.getContext("2d")!;

  cCtx.fillStyle = "#262c29";
  cCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = "#e6e6e6";
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "#7a7a7a";
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 6500; i++) {
    const x = Math.floor(rand() * size);
    const y = Math.floor(rand() * size);
    const v = rand();
    const s = v > 0.72 ? 2 : 1;
    const base = Math.floor(24 + v * 40);
    cCtx.fillStyle = `rgb(${base + 2}, ${base + 4}, ${base + 1})`;
    cCtx.fillRect(x, y, s, s);

    const bv = Math.floor(45 + v * 165);
    bCtx.fillStyle = `rgb(${bv}, ${bv}, ${bv})`;
    bCtx.fillRect(x, y, s, s);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);

  map.colorSpace = THREE.SRGBColorSpace;
  for (const tex of [map, roughnessMap, bumpMap]) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.needsUpdate = true;
  }

  return {
    map,
    roughnessMap,
    bumpMap,
    dispose: () => {
      map.dispose();
      roughnessMap.dispose();
      bumpMap.dispose();
    },
  };
}

/** Generates organic soil / deep nocturnal turf variation for roadside berms. */
export function createGroundPBRTextures(): PBRTextureSet {
  const size = 512;
  const rand = mulberry32(3117);

  const colorCanvas = document.createElement("canvas");
  const roughCanvas = document.createElement("canvas");
  const bumpCanvas = document.createElement("canvas");
  colorCanvas.width = roughCanvas.width = bumpCanvas.width = size;
  colorCanvas.height = roughCanvas.height = bumpCanvas.height = size;

  const cCtx = colorCanvas.getContext("2d")!;
  const rCtx = roughCanvas.getContext("2d")!;
  const bCtx = bumpCanvas.getContext("2d")!;

  cCtx.fillStyle = "#1d2420";
  cCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = "#e4e4e4";
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, size, size);

  // Broad soil, mossy turf & rocky slate patches
  for (let i = 0; i < 78; i++) {
    const px = rand() * size;
    const py = rand() * size;
    const rad = 22 + rand() * 58;
    const patchType = rand();
    const grad = cCtx.createRadialGradient(px, py, 3, px, py, rad);
    if (patchType < 0.36) {
      grad.addColorStop(0, "rgba(21, 26, 23, 0.55)");
      grad.addColorStop(1, "rgba(21, 26, 23, 0)");
    } else if (patchType < 0.72) {
      grad.addColorStop(0, "rgba(40, 53, 38, 0.48)");
      grad.addColorStop(1, "rgba(40, 53, 38, 0)");
    } else {
      grad.addColorStop(0, "rgba(44, 50, 47, 0.44)");
      grad.addColorStop(1, "rgba(44, 50, 47, 0)");
    }
    cCtx.fillStyle = grad;
    cCtx.fillRect(px - rad, py - rad, rad * 2, rad * 2);

    const rGrad = rCtx.createRadialGradient(px, py, 3, px, py, rad);
    const rTone = patchType > 0.72 ? 185 : 230;
    rGrad.addColorStop(0, `rgba(${rTone}, ${rTone}, ${rTone}, 0.5)`);
    rGrad.addColorStop(1, "rgba(228, 228, 228, 0)");
    rCtx.fillStyle = rGrad;
    rCtx.fillRect(px - rad, py - rad, rad * 2, rad * 2);
  }

  // Fine soil clods, crushed stone grit & dry blade grain
  for (let i = 0; i < 16000; i++) {
    const x = Math.floor(rand() * size);
    const y = Math.floor(rand() * size);
    const v = rand();
    const s = v > 0.86 ? 2 : 1;
    const r = Math.floor(24 + v * 34);
    const g = Math.floor(30 + v * 38);
    const bl = Math.floor(25 + v * 30);
    cCtx.fillStyle = `rgb(${r}, ${g}, ${bl})`;
    cCtx.fillRect(x, y, s, s);

    const b = Math.floor(45 + v * 165);
    bCtx.fillStyle = `rgb(${b}, ${b}, ${b})`;
    bCtx.fillRect(x, y, s, s);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);

  map.colorSpace = THREE.SRGBColorSpace;
  for (const tex of [map, roughnessMap, bumpMap]) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(16, 12);
    tex.needsUpdate = true;
  }

  return {
    map,
    roughnessMap,
    bumpMap,
    dispose: () => {
      map.dispose();
      roughnessMap.dispose();
      bumpMap.dispose();
    },
  };
}

/** Generates weathered slab-lined concrete for truck-stop parking lots & islands. */
export function createConcretePBRTextures(): PBRTextureSet {
  const size = 512;
  const rand = mulberry32(7841);

  const colorCanvas = document.createElement("canvas");
  const roughCanvas = document.createElement("canvas");
  const bumpCanvas = document.createElement("canvas");
  colorCanvas.width = roughCanvas.width = bumpCanvas.width = size;
  colorCanvas.height = roughCanvas.height = bumpCanvas.height = size;

  const cCtx = colorCanvas.getContext("2d")!;
  const rCtx = roughCanvas.getContext("2d")!;
  const bCtx = bumpCanvas.getContext("2d")!;

  cCtx.fillStyle = "#282f2b";
  cCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = "#d8d8d8";
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "#848484";
  bCtx.fillRect(0, 0, size, size);

  // Subtle concrete weathering + diesel oil spots
  for (let i = 0; i < 40; i++) {
    const px = rand() * size;
    const py = rand() * size;
    const rad = 14 + rand() * 34;
    const dark = rand() > 0.35;
    const grad = cCtx.createRadialGradient(px, py, 2, px, py, rad);
    grad.addColorStop(
      0,
      dark ? "rgba(12, 15, 13, 0.32)" : "rgba(42, 48, 44, 0.22)"
    );
    grad.addColorStop(1, "rgba(28, 34, 30, 0)");
    cCtx.fillStyle = grad;
    cCtx.fillRect(px - rad, py - rad, rad * 2, rad * 2);
  }

  // Expansion joint grid every 128px
  cCtx.strokeStyle = "rgba(10, 13, 11, 0.68)";
  cCtx.lineWidth = 2;
  bCtx.strokeStyle = "#484848";
  bCtx.lineWidth = 3;
  for (let g = 0; g < size; g += 128) {
    cCtx.beginPath();
    cCtx.moveTo(g, 0);
    cCtx.lineTo(g, size);
    cCtx.moveTo(0, g);
    cCtx.lineTo(size, g);
    cCtx.stroke();

    bCtx.beginPath();
    bCtx.moveTo(g, 0);
    bCtx.lineTo(g, size);
    bCtx.moveTo(0, g);
    bCtx.lineTo(size, g);
    bCtx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);

  map.colorSpace = THREE.SRGBColorSpace;
  for (const tex of [map, roughnessMap, bumpMap]) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 2);
    tex.needsUpdate = true;
  }

  return {
    map,
    roughnessMap,
    bumpMap,
    dispose: () => {
      map.dispose();
      roughnessMap.dispose();
      bumpMap.dispose();
    },
  };
}

/** Soft elliptical ambient-occlusion contact shadow decal texture. */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createRadialGradient(64, 64, 10, 64, 64, 62);
  grad.addColorStop(0, "rgba(3, 5, 4, 0.78)");
  grad.addColorStop(0.55, "rgba(3, 5, 4, 0.36)");
  grad.addColorStop(1, "rgba(3, 5, 4, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/** Atmospheric midnight-navy to misty-horizon sky dome gradient (eliminates harsh black void). */
export function createNightSkyTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  const rand = mulberry32(9012);

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, "#0b121a"); // Zenith deep midnight navy
  grad.addColorStop(0.42, "#101923");
  grad.addColorStop(0.72, "#17212b"); // Slate-charcoal mist band
  grad.addColorStop(0.88, "#1e2a36"); // Muted misty horizon glow behind ridge
  grad.addColorStop(1.0, "#121a22");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 512);

  // Faint upper-sky atmospheric stars (subtle, low contrast)
  for (let i = 0; i < 42; i++) {
    const sx = rand() * 128;
    const sy = rand() * 230;
    const alpha = 0.08 + rand() * 0.22;
    const rad = rand() > 0.85 ? 1.2 : 0.7;
    ctx.fillStyle = `rgba(210, 226, 244, ${alpha})`;
    ctx.beginPath();
    ctx.arc(sx, sy, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Soft longitudinal gradient texture for semi-truck volumetric headlight cones. */
export function createHeadlightBeamTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;

  // Forward cone fading smoothly from source (bottom y=128) toward tip (top y=0)
  const vGrad = ctx.createLinearGradient(0, 128, 0, 0);
  vGrad.addColorStop(0.0, "rgba(255, 244, 214, 0.36)");
  vGrad.addColorStop(0.32, "rgba(255, 240, 200, 0.14)");
  vGrad.addColorStop(0.78, "rgba(240, 246, 232, 0.03)");
  vGrad.addColorStop(1.0, "rgba(240, 246, 232, 0)");
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, 128, 128);

  // Soft lateral vignette mask
  ctx.globalCompositeOperation = "destination-in";
  const hGrad = ctx.createLinearGradient(0, 0, 128, 0);
  hGrad.addColorStop(0, "rgba(255,255,255,0)");
  hGrad.addColorStop(0.28, "rgba(255,255,255,0.85)");
  hGrad.addColorStop(0.5, "rgba(255,255,255,1)");
  hGrad.addColorStop(0.72, "rgba(255,255,255,0.85)");
  hGrad.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = hGrad;
  ctx.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Soft circular warm radial gradient projected on asphalt under streetlamp heads. */
export function createRoadLightPoolTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, "rgba(255, 216, 168, 0.34)");
  grad.addColorStop(0.38, "rgba(255, 212, 160, 0.16)");
  grad.addColorStop(0.75, "rgba(219, 234, 254, 0.04)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Soft volumetric light-cone sprite texture for overhead highway streetlamps. */
export function createLampHaloTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;

  // Vertical cone fading from fixture (top y=0) down toward road (bottom y=128)
  const vGrad = ctx.createLinearGradient(0, 0, 0, 128);
  vGrad.addColorStop(0.0, "rgba(255, 224, 180, 0.55)");
  vGrad.addColorStop(0.22, "rgba(255, 216, 168, 0.24)");
  vGrad.addColorStop(0.68, "rgba(255, 216, 168, 0.05)");
  vGrad.addColorStop(1.0, "rgba(255, 216, 168, 0)");
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, 128, 128);

  // Soft lateral vignette so the cone edges never look hard
  ctx.globalCompositeOperation = "destination-in";
  const hGrad = ctx.createLinearGradient(0, 0, 128, 0);
  hGrad.addColorStop(0.0, "rgba(255,255,255,0)");
  hGrad.addColorStop(0.32, "rgba(255,255,255,0.75)");
  hGrad.addColorStop(0.5, "rgba(255,255,255,1)");
  hGrad.addColorStop(0.68, "rgba(255,255,255,0.75)");
  hGrad.addColorStop(1.0, "rgba(255,255,255,0)");
  ctx.fillStyle = hGrad;
  ctx.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Reflective interstate-green highway directional sign texture. */
export function createHighwaySignTexture(
  headline: string,
  subline: string,
  badge?: string
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 224;
  const ctx = canvas.getContext("2d")!;

  // Interstate green plate
  ctx.fillStyle = "#10442a";
  ctx.fillRect(0, 0, 512, 224);

  // Subtle retroreflective sheen band
  const sheen = ctx.createLinearGradient(0, 0, 512, 224);
  sheen.addColorStop(0, "rgba(255,255,255,0.06)");
  sheen.addColorStop(1, "rgba(0,0,0,0.12)");
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, 512, 224);

  // Crisp inner reflective border
  ctx.strokeStyle = "#e8eee9";
  ctx.lineWidth = 6;
  ctx.strokeRect(12, 12, 488, 200);

  if (badge) {
    ctx.fillStyle = "#27d968";
    ctx.fillRect(32, 34, 152, 34);
    ctx.fillStyle = "#08120c";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText(badge, 44, 58);
  }

  ctx.fillStyle = "#f3f4ef";
  ctx.font = "bold 42px sans-serif";
  ctx.fillText(headline, 32, badge ? 124 : 96);

  ctx.fillStyle = "#cde2d4";
  ctx.font = "500 28px sans-serif";
  ctx.fillText(subline, 32, badge ? 174 : 152);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** Realistic weathered off-white thermoplastic "PrixTrip" road-surface stencil texture. */
export function createRoadBrandTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const rand = mulberry32(5521);

  ctx.clearRect(0, 0, 1024, 256);

  // Softened 1-2px edge off-white thermoplastic paint stretched longitudinally along the lane
  ctx.save();
  ctx.translate(512, 128);
  ctx.scale(1.18, 0.96);
  ctx.shadowColor = "rgba(212, 220, 216, 0.45)";
  ctx.shadowBlur = 2.5;
  ctx.fillStyle = "#d4dcd8";
  ctx.font = "800 162px system-ui, -apple-system, 'Segoe UI', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("PrixTrip", 0, 4);
  ctx.restore();

  // Subtract two longitudinal tire-wear fade streaks & asphalt micro-grain pores
  ctx.save();
  ctx.globalCompositeOperation = "destination-out";

  for (const ty of [74, 182]) {
    const wearGrad = ctx.createLinearGradient(0, ty - 26, 0, ty + 26);
    wearGrad.addColorStop(0, "rgba(0, 0, 0, 0)");
    wearGrad.addColorStop(0.5, "rgba(0, 0, 0, 0.28)");
    wearGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = wearGrad;
    ctx.fillRect(0, ty - 26, 1024, 52);
  }

  for (let i = 0; i < 4200; i++) {
    const px = rand() * 1024;
    const py = rand() * 256;
    const sz = rand() > 0.8 ? 2.2 : 1.3;
    const alpha = 0.14 + rand() * 0.28;
    ctx.fillStyle = `rgba(0, 0, 0, ${alpha})`;
    ctx.fillRect(px, py, sz, sz);
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/** Backlit roadside pylon sign texture ("HUB A" / PrixPack emblem). */
export function createPylonSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#0c1410";
  ctx.fillRect(0, 0, 256, 128);

  // Subtle emerald frame
  ctx.strokeStyle = "rgba(39, 217, 104, 0.65)";
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, 244, 116);

  // BrandMark emblem on left
  const bx = 22;
  const by = 28;
  const bs = 52;
  ctx.fillStyle = "#101b15";
  ctx.fillRect(bx, by, bs, bs);
  ctx.strokeStyle = "rgba(74, 222, 128, 0.6)";
  ctx.lineWidth = 2;
  ctx.strokeRect(bx, by, bs, bs);

  const sc = bs / 28;
  ctx.beginPath();
  ctx.moveTo(bx + 7.5 * sc, by + 18.5 * sc);
  ctx.lineTo(bx + 13.5 * sc, by + 9.5 * sc);
  ctx.lineTo(bx + 20.5 * sc, by + 9.5 * sc);
  ctx.lineTo(bx + 14.5 * sc, by + 18.5 * sc);
  ctx.closePath();
  ctx.fillStyle = "#22C55E";
  ctx.fill();

  // "HUB A" pill + "PRIXPACK" label
  ctx.fillStyle = "#27d968";
  ctx.fillRect(90, 26, 74, 24);
  ctx.fillStyle = "#08120c";
  ctx.font = "800 15px system-ui, -apple-system, 'Segoe UI', sans-serif";
  ctx.textBaseline = "middle";
  ctx.fillText("HUB A", 104, 39);

  ctx.fillStyle = "#eef3f0";
  ctx.font = "700 26px system-ui, -apple-system, 'Segoe UI', sans-serif";
  ctx.fillText("PrixPack", 90, 74);

  ctx.fillStyle = "#8fd1a8";
  ctx.font = "600 12px system-ui, -apple-system, 'Segoe UI', sans-serif";
  ctx.fillText("CORRIDOR STOP", 90, 98);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** High-contrast PrixPack trailer-side branding decal for the semi-truck body. */
export function createPrixPackTrailerDecalTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;

  ctx.clearRect(0, 0, 1024, 256);

  // Geometric BrandMark badge on the left
  const bx = 132;
  const by = 56;
  const bs = 144;
  const r = 32;

  ctx.beginPath();
  ctx.moveTo(bx + r, by);
  ctx.lineTo(bx + bs - r, by);
  ctx.quadraticCurveTo(bx + bs, by, bx + bs, by + r);
  ctx.lineTo(bx + bs, by + bs - r);
  ctx.quadraticCurveTo(bx + bs, by + bs, bx + bs - r, by + bs);
  ctx.lineTo(bx + r, by + bs);
  ctx.quadraticCurveTo(bx, by + bs, bx, by + bs - r);
  ctx.lineTo(bx, by + r);
  ctx.quadraticCurveTo(bx, by, bx + r, by);
  ctx.closePath();
  ctx.fillStyle = "#0E1612";
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = "rgba(74, 222, 128, 0.55)";
  ctx.stroke();

  const scale = bs / 28;
  ctx.beginPath();
  ctx.moveTo(bx + 7.5 * scale, by + 18.5 * scale);
  ctx.lineTo(bx + 13.5 * scale, by + 9.5 * scale);
  ctx.lineTo(bx + 20.5 * scale, by + 9.5 * scale);
  ctx.lineTo(bx + 14.5 * scale, by + 18.5 * scale);
  ctx.closePath();
  ctx.fillStyle = "#22C55E";
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(bx + 7.5 * scale, by + 9.5 * scale);
  ctx.lineTo(bx + 11.2 * scale, by + 9.5 * scale);
  ctx.lineTo(bx + 9.2 * scale, by + 12.6 * scale);
  ctx.lineTo(bx + 7.5 * scale, by + 12.6 * scale);
  ctx.closePath();
  ctx.fillStyle = "rgba(243, 246, 244, 0.92)";
  ctx.fill();

  // Bold "PrixPack" wordmark
  ctx.fillStyle = "#eef3f0";
  ctx.font = "800 132px system-ui, -apple-system, 'Segoe UI', sans-serif";
  ctx.textBaseline = "middle";
  ctx.fillText("PrixPack", 312, 130);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}
