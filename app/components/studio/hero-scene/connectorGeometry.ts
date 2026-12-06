import { BufferGeometry, ExtrudeGeometry, Path, Shape } from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { ConnectorKind } from "./sceneConfig";

type Point = [number, number];

// Draws a closed polygon whose corners are replaced by tangent quadratic
// fillets, giving continuous outlines without overlapping primitives.
function roundedPolygon<T extends Path>(target: T, points: Point[], radii: number[]) {
  const count = points.length;
  points.forEach(([x, y], index) => {
    const [px, py] = points[(index - 1 + count) % count];
    const [nx, ny] = points[(index + 1) % count];
    const toPrev = Math.hypot(px - x, py - y);
    const toNext = Math.hypot(nx - x, ny - y);
    const radius = Math.min(radii[index], toPrev / 2, toNext / 2);
    const inX = x + ((px - x) / toPrev) * radius;
    const inY = y + ((py - y) / toPrev) * radius;
    const outX = x + ((nx - x) / toNext) * radius;
    const outY = y + ((ny - y) / toNext) * radius;
    if (index === 0) target.moveTo(inX, inY);
    else target.lineTo(inX, inY);
    target.quadraticCurveTo(x, y, outX, outY);
  });
  target.closePath();
  return target;
}

function stadium<T extends Path>(target: T, halfLength: number, radius: number) {
  target.moveTo(-halfLength, -radius);
  target.lineTo(halfLength, -radius);
  target.absarc(halfLength, 0, radius, -Math.PI / 2, Math.PI / 2, false);
  target.lineTo(-halfLength, radius);
  target.absarc(-halfLength, 0, radius, Math.PI / 2, (3 * Math.PI) / 2, false);
  return target;
}

function crossShape() {
  const a = 0.42;
  const h = 1.25;
  const outer = 0.3;
  const inner = 0.2;
  const points: Point[] = [
    [-a, h], [a, h], [a, a], [h, a], [h, -a], [a, -a],
    [a, -h], [-a, -h], [-a, -a], [-h, -a], [-h, a], [-a, a],
  ];
  const radii = points.map((_, index) => (index % 3 === 2 ? inner : outer));
  return roundedPolygon(new Shape(), points, radii);
}

function bridgeShape() {
  const w = 1.25;
  const top = 0.8;
  const foot = -0.8;
  const t = 0.48;
  const points: Point[] = [
    [-w, foot], [-w, top], [w, top], [w, foot],
    [w - t, foot], [w - t, top - t], [-w + t, top - t], [-w + t, foot],
  ];
  const radii = [0.18, 0.42, 0.42, 0.18, 0.18, 0.24, 0.24, 0.18];
  return roundedPolygon(new Shape(), points, radii);
}

function linkShape() {
  const shape = stadium(new Shape(), 0.75, 0.66);
  shape.holes.push(stadium(new Path(), 0.75, 0.32));
  return shape;
}

const outlines: Record<ConnectorKind, () => Shape> = {
  cross: crossShape,
  bridge: bridgeShape,
  link: linkShape,
};

const depths: Record<ConnectorKind, number> = {
  cross: 0.36,
  bridge: 0.4,
  link: 0.26,
};

export function createConnectorGeometry(kind: ConnectorKind): BufferGeometry {
  const extruded = new ExtrudeGeometry(outlines[kind](), {
    depth: depths[kind],
    curveSegments: 16,
    steps: 1,
    bevelEnabled: true,
    bevelThickness: 0.21,
    bevelSize: 0.16,
    bevelSegments: 10,
  });
  // ExtrudeGeometry is non-indexed, which shades every triangle flat. Welding
  // shared positions and recomputing normals gives continuous bevel highlights.
  extruded.deleteAttribute("normal");
  extruded.deleteAttribute("uv");
  const smooth = mergeVertices(extruded, 1e-4);
  extruded.dispose();
  smooth.computeVertexNormals();
  // Cap triangles span the whole outline; averaging their boundary normals
  // with the bevel tilts them and shows the triangulation. The bevel meets
  // the cap tangentially, so the exact cap normal is also correct there.
  smooth.computeBoundingBox();
  const { min, max } = smooth.boundingBox!;
  const positions = smooth.getAttribute("position");
  const normals = smooth.getAttribute("normal");
  for (let index = 0; index < positions.count; index += 1) {
    const z = positions.getZ(index);
    if (Math.abs(z - max.z) < 1e-4) normals.setXYZ(index, 0, 0, 1);
    else if (Math.abs(z - min.z) < 1e-4) normals.setXYZ(index, 0, 0, -1);
  }
  smooth.center();
  return smooth;
}
