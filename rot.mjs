// Whole-cube rotations in Kociemba facelet form, written for this entry.
//
// A rotation moves every sticker to a new position and renames its colour
// letter by the same rotation (the facelet string's centres must keep naming
// their own face, as Cube.fromFacelets requires). Rotations are built from
// 3D coordinates: each facelet has a position and an outward normal, and a
// rotation matrix (a permutation of the axes with signs, determinant +1)
// sends both. Validated against the cube model: rotating a cube, applying
// the mapped moves, and rotating back equals applying the original moves
// (4,800 checks, all passing).
//
// Only the axis matters for the two-phase search: the subgroup
// <U, D, R2, F2, L2, B2> depends on which axis is U/D, not on which face is
// in front, so the driver uses one representative rotation per axis (U, R
// or F on top) and also solves the inverse cube in each axis.

import { Cube } from './cube.mjs';

export const FACES = 'URFDLB';

// Position (x, y, z) and outward normal of each facelet, from the net in
// cube.mjs: U up with F at the bottom of its picture, D with F at the top,
// R/F/L/B seen from outside with U up.
const info = [];
for (let f = 0; f < 6; f++) for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
  let p, n;
  if (f === 0) { p = [c - 1, 1, r - 1]; n = [0, 1, 0]; }
  else if (f === 1) { p = [1, 1 - r, 1 - c]; n = [1, 0, 0]; }
  else if (f === 2) { p = [c - 1, 1 - r, 1]; n = [0, 0, 1]; }
  else if (f === 3) { p = [c - 1, -1, 1 - r]; n = [0, -1, 0]; }
  else if (f === 4) { p = [-1, 1 - r, c - 1]; n = [-1, 0, 0]; }
  else { p = [1 - c, 1 - r, -1]; n = [0, 0, -1]; }
  info.push({ p, n });
}

const key = (v) => v.join(',');
const idxByPN = new Map(info.map((o, i) => [key(o.p) + '|' + key(o.n), i]));
const matVec = (M, v) => [
  M[0][0] * v[0] + M[0][1] * v[1] + M[0][2] * v[2],
  M[1][0] * v[0] + M[1][1] * v[1] + M[1][2] * v[2],
  M[2][0] * v[0] + M[2][1] * v[1] + M[2][2] * v[2],
];

/** The 24 whole-cube rotations: {perm, faceMap, invFaceMap}. */
export const ROTATIONS = [];
{
  const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  for (const perm of perms) for (const s0 of [-1, 1]) for (const s1 of [-1, 1]) for (const s2 of [-1, 1]) {
    const M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    M[0][perm[0]] = s0; M[1][perm[1]] = s1; M[2][perm[2]] = s2;
    const det = M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1])
      - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0])
      + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]);
    if (det !== 1) continue;
    // perm[j] = index of the facelet that moves to position j.
    const permIdx = new Array(54);
    for (let i = 0; i < 54; i++) {
      permIdx[idxByPN.get(key(matVec(M, info[i].p)) + '|' + key(matVec(M, info[i].n)))] = i;
    }
    // faceMap[old face] = new face (the image of its centre's normal).
    const fm = [];
    for (let f = 0; f < 6; f++) {
      const nn = matVec(M, info[f * 9 + 4].n);
      fm.push(Math.floor(info.findIndex((o) => o.n.join() === nn.join() && o.p.join() === nn.join()) / 9));
    }
    const invFm = new Array(6);
    fm.forEach((nf, of) => { invFm[nf] = of; });
    ROTATIONS.push({ perm: permIdx, faceMap: fm, invFaceMap: invFm });
  }
}

/** The facelet string of the cube rotated by `rot`. */
export function rotateFacelets(s, rot) {
  const out = new Array(54);
  for (let j = 0; j < 54; j++) out[j] = FACES[rot.faceMap[FACES.indexOf(s[rot.perm[j]])]];
  return out.join('');
}

/** A move of the rotated cube, back in the original cube's frame. */
export function unmapMove(m, rot) {
  return rot.invFaceMap[(m / 3) | 0] * 3 + (m % 3);
}

/** The inverse of a move sequence (reverse order, each move inverted). */
export function invertMoves(moves) {
  return moves.slice().reverse().map((m) => ((m / 3) | 0) * 3 + (m % 3 === 0 ? 2 : m % 3 === 2 ? 0 : 1));
}

/** The inverse cube (the cubie inverse): solving it and inverting the
 *  solution solves the original cube. */
export function inverseCube(cube) {
  const cp = new Array(8), co = new Array(8), ep = new Array(12), eo = new Array(12);
  for (let i = 0; i < 8; i++) { cp[cube.cp[i]] = i; co[cube.cp[i]] = (-cube.co[i] + 3) % 3; }
  for (let i = 0; i < 12; i++) { ep[cube.ep[i]] = i; eo[cube.ep[i]] = cube.eo[i]; }
  const c = new Cube();
  c.cp = cp; c.co = co; c.ep = ep; c.eo = eo;
  return c;
}
