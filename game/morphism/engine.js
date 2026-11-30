/* ============================================================================
   Morphism Lab — group engine (DOM-free; works in the browser and in Node)

   A group is { id, label, n, names[], table[a][b], inv[], order[], gens[],
   additive }. The identity is always element 0. table[a][b] is the product
   a·b; for groups of maps this means "first b, then a" (rightmost first).
   No Cayley table is typed by hand: every group is generated from a rule.
   ============================================================================ */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Engine = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const SUB = '₀₁₂₃₄₅₆₇₈₉', SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const sub = n => String(n).replace(/\d/g, d => SUB[d]);
  const sup = n => String(n).replace(/\d/g, d => SUP[d]);
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);

  /* ---------- construction ---------- */
  // values[0] must be the identity. op(a, b) returns a value; key(v) a string.
  function makeGroup({ id, label, values, key, op, name, gens, additive = false }) {
    const n = values.length;
    const index = new Map(values.map((v, i) => [key(v), i]));
    const table = values.map(a => values.map(b => {
      const k = index.get(key(op(a, b)));
      if (k === undefined) throw new Error(`${id}: not closed`);
      return k;
    }));
    for (let x = 0; x < n; x++) if (table[0][x] !== x || table[x][0] !== x) throw new Error(`${id}: element 0 is not the identity`);
    const inv = new Array(n).fill(-1);
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (table[a][b] === 0) inv[a] = b;
    if (inv.includes(-1)) throw new Error(`${id}: missing inverse`);
    const order = new Array(n);
    for (let a = 0; a < n; a++) { let k = 1, x = a; while (x !== 0) { x = table[x][a]; k++; } order[a] = k; }
    return { id, label, n, names: values.map(name), table, inv, order, gens: gens.map(g => index.get(key(g))), additive };
  }

  function cyclicProduct(mods, opts = {}) {
    const values = [[]];
    for (const m of mods) { const next = []; for (const v of values.splice(0)) for (let a = 0; a < m; a++) next.push(v.concat(a)); values.push(...next); }
    const label = opts.label || mods.map(m => 'Z' + sub(m)).join('×');
    const gens = mods.map((_, i) => mods.map((m, j) => (i === j ? 1 % m : 0)));
    return makeGroup({
      id: opts.id || 'Z' + mods.join('x'), label, values, gens, additive: !opts.names,
      key: v => v.join(','), op: (a, b) => a.map((x, i) => (x + b[i]) % mods[i]),
      name: v => (opts.names ? opts.names[v.join(',')] : mods.length === 1 ? String(v[0]) : '(' + v.join(',') + ')'),
    });
  }

  // D_n = < r, s | r^n = s^2 = e, s r = r^-1 s >, elements r^k s^f
  function dihedral(n) {
    const values = [];
    for (const f of [0, 1]) for (let k = 0; k < n; k++) values.push([k, f]);
    return makeGroup({
      id: 'D' + n, label: 'D' + sub(n), values, gens: [[1, 0], [0, 1]],
      key: v => v.join(','),
      op: (a, b) => [((a[0] + (a[1] ? -b[0] : b[0])) % n + n) % n, a[1] ^ b[1]],
      name: ([k, f]) => (k === 0 && !f ? 'e' : (k === 0 ? '' : k === 1 ? 'r' : 'r' + sup(k)) + (f ? 's' : '')),
    });
  }

  // permutation groups on {0..m-1}; (a·b)(x) = a(b(x))
  function cycleName(p) {
    const seen = new Array(p.length).fill(false); let out = '';
    for (let i = 0; i < p.length; i++) {
      if (seen[i] || p[i] === i) continue;
      const cyc = []; let j = i; while (!seen[j]) { seen[j] = true; cyc.push(j + 1); j = p[j]; }
      out += '(' + cyc.join(' ') + ')';
    }
    return out || 'e';
  }
  function permGroup(id, label, m, genPerms) {
    const key = p => p.join(''), op = (a, b) => b.map(x => a[x]);
    const idp = Array.from({ length: m }, (_, i) => i);
    const seen = new Map([[key(idp), idp]]), queue = [idp];
    for (let h = 0; h < queue.length; h++) for (const g of genPerms) {
      const y = op(g, queue[h]); if (!seen.has(key(y))) { seen.set(key(y), y); queue.push(y); }
    }
    const values = [...seen.values()].sort((a, b) => (key(a) < key(b) ? -1 : 1));
    return makeGroup({ id, label, values, key, op, name: cycleName, gens: genPerms });
  }

  // Q8 = {±1, ±i, ±j, ±k}; value [sign, unit] with unit 0..3 = 1, i, j, k
  function quaternion() {
    const U = [[[1, 0], [1, 1], [1, 2], [1, 3]], [[1, 1], [-1, 0], [1, 3], [-1, 2]], [[1, 2], [-1, 3], [-1, 0], [1, 1]], [[1, 3], [1, 2], [-1, 1], [-1, 0]]];
    const values = []; for (let u = 0; u < 4; u++) for (const s of [1, -1]) values.push([s, u]);
    return makeGroup({
      id: 'Q8', label: 'Q' + sub(8), values, gens: [[1, 1], [1, 2]],
      key: v => v.join(','), op: (a, b) => { const [s, u] = U[a[1]][b[1]]; return [a[0] * b[0] * s, u]; },
      name: ([s, u]) => (s < 0 ? '−' : '') + '1ijk'[u],
    });
  }

  /* ---------- library ---------- */
  const MAKERS = [
    ['Z1', () => cyclicProduct([1], { id: 'Z1', label: '{e}', names: { '0': 'e' } })],
    ['Z2', () => cyclicProduct([2])], ['Z3', () => cyclicProduct([3])], ['Z4', () => cyclicProduct([4])],
    ['V4', () => cyclicProduct([2, 2], { id: 'V4', label: 'V' + sub(4), names: { '0,0': 'e', '0,1': 'a', '1,0': 'b', '1,1': 'ab' } })],
    ['Z5', () => cyclicProduct([5])], ['Z6', () => cyclicProduct([6])], ['Z2x3', () => cyclicProduct([2, 3])],
    ['S3', () => permGroup('S3', 'S' + sub(3), 3, [[1, 2, 0], [1, 0, 2]])],
    ['Z7', () => cyclicProduct([7])], ['Z8', () => cyclicProduct([8])], ['Z2x4', () => cyclicProduct([2, 4])], ['Z2x2x2', () => cyclicProduct([2, 2, 2])],
    ['D4', () => dihedral(4)], ['Q8', quaternion],
    ['Z9', () => cyclicProduct([9])], ['Z3x3', () => cyclicProduct([3, 3])],
    ['Z10', () => cyclicProduct([10])], ['D5', () => dihedral(5)],
    ['Z12', () => cyclicProduct([12])], ['Z2x6', () => cyclicProduct([2, 6])], ['D6', () => dihedral(6)],
    ['A4', () => permGroup('A4', 'A' + sub(4), 4, [[1, 2, 0, 3], [1, 0, 3, 2]])],
    ['S4', () => permGroup('S4', 'S' + sub(4), 4, [[1, 2, 3, 0], [1, 0, 2, 3]])],
  ];
  const cache = new Map();
  const IDS = MAKERS.map(m => m[0]);
  function lib(id) {
    if (!cache.has(id)) { const m = MAKERS.find(x => x[0] === id); if (!m) throw new Error('unknown group ' + id); cache.set(id, m[1]()); }
    return cache.get(id);
  }

  /* ---------- structure ---------- */
  const isAbelian = G => G.table.every((row, a) => row.every((v, b) => v === G.table[b][a]));
  const center = G => G.table.map((_, a) => a).filter(a => G.table[a].every((v, b) => v === G.table[b][a]));
  function generated(G, subset) {
    const seen = new Set([0]), queue = [0];
    for (let h = 0; h < queue.length; h++) for (const g of subset) { const y = G.table[g][queue[h]]; if (!seen.has(y)) { seen.add(y); queue.push(y); } }
    return [...seen].sort((a, b) => a - b);
  }
  const isSubgroup = (G, S) => { const set = new Set(S); return set.has(0) && S.every(a => S.every(b => set.has(G.table[a][G.inv[b]]))); };
  const isNormal = (G, S) => { const set = new Set(S); return S.every(h => G.table.every((_, g) => set.has(G.table[G.table[g][h]][G.inv[g]]))); };
  function subgroupAsGroup(G, S) {          // S sorted, contains 0
    const pos = new Map(S.map((x, i) => [x, i]));
    const table = S.map(a => S.map(b => pos.get(G.table[a][b])));
    const gens = []; let span = [0];
    for (const x of S) if (!span.includes(x)) { gens.push(x); span = generated(G, gens); }
    return { id: null, label: null, n: S.length, names: S.map(x => G.names[x]), table, inv: S.map(x => pos.get(G.inv[x])), order: S.map(x => G.order[x]), gens: gens.map(x => pos.get(x)), additive: G.additive };
  }
  function leftCosets(G, S) {               // list of cosets gS, the first is S itself
    const seen = new Set(), out = [];
    for (let g = 0; g < G.n; g++) { if (seen.has(g)) continue; const c = S.map(h => G.table[g][h]).sort((a, b) => a - b); c.forEach(x => seen.add(x)); out.push(c); }
    return out;
  }
  function invariants(G) {
    const orderCounts = {}; G.order.forEach(o => { orderCounts[o] = (orderCounts[o] || 0) + 1; });
    return { n: G.n, abelian: isAbelian(G), center: center(G).length, orderCounts, maxOrder: Math.max(...G.order), involutions: orderCounts[2] || 0 };
  }
  const signature = G => { const v = invariants(G); return [v.n, v.abelian ? 1 : 0, v.center, Object.keys(v.orderCounts).sort((a, b) => a - b).map(k => k + ':' + v.orderCounts[k]).join(',')].join('|'); };

  /* ---------- homomorphisms ---------- */
  // imgs[i] is the proposed image of G.gens[i]. The map is extended along words
  // in the generators and then tested on every pair.
  function extendHom(G, H, imgs) {
    const map = new Array(G.n).fill(-1); map[0] = 0; const queue = [0];
    for (let h = 0; h < queue.length; h++) for (let i = 0; i < G.gens.length; i++) {
      const y = G.table[G.gens[i]][queue[h]];
      if (map[y] === -1) { map[y] = H.table[imgs[i]][map[queue[h]]]; queue.push(y); }
    }
    for (let i = 0; i < G.gens.length; i++) if (map[G.gens[i]] !== imgs[i]) return { map, isHom: false, witness: null, genClash: i };
    let witness = null;
    for (let a = 0; a < G.n && !witness; a++) for (let b = 0; b < G.n; b++) if (map[G.table[a][b]] !== H.table[map[a]][map[b]]) { witness = [a, b]; break; }
    return { map, isHom: !witness, witness };
  }
  const isHomMap = (G, H, map) => G.table.every((row, a) => row.every((v, b) => map[v] === H.table[map[a]][map[b]]));
  function allHoms(G, H) {
    const out = [], imgs = [];
    (function rec(i) {
      if (i === G.gens.length) { const r = extendHom(G, H, imgs); if (r.isHom) out.push({ imgs: imgs.slice(), map: r.map }); return; }
      const og = G.order[G.gens[i]];
      for (let h = 0; h < H.n; h++) if (og % H.order[h] === 0) { imgs[i] = h; rec(i + 1); }
    })(0);
    return out;
  }
  function homInfo(G, H, map) {
    const kernel = [], fibres = new Map();
    map.forEach((h, g) => { if (h === 0) kernel.push(g); if (!fibres.has(h)) fibres.set(h, []); fibres.get(h).push(g); });
    const image = [...fibres.keys()].sort((a, b) => a - b);
    return { kernel, image, fibres, injective: kernel.length === 1, surjective: image.length === H.n };
  }
  function isomorphism(G, H) {              // a bijective homomorphism G -> H, or null
    if (G.n !== H.n || signature(G) !== signature(H)) return null;
    for (const h of allHoms(G, H)) if (new Set(h.map).size === G.n) return h.map;
    return null;
  }
  const classifyCache = new Map();
  function classify(G) {                    // label of the library group isomorphic to G, or null
    const sig = signature(G);
    if (!classifyCache.has(sig)) classifyCache.set(sig, IDS.map(lib).filter(L => signature(L) === sig));
    for (const L of classifyCache.get(sig)) if (isomorphism(G, L)) return L.label;
    return null;
  }

  return { lib, IDS, makeGroup, cyclicProduct, dihedral, permGroup, quaternion, isAbelian, center, generated, isSubgroup, isNormal, subgroupAsGroup, leftCosets, invariants, signature, extendHom, isHomMap, allHoms, homInfo, isomorphism, classify, gcd, sub, sup };
});
