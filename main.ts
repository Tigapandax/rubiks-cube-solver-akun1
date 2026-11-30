// My own Kociemba two-phase solver (written from the algorithm, not copied).
// Compact, deterministic (node budget only, never the clock).
// Faces U,R,F,D,L,B (order URFDLB). Moves 0..17 = U,U2,U',R,R2,R',F,F2,F',D,D2,D',L,L2,L',B,B2,B'.
const N_SLICE = 495, N_FLIP = 2048, N_TWIST = 2187;
const N_URF = 20160, N_URUL = 1320, N_UBDF = 1320;
function factorial(n) { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; }
function Cnk(n, k) {
  if (k < 0 || k > n) return 0;
  let r = 1;
  for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1);
  return r;
}
function rotL(a, lo, hi) { const t = a[lo]; for (let i = lo; i < hi; i++) a[i] = a[i + 1]; a[hi] = t; }
function rotR(a, lo, hi) { const t = a[hi]; for (let i = hi; i > lo; i--) a[i] = a[i - 1]; a[lo] = t; }
// ---- Cube ----
class Cube {
  constructor() {
    this.cp = [0, 1, 2, 3, 4, 5, 6, 7];
    this.co = [0, 0, 0, 0, 0, 0, 0, 0];
    this.ep = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
    this.eo = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  }
  cmul(m) {
    const cp = this.cp, co = this.co;
    const ncp = new Array(8), nco = new Array(8);
    for (let i = 0; i < 8; i++) { ncp[i] = cp[m.cp[i]]; nco[i] = (co[m.cp[i]] + m.co[i]) % 3; }
    this.cp = ncp; this.co = nco; return this;
  }
  emul(m) {
    const ep = this.ep, eo = this.eo;
    const nep = new Array(12), neo = new Array(12);
    for (let i = 0; i < 12; i++) { nep[i] = ep[m.ep[i]]; neo[i] = (eo[m.ep[i]] + m.eo[i]) % 2; }
    this.ep = nep; this.eo = neo; return this;
  }
  turn(m) { const b = BASIC[(m / 3) | 0]; for (let i = 0; i < (m % 3) + 1; i++) { this.cmul(b); this.emul(b); } return this; }
  apply(moves) { for (const m of moves) this.turn(m); return this; }
  solved() {
    for (let i = 0; i < 8; i++) if (this.cp[i] !== i || this.co[i] !== 0) return false;
    for (let i = 0; i < 12; i++) if (this.ep[i] !== i || this.eo[i] !== 0) return false;
    return true;
  }
  inverse() {
    const c = new Cube();
    for (let i = 0; i < 8; i++) { c.cp[this.cp[i]] = i; c.co[this.cp[i]] = (3 - this.co[i]) % 3; }
    for (let i = 0; i < 12; i++) { c.ep[this.ep[i]] = i; c.eo[this.ep[i]] = this.eo[i]; }
    return c;
  }
  fromFacelets(s) {
    const col = { U: 0, R: 1, F: 2, D: 3, L: 4, B: 5 };
    const f = s.split('').map(c => col[c]);
    const CF = [[8, 9, 20], [6, 18, 38], [0, 36, 47], [2, 45, 11], [29, 26, 15], [27, 44, 24], [33, 53, 42], [35, 17, 51]];
    const EF = [[5, 10], [7, 19], [3, 37], [1, 46], [32, 16], [28, 25], [30, 43], [34, 52], [23, 12], [21, 41], [50, 39], [48, 14]];
    const CC = [[0, 1, 2], [0, 2, 4], [0, 4, 5], [0, 5, 1], [3, 2, 1], [3, 4, 2], [3, 5, 4], [3, 1, 5]];
    const EC = [[0, 1], [0, 2], [0, 4], [0, 5], [3, 1], [3, 2], [3, 4], [3, 5], [2, 1], [2, 4], [5, 4], [5, 1]];
    for (let i = 0; i < 8; i++) {
      const colors = [f[CF[i][0]], f[CF[i][1]], f[CF[i][2]]].slice().sort((a, b) => a - b).join('');
      let found = -1, oFound = 0;
      for (let c = 0; c < 8; c++) {
        const cc = CC[c].slice().sort((a, b) => a - b).join('');
        if (cc === colors) { found = c; break; }
      }
      this.cp[i] = found;
      for (let o = 0; o < 3; o++) if (f[CF[i][o]] === CC[found][0]) oFound = o;
      this.co[i] = oFound;
    }
    for (let i = 0; i < 12; i++) {
      const colors = [f[EF[i][0]], f[EF[i][1]]].slice().sort((a, b) => a - b).join('');
      let found = -1;
      for (let e = 0; e < 12; e++) {
        const ec = EC[e].slice().sort((a, b) => a - b).join('');
        if (ec === colors) { found = e; break; }
      }
      this.ep[i] = found;
      this.eo[i] = f[EF[i][0]] === EC[found][0] ? 0 : 1;
    }
    return this;
  }
}
// ---- basic moves (face turns U R F D L B) ----
const BASIC = [
  { cp: [3, 0, 1, 2, 4, 5, 6, 7], co: [0, 0, 0, 0, 0, 0, 0, 0], ep: [3, 0, 1, 2, 4, 5, 6, 7, 8, 9, 10, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [4, 1, 2, 0, 7, 5, 6, 3], co: [2, 0, 0, 1, 1, 0, 0, 2], ep: [8, 1, 2, 3, 11, 5, 6, 7, 4, 9, 10, 0], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [1, 5, 2, 3, 0, 4, 6, 7], co: [1, 2, 0, 0, 2, 1, 0, 0], ep: [0, 9, 2, 3, 4, 8, 6, 7, 1, 5, 10, 11], eo: [0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0] },
  { cp: [0, 1, 2, 3, 5, 6, 7, 4], co: [0, 0, 0, 0, 0, 0, 0, 0], ep: [0, 1, 2, 3, 5, 6, 7, 4, 8, 9, 10, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [0, 2, 6, 3, 4, 1, 5, 7], co: [0, 1, 2, 0, 0, 2, 1, 0], ep: [0, 1, 10, 3, 4, 5, 9, 7, 8, 2, 6, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [0, 1, 3, 7, 4, 5, 2, 6], co: [0, 0, 1, 2, 0, 0, 2, 1], ep: [0, 1, 2, 11, 4, 5, 6, 10, 8, 9, 3, 7], eo: [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1] },
];
const MOVES = ['U', 'U2', "U'", 'R', 'R2', "R'", 'F', 'F2', "F'", 'D', 'D2', "D'", 'L', 'L2', "L'", 'B', 'B2', "B'"];
const moveName = m => MOVES[m];
// phase-2 moves: U,D any power + R2,F2,L2,B2
const MOVES2 = [0, 1, 2, 4, 7, 9, 10, 11, 13, 16];
const IN2 = new Uint8Array(18);
for (const m of MOVES2) IN2[m] = 1;
// a quarter turn flips corner parity; a half turn does not
const PARITY_MOVE = [0, 1].map(p => Array.from({ length: 18 }, (_, m) => p ^ ((m % 3) !== 1 ? 1 : 0)));
function cornerParity(cube) {
  let s = 0; const cp = cube.cp;
  for (let i = 7; i >= 1; i--) for (let j = i - 1; j >= 0; j--) if (cp[j] > cp[i]) s++;
  return s % 2;
}
// next moves: no face twice running; opposite faces only in the order U D, R L, F B
const NEXT1 = Array.from({ length: 7 }, (_, last) => {
  const out = [];
  for (let face = 0; face < 6; face++) if (last === 6 || (face !== last && face !== last - 3)) for (let p = 0; p < 3; p++) out.push(face * 3 + p);
  return out;
});
const NEXT2 = Array.from({ length: 7 }, (_, last) => MOVES2.filter(m => last === 6 || (((m / 3) | 0) !== last && ((m / 3) | 0) !== last - 3)));
// ---- coordinates (permutation index over a subset of cubies; fromEnd ranks from the far end) ----
function permCoord(corners, start, end, fromEnd) {
  const maxOur = end - start, maxB = factorial(maxOur + 1), maxAll = corners ? 7 : 11;
  const name = corners ? 'cp' : 'ep';
  const our = new Array(maxOur + 1).fill(0);
  return {
    get(cube) {
      const perm = cube[name];
      for (let i = 0; i <= maxOur; i++) our[i] = -1;
      let a = 0, b = 0, x = 0;
      if (fromEnd) {
        for (let j = maxAll; j >= 0; j--) {
          if (start <= perm[j] && perm[j] <= end) { a += Cnk(maxAll - j, x + 1); our[maxOur - x] = perm[j]; x++; }
        }
      } else {
        for (let j = 0; j <= maxAll; j++) {
          if (start <= perm[j] && perm[j] <= end) { a += Cnk(j, x + 1); our[x] = perm[j]; x++; }
        }
      }
      for (let j = maxOur; j >= 0; j--) {
        let k = 0;
        while (our[j] !== start + j) { rotL(our, 0, j); k++; }
        b = (j + 1) * b + k;
      }
      return a * maxB + b;
    },
    set(cube, index) {
      for (let i = 0; i <= maxOur; i++) our[i] = i + start;
      let b = index % maxB, a = (index / maxB) | 0;
      const perm = cube[name];
      for (let i = 0; i <= maxAll; i++) perm[i] = -1;
      for (let j = 1; j <= maxOur; j++) {
        let k = b % (j + 1);
        b = (b / (j + 1)) | 0;
        while (k > 0) { rotR(our, 0, j); k--; }
      }
      let x = maxOur;
      if (fromEnd) {
        for (let j = 0; j <= maxAll; j++) {
          const c = Cnk(maxAll - j, x + 1);
          if (a - c >= 0) { perm[j] = our[maxOur - x]; a -= c; x--; }
        }
      } else {
        for (let j = maxAll; j >= 0; j--) {
          const c = Cnk(j, x + 1);
          if (a - c >= 0) { perm[j] = our[x]; a -= c; x--; }
        }
      }
      return cube;
    },
  };
}
const COORD = {
  twist: {
    set(c, v) { let s = 0; for (let i = 6; i >= 0; i--) { c.co[i] = v % 3; s += c.co[i]; v = (v / 3) | 0; } c.co[7] = (3 - s % 3) % 3; return c; },
    get(c) { let v = 0; for (let i = 0; i <= 6; i++) v = 3 * v + c.co[i]; return v; },
  },
  flip: {
    set(c, v) { let s = 0; for (let i = 10; i >= 0; i--) { c.eo[i] = v % 2; s += c.eo[i]; v = (v / 2) | 0; } c.eo[11] = s % 2; return c; },
    get(c) { let v = 0; for (let i = 0; i <= 10; i++) v = 2 * v + c.eo[i]; return v; },
  },
  URFtoDLF: permCoord(true, 0, 5, false),
  URtoUL: permCoord(false, 0, 2, false),
  UBtoDF: permCoord(false, 3, 5, false),
  FRtoBR: permCoord(false, 8, 11, true),
};
// ---- tables ----
function moveTable(corners, coord, size) {
  const tab = new Int32Array(size * 18);
  const cube = new Cube();
  const ap = corners ? 'cmul' : 'emul';
  for (let i = 0; i < size; i++) {
    COORD[coord].set(cube, i);
    for (let j = 0; j < 6; j++) {
      for (let k = 0; k < 3; k++) { cube[ap](BASIC[j]); tab[i * 18 + j * 3 + k] = COORD[coord].get(cube); }
      cube[ap](BASIC[j]);
    }
  }
  return tab;
}
function pruneTable(size, moves, next) {
  const tab = new Int8Array(size).fill(-1);
  tab[0] = 0; let done = 1;
  for (let d = 0; done < size; d++) {
    for (let i = 0; i < size; i++) {
      if (tab[i] !== d) continue;
      for (const m of moves) { const j = next(i, m); if (tab[j] < 0) { tab[j] = d + 1; done++; } }
    }
  }
  return tab;
}
const T = {};
function initTables() {
  if (T.ready) return;
  T.twist = moveTable(true, 'twist', N_TWIST);
  T.flip = moveTable(false, 'flip', N_FLIP);
  T.fr = moveTable(false, 'FRtoBR', 11880);
  T.urf = moveTable(true, 'URFtoDLF', N_URF);
  T.urul = moveTable(false, 'URtoUL', N_URUL);
  T.ubdf = moveTable(false, 'UBtoDF', N_UBDF);
  T.slice = new Int16Array(N_SLICE * 18);
  for (let s = 0; s < N_SLICE; s++) for (let m = 0; m < 18; m++) T.slice[s * 18 + m] = (T.fr[(s * 24) * 18 + m] / 24) | 0;
  T.sperm = new Int8Array(24 * 18);
  for (let p = 0; p < 24; p++) for (let m = 0; m < 18; m++) T.sperm[p * 18 + m] = T.fr[p * 18 + m] % 24;
  const ALL = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17];
  T.sFlip = pruneTable(N_SLICE * N_FLIP, ALL, (i, m) => T.flip[((i / N_SLICE) | 0) * 18 + m] * N_SLICE + T.slice[(i % N_SLICE) * 18 + m]);
  T.sTwist = pruneTable(N_SLICE * N_TWIST, ALL, (i, m) => T.twist[((i / N_SLICE) | 0) * 18 + m] * N_SLICE + T.slice[(i % N_SLICE) * 18 + m]);
  // phase-2 pruning: (URFtoDLF, slicePerm, parity) only. (The single-coordinate
  // URtoUL/UBtoDF tables do NOT fill under phase-2 moves: only 336/1320 states
  // are reachable, because the 3 tracked edges can never enter the slice.)
  T.pUrf = pruneTable(24 * N_URF * 2, MOVES2, (i, m) => (T.urf[(((i / 2 / 24) | 0)) * 18 + m] * 24 + T.sperm[((i / 2) | 0) % 24 * 18 + m]) * 2 + PARITY_MOVE[i % 2][m]);
  T.ready = true;
}

// ---- search: Kociemba two-phase, node budget (deterministic, never the clock) ----
// Tries the cube and its inverse (min2phase's TRY_INVERSE): the two-phase search
// is not symmetric, so one side often finds a shorter solution. Returns the shorter.
function invertMoves(moves) {
  const inv = new Array(moves.length);
  for (let i = 0; i < moves.length; i++) {
    const m = moves[moves.length - 1 - i];
    inv[i] = m % 3 === 1 ? m : m + (m % 3 === 0 ? 2 : -2);
  }
  return inv;
}
function search(cube, maxLength, nodes) {
  const flip0 = COORD.flip.get(cube), twist0 = COORD.twist.get(cube);
  const fr0 = COORD.FRtoBR.get(cube), slice0 = (fr0 / 24) | 0;
  const parity0 = cornerParity(cube);
  const urf0 = COORD.URFtoDLF.get(cube), uru0 = COORD.URtoUL.get(cube), ubd0 = COORD.UBtoDF.get(cube);
  const path = new Int8Array(64);
  let best = null, bestLen = maxLength + 1, spent = 0, stop = false;
  const dist1 = (flip, twist, slice) => Math.max(T.sFlip[N_SLICE * flip + slice], T.sTwist[N_SLICE * twist + slice]);
  const dist2 = (urf, uru, ubd, perm, parity) => T.pUrf[(urf * 24 + perm) * 2 + parity];
  // Solved value of the UBtoDF coordinate is 114, not 0: the combination
  // {3,4,5} ranks as 19 (C(3,1)+C(4,2)+C(5,3)) and the permutation part is 0,
  // so 19*6+0 = 114. (URFtoDLF/URtoUL/FRtoBR all rank 0 when solved.)
  const UBD_SOLVED = 114;
  function phase2(depth, togo, urf, uru, ubd, perm, parity, last) {
    if (++spent > nodes) { stop = true; return false; }
    if (togo === 0) return urf === 0 && uru === 0 && ubd === UBD_SOLVED && perm === 0 && parity === 0;
    if (dist2(urf, uru, ubd, perm, parity) > togo) return false;
    const next = NEXT2[last];
    for (let k = 0; k < next.length; k++) {
      const m = next[k];
      path[depth] = m;
      if (phase2(depth + 1, togo - 1, T.urf[urf * 18 + m], T.urul[uru * 18 + m], T.ubdf[ubd * 18 + m], T.sperm[perm * 18 + m], PARITY_MOVE[parity][m], (m / 3) | 0)) return true;
      if (stop) return false;
    }
    return false;
  }
  function startPhase2(d1) {
    let urf = urf0, uru = uru0, ubd = ubd0, fr = fr0, parity = parity0;
    for (let i = 0; i < d1; i++) {
      const m = path[i];
      urf = T.urf[urf * 18 + m]; uru = T.urul[uru * 18 + m]; ubd = T.ubdf[ubd * 18 + m];
      fr = T.fr[fr * 18 + m]; parity = PARITY_MOVE[parity][m];
    }
    const perm = fr % 24;
    const last = d1 === 0 ? 6 : (path[d1 - 1] / 3) | 0;
    const d2min = dist2(urf, uru, ubd, perm, parity);
    for (let d2 = d2min; d1 + d2 < bestLen; d2++) {
      if (phase2(d1, d2, urf, uru, ubd, perm, parity, last)) {
        best = Array.from(path.subarray(0, d1 + d2));
        bestLen = d1 + d2;
        return;
      }
      if (stop) return;
    }
  }
  function phase1(depth, togo, flip, twist, slice, last) {
    if (++spent > nodes) { stop = true; return; }
    if (togo === 0) {
      if (dist1(flip, twist, slice) === 0) startPhase2(depth);
      return;
    }
    if (dist1(flip, twist, slice) > togo) return;
    const next = NEXT1[last];
    for (let k = 0; k < next.length; k++) {
      const m = next[k];
      path[depth] = m;
      phase1(depth + 1, togo - 1, T.flip[flip * 18 + m], T.twist[twist * 18 + m], T.slice[slice * 18 + m], (m / 3) | 0);
      if (stop) return;
    }
  }
  for (let d1 = 0; d1 < bestLen && !stop; d1++) phase1(0, d1, flip0, twist0, slice0, 6);
  return { moves: best, nodes: Math.min(spent, nodes) };
}
export function solve(cube, { maxLength = 22, nodes = Infinity } = {}) {
  initTables();
  // Asymmetric split: the cube gets most of the budget (hard cubes need it);
  // the inverse is a bonus that often finds a shorter route (min2phase's TRY_INVERSE).
  const main = nodes === Infinity ? Infinity : Math.floor(nodes * 0.75);
  const a = search(cube, maxLength, main);
  const b = search(cube.inverse(), maxLength, nodes === Infinity ? Infinity : nodes - a.nodes);
  let best = a.moves, bestLen = a.moves ? a.moves.length : Infinity;
  if (b.moves) {
    const inv = invertMoves(b.moves);
    if (inv.length < bestLen) { best = inv; bestLen = inv.length; }
  }
  return { moves: best, nodes: a.nodes + b.nodes };
}


// ---- driver: one run over the whole set (10 cubes), node budget only, never the clock ----
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const NODES_PER_CUBE = 70000000;
for (const id of readdirSync(I).sort()) {
  const facelets = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  const cube = new Cube().fromFacelets(facelets);
  const { moves } = solve(cube, { maxLength: 20, nodes: NODES_PER_CUBE });
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), moves ? moves.map(moveName).join(' ') + '\n' : '\n');
}
