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

function writePixelBlock(
  data: Uint8ClampedArray,
  size: number,
  x: number,
  y: number,
  s: number,
  r: number,
  g: number,
  b: number,
) {
  const maxX = Math.min(size, x + s);
  const maxY = Math.min(size, y + s);
  for (let py = y; py < maxY; py++) {
    const rowOffset = py * size;
    for (let px = x; px < maxX; px++) {
      const idx = (rowOffset + px) * 4;
      data[idx] = r;
      data[idx + 1] = g;
      data[idx + 2] = b;
      data[idx + 3] = 255;
    }
  }
}

function fillUniformImageData(
  data: Uint8ClampedArray,
  r: number,
  g: number,
  b: number,
) {
  for (let i = 0; i < data.length; i += 4) {
    data[i] = r;
    data[i + 1] = g;
    data[i + 2] = b;
    data[i + 3] = 255;
  }
}

export interface PBRTextureSet {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  dispose: () => void;
}

/**
 * Generates paired damp highway asphalt PBR maps using direct typed-array
 * pixel buffers (`putImageData`) instead of thousands of `fillRect` calls.
 */
export function createAsphaltPBRTextures(compact = false): PBRTextureSet {
  const size = compact ? 256 : 512;
  const count = compact ? 4000 : 16000;
  const rand = mulberry32(4109);

  const colorCanvas = document.createElement("canvas");
  const roughCanvas = document.createElement("canvas");
  const bumpCanvas = document.createElement("canvas");
  colorCanvas.width = roughCanvas.width = bumpCanvas.width = size;
  colorCanvas.height = roughCanvas.height = bumpCanvas.height = size;

  const cCtx = colorCanvas.getContext("2d")!;
  const rCtx = roughCanvas.getContext("2d")!;
  const bCtx = bumpCanvas.getContext("2d")!;

  const cImg = cCtx.createImageData(size, size);
  const bImg = bCtx.createImageData(size, size);
  fillUniformImageData(cImg.data, 25, 30, 27); // #191e1b
  fillUniformImageData(bImg.data, 128, 128, 128); // #808080

  for (let i = 0; i < count; i++) {
    const x = Math.floor(rand() * size);
    const y = Math.floor(rand() * size);
    const v = rand();
    const s = !compact && v > 0.85 ? 2 : 1;

    const lum = Math.floor(18 + v * 28);
    writePixelBlock(cImg.data, size, x, y, s, lum, lum + 3, lum + 1);

    const bVal = Math.floor(95 + v * 65);
    writePixelBlock(bImg.data, size, x, y, s, bVal, bVal, bVal);
  }

  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  rCtx.fillStyle = "#d8d8d8";
  rCtx.fillRect(0, 0, size, size);

  const scale = size / 512;
  const trackCenters = [0.22, 0.36, 0.64, 0.78];
  for (const cxRatio of trackCenters) {
    const cx = cxRatio * size;
    const width = 44 * scale;

    const cGrad = cCtx.createLinearGradient(cx - width, 0, cx + width, 0);
    cGrad.addColorStop(0, "rgba(12, 15, 13, 0)");
    cGrad.addColorStop(0.5, "rgba(12, 15, 13, 0.55)");
    cGrad.addColorStop(1, "rgba(12, 15, 13, 0)");
    cCtx.fillStyle = cGrad;
    cCtx.fillRect(cx - width, 0, width * 2, size);

    const rGrad = rCtx.createLinearGradient(cx - width, 0, cx + width, 0);
    rGrad.addColorStop(0, "rgba(105, 105, 105, 0)");
    rGrad.addColorStop(0.5, "rgba(98, 98, 98, 0.88)");
    rGrad.addColorStop(1, "rgba(105, 105, 105, 0)");
    rCtx.fillStyle = rGrad;
    rCtx.fillRect(cx - width, 0, width * 2, size);
  }

  for (let i = 0; i < 14; i++) {
    const px = rand() * size;
    const py = rand() * size;
    const rad = (28 + rand() * 54) * scale;
    const patch = rCtx.createRadialGradient(px, py, 2 * scale, px, py, rad);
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
    tex.anisotropy = compact ? 2 : 4;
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
export function createGravelPBRTextures(compact = false): PBRTextureSet {
  const size = compact ? 128 : 256;
  const count = compact ? 1625 : 6500;
  const rand = mulberry32(9271);

  const colorCanvas = document.createElement("canvas");
  const roughCanvas = document.createElement("canvas");
  const bumpCanvas = document.createElement("canvas");
  colorCanvas.width = roughCanvas.width = bumpCanvas.width = size;
  colorCanvas.height = roughCanvas.height = bumpCanvas.height = size;

  const cCtx = colorCanvas.getContext("2d")!;
  const rCtx = roughCanvas.getContext("2d")!;
  const bCtx = bumpCanvas.getContext("2d")!;

  const cImg = cCtx.createImageData(size, size);
  const bImg = bCtx.createImageData(size, size);
  fillUniformImageData(cImg.data, 21, 25, 22); // #151916
  fillUniformImageData(bImg.data, 122, 122, 122); // #7a7a7a

  for (let i = 0; i < count; i++) {
    const x = Math.floor(rand() * size);
    const y = Math.floor(rand() * size);
    const v = rand();
    const s = !compact && v > 0.72 ? 2 : 1;
    const base = Math.floor(14 + v * 28);
    writePixelBlock(cImg.data, size, x, y, s, base + 2, base + 3, base);

    const bv = Math.floor(60 + v * 140);
    writePixelBlock(bImg.data, size, x, y, s, bv, bv, bv);
  }

  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  rCtx.fillStyle = "#ececec";
  rCtx.fillRect(0, 0, size, size);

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
export function createGroundPBRTextures(compact = false): PBRTextureSet {
  const size = compact ? 256 : 512;
  const count = compact ? 4000 : 16000;
  const rand = mulberry32(3117);
  const scale = size / 512;

  const colorCanvas = document.createElement("canvas");
  const roughCanvas = document.createElement("canvas");
  const bumpCanvas = document.createElement("canvas");
  colorCanvas.width = roughCanvas.width = bumpCanvas.width = size;
  colorCanvas.height = roughCanvas.height = bumpCanvas.height = size;

  const cCtx = colorCanvas.getContext("2d")!;
  const rCtx = roughCanvas.getContext("2d")!;
  const bCtx = bumpCanvas.getContext("2d")!;

  cCtx.fillStyle = "#121714";
  cCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = "#e6e6e6";
  rCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 72; i++) {
    const px = rand() * size;
    const py = rand() * size;
    const rad = (22 + rand() * 58) * scale;
    const patchType = rand();
    const grad = cCtx.createRadialGradient(px, py, 3 * scale, px, py, rad);
    if (patchType < 0.38) {
      grad.addColorStop(0, "rgba(14, 17, 15, 0.5)");
      grad.addColorStop(1, "rgba(14, 17, 15, 0)");
    } else if (patchType < 0.72) {
      grad.addColorStop(0, "rgba(31, 37, 26, 0.42)");
      grad.addColorStop(1, "rgba(31, 37, 26, 0)");
    } else {
      grad.addColorStop(0, "rgba(34, 39, 37, 0.36)");
      grad.addColorStop(1, "rgba(34, 39, 37, 0)");
    }
    cCtx.fillStyle = grad;
    cCtx.fillRect(px - rad, py - rad, rad * 2, rad * 2);

    const rGrad = rCtx.createRadialGradient(px, py, 3 * scale, px, py, rad);
    const rTone = patchType > 0.72 ? 195 : 235;
    rGrad.addColorStop(0, `rgba(${rTone}, ${rTone}, ${rTone}, 0.45)`);
    rGrad.addColorStop(1, "rgba(230, 230, 230, 0)");
    rCtx.fillStyle = rGrad;
    rCtx.fillRect(px - rad, py - rad, rad * 2, rad * 2);
  }

  const cImg = cCtx.getImageData(0, 0, size, size);
  const bImg = bCtx.createImageData(size, size);
  fillUniformImageData(bImg.data, 128, 128, 128);

  for (let i = 0; i < count; i++) {
    const x = Math.floor(rand() * size);
    const y = Math.floor(rand() * size);
    const v = rand();
    const s = !compact && v > 0.86 ? 2 : 1;
    const r = Math.floor(15 + v * 22);
    const g = Math.floor(19 + v * 25);
    const bl = Math.floor(16 + v * 19);
    writePixelBlock(cImg.data, size, x, y, s, r, g, bl);

    const b = Math.floor(55 + v * 145);
    writePixelBlock(bImg.data, size, x, y, s, b, b, b);
  }

  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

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
export function createConcretePBRTextures(compact = false): PBRTextureSet {
  const size = compact ? 256 : 512;
  const scale = size / 512;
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

  for (let i = 0; i < 40; i++) {
    const px = rand() * size;
    const py = rand() * size;
    const rad = (14 + rand() * 34) * scale;
    const dark = rand() > 0.35;
    const grad = cCtx.createRadialGradient(px, py, 2 * scale, px, py, rad);
    grad.addColorStop(
      0,
      dark ? "rgba(12, 15, 13, 0.32)" : "rgba(42, 48, 44, 0.22)",
    );
    grad.addColorStop(1, "rgba(28, 34, 30, 0)");
    cCtx.fillStyle = grad;
    cCtx.fillRect(px - rad, py - rad, rad * 2, rad * 2);
  }

  const gridStep = size / 4;
  cCtx.strokeStyle = "rgba(10, 13, 11, 0.68)";
  cCtx.lineWidth = compact ? 1.2 : 2;
  bCtx.strokeStyle = "#484848";
  bCtx.lineWidth = compact ? 2 : 3;
  for (let g = 0; g < size; g += gridStep) {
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

/**
 * Generates a lightweight 6-face `THREE.CubeTexture` on 2D canvases (0 WebGL render passes,
 * <0.5ms CPU, zero `PMREMGenerator` shader compilation) for glossy truck cab/chrome/glass
 * reflections.
 */
export function createStudioCubeTexture(): THREE.CubeTexture {
  const faces = [
    ["#8a9690", "#4b5550", "#171d1a"], // +x balanced neutral studio side
    ["#84928b", "#47524d", "#151c19"], // -x balanced cool studio side
    ["#b8c4be", "#707d77", "#3f4944"], // +y overhead studio strip
    ["#141b18", "#0e1311", "#080b0a"], // -y dark ground
    ["#47544d", "#242d28", "#101613"], // +z front horizon
    ["#3b4741", "#1d2521", "#0d120f"], // -z rear horizon
  ] as const;

  const canvases = faces.map(([top, mid, bot]) => {
    const canvas = document.createElement("canvas");
    canvas.width = 16;
    canvas.height = 16;
    const ctx = canvas.getContext("2d")!;
    const grad = ctx.createLinearGradient(0, 0, 0, 16);
    grad.addColorStop(0, top);
    grad.addColorStop(0.55, mid);
    grad.addColorStop(1, bot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 16, 16);
    return canvas;
  });

  const cubeTex = new THREE.CubeTexture(canvases);
  cubeTex.colorSpace = THREE.SRGBColorSpace;
  cubeTex.needsUpdate = true;
  return cubeTex;
}

/** Atmospheric midnight-navy to misty-horizon sky dome gradient (eliminates harsh black void). */
export function createNightSkyTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  const rand = mulberry32(9012);

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, "#070b12");
  grad.addColorStop(0.42, "#0b111a");
  grad.addColorStop(0.72, "#111922");
  grad.addColorStop(0.88, "#16202a");
  grad.addColorStop(1.0, "#0c1218");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 512);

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

  const vGrad = ctx.createLinearGradient(0, 128, 0, 0);
  vGrad.addColorStop(0.0, "rgba(255, 244, 214, 0.36)");
  vGrad.addColorStop(0.32, "rgba(255, 240, 200, 0.14)");
  vGrad.addColorStop(0.78, "rgba(240, 246, 232, 0.03)");
  vGrad.addColorStop(1.0, "rgba(240, 246, 232, 0)");
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, 128, 128);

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

  const vGrad = ctx.createLinearGradient(0, 0, 0, 128);
  vGrad.addColorStop(0.0, "rgba(255, 224, 180, 0.55)");
  vGrad.addColorStop(0.22, "rgba(255, 216, 168, 0.24)");
  vGrad.addColorStop(0.68, "rgba(255, 216, 168, 0.05)");
  vGrad.addColorStop(1.0, "rgba(255, 216, 168, 0)");
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, 128, 128);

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
  badge?: string,
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 224;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#10442a";
  ctx.fillRect(0, 0, 512, 224);

  const sheen = ctx.createLinearGradient(0, 0, 512, 224);
  sheen.addColorStop(0, "rgba(255,255,255,0.06)");
  sheen.addColorStop(1, "rgba(0,0,0,0.12)");
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, 512, 224);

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

/** High-contrast PrixPack trailer-side branding decal for the opening hero frame. */
export function createPrixPackTrailerDecalTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;

  ctx.clearRect(0, 0, 1024, 256);

  const glow = ctx.createRadialGradient(480, 128, 20, 480, 128, 420);
  glow.addColorStop(0, "rgba(39, 217, 104, 0.14)");
  glow.addColorStop(0.6, "rgba(39, 217, 104, 0.04)");
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1024, 256);

  const bx = 92;
  const by = 52;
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

  ctx.fillStyle = "#f4f7f5";
  ctx.font = "700 112px system-ui, -apple-system, 'Segoe UI', sans-serif";
  ctx.textBaseline = "middle";
  ctx.fillText("PrixPack", 274, 114);

  ctx.fillStyle = "#27d968";
  ctx.fillRect(278, 174, 48, 5);

  ctx.fillStyle = "#9fd8b5";
  ctx.font = "600 26px system-ui, -apple-system, 'Segoe UI', sans-serif";
  ctx.fillText("BY PRIXTRIP  •  CORRIDOR FREIGHT", 342, 177);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}
