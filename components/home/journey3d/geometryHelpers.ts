import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export interface GeometryPartSpec {
  geo: THREE.BufferGeometry;
  pos?: [number, number, number];
  rot?: [number, number, number];
  scale?: [number, number, number];
}

const tempPos = new THREE.Vector3();
const tempEuler = new THREE.Euler();
const tempQuat = new THREE.Quaternion();
const tempScale = new THREE.Vector3();
const tempMat = new THREE.Matrix4();

/**
 * Clones, transforms, normalizes attributes, merges, and disposes intermediate
 * geometries cleanly so repeated static parts render in a single draw call.
 */
export function buildMergedGeometry(
  parts: readonly GeometryPartSpec[],
  keepUv = false,
): THREE.BufferGeometry {
  const transformed: THREE.BufferGeometry[] = [];

  for (const part of parts) {
    const raw = part.geo.clone();
    const g = raw.index ? raw.toNonIndexed() : raw;
    if (g !== raw) raw.dispose();

    if (!keepUv && g.getAttribute("uv")) {
      g.deleteAttribute("uv");
    }

    tempPos.set(...(part.pos ?? [0, 0, 0]));
    tempEuler.set(...(part.rot ?? [0, 0, 0]));
    tempQuat.setFromEuler(tempEuler);
    tempScale.set(...(part.scale ?? [1, 1, 1]));
    tempMat.compose(tempPos, tempQuat, tempScale);
    g.applyMatrix4(tempMat);

    transformed.push(g);
  }

  const merged = mergeGeometries(transformed, false);
  for (const g of transformed) g.dispose();

  if (!merged) {
    return new THREE.BufferGeometry();
  }
  merged.computeBoundingSphere();
  return merged;
}
