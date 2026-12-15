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

  cCtx.fillStyle = "#151916";
  cCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = "#ececec";
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "#7a7a7a";
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 6500; i++) {
    const x = Math.floor(rand() * size);
    const y = Math.floor(rand() * size);
    const v = rand();
    const s = v > 0.72 ? 2 : 1;
    const base = Math.floor(14 + v * 28);
    cCtx.fillStyle = `rgb(${base + 2}, ${base + 3}, ${base})`;
    cCtx.fillRect(x, y, s, s);

    const bv = Math.floor(60 + v * 140);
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

  cCtx.fillStyle = "#0e1510";
  cCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = "#efefef";
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, size, size);

  // Broad soil & moss patches
  for (let i = 0; i < 65; i++) {
    const px = rand() * size;
    const py = rand() * size;
    const rad = 24 + rand() * 58;
    const warmSoil = rand() > 0.65;
    const grad = cCtx.createRadialGradient(px, py, 2, px, py, rad);
    grad.addColorStop(
      0,
      warmSoil ? "rgba(28, 25, 19, 0.34)" : "rgba(18, 34, 23, 0.34)"
    );
    grad.addColorStop(1, "rgba(14, 21, 16, 0)");
    cCtx.fillStyle = grad;
    cCtx.fillRect(px - rad, py - rad, rad * 2, rad * 2);
  }

  // Fine organic blade/earth grain
  for (let i = 0; i < 9000; i++) {
    const x = Math.floor(rand() * size);
    const y = Math.floor(rand() * size);
    const v = rand();
    const g = Math.floor(15 + v * 20);
    cCtx.fillStyle = `rgb(${g - 3}, ${g + 4}, ${g - 1})`;
    cCtx.fillRect(x, y, 2, 2);

    const b = Math.floor(85 + v * 90);
    bCtx.fillStyle = `rgb(${b}, ${b}, ${b})`;
    bCtx.fillRect(x, y, 2, 2);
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

  cCtx.fillStyle = "#1c221e";
  cCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = "#dedede";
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

/** Atmospheric late-night / post-dusk horizon dome gradient (eliminates harsh black void). */
export function createNightSkyTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, "#040706"); // Zenith deep obsidian
  grad.addColorStop(0.45, "#070d0b");
  grad.addColorStop(0.76, "#0d1714"); // Atmospheric mist band
  grad.addColorStop(0.92, "#14221b"); // Subtle horizon glow above hills
  grad.addColorStop(1.0, "#080c0a");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 256);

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
  grad.addColorStop(0, "rgba(255, 236, 202, 0.25)");
  grad.addColorStop(0.42, "rgba(255, 230, 192, 0.11)");
  grad.addColorStop(0.78, "rgba(215, 236, 224, 0.03)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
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
