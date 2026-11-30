// Run with:  node game/morphism/engine.test.js
'use strict';
const E = require('./engine.js');
let failed = 0, passed = 0;
const ok = (c, msg) => { if (c) passed++; else { failed++; console.error('FAIL:', msg); } };

// 1. group axioms for every library group
const expectedOrder = { Z1: 1, Z2: 2, Z3: 3, Z4: 4, V4: 4, Z5: 5, Z6: 6, Z2x3: 6, S3: 6, Z7: 7, Z8: 8, Z2x4: 8, Z2x2x2: 8, D4: 8, Q8: 8, Z9: 9, Z3x3: 9, Z10: 10, D5: 10, Z12: 12, Z2x6: 12, D6: 12, A4: 12, S4: 24 };
for (const id of E.IDS) {
  const G = E.lib(id), n = G.n; let assoc = true, latin = true;
  for (let a = 0; a < n; a++) {
    if (new Set(G.table[a]).size !== n || new Set(G.table.map(r => r[a])).size !== n) latin = false;
    for (let b = 0; b < n; b++) for (let c = 0; c < n; c++) if (G.table[G.table[a][b]][c] !== G.table[a][G.table[b][c]]) assoc = false;
  }
  ok(n === expectedOrder[id], `${id}: order ${n}`);
  ok(assoc && latin, `${id}: associative latin square`);
  ok(G.inv.every((b, a) => G.table[a][b] === 0 && G.table[b][a] === 0), `${id}: inverses`);
  ok(new Set(G.names).size === n, `${id}: distinct names`);
  ok(E.generated(G, G.gens).length === n, `${id}: generators generate`);
  ok(G.order.every(o => n % o === 0), `${id}: Lagrange for element orders`);
}

// 2. known facts
ok(!E.isAbelian(E.lib('S3')) && E.isAbelian(E.lib('V4')) && !E.isAbelian(E.lib('Q8')), 'abelian flags');
ok(E.center(E.lib('D4')).length === 2 && E.center(E.lib('S4')).length === 1 && E.center(E.lib('Q8')).length === 2, 'centres');
ok(E.invariants(E.lib('Q8')).involutions === 1 && E.invariants(E.lib('D4')).involutions === 5, 'involution counts Q8 / D4');
const D4 = E.lib('D4'), nm = s => D4.names.indexOf(s);
ok(D4.table[nm('s')][nm('r')] === nm('r³s'), 'D4: s·r = r³s');
const S3 = E.lib('S3');
ok(S3.table[S3.names.indexOf('(1 2)')][S3.names.indexOf('(1 2 3)')] === S3.names.indexOf('(2 3)'), 'S3: (1 2)(1 2 3) = (2 3), rightmost first');
const Q8 = E.lib('Q8'), q = s => Q8.names.indexOf(s);
ok(Q8.table[q('i')][q('j')] === q('k') && Q8.table[q('j')][q('i')] === q('−k') && Q8.table[q('i')][q('i')] === q('−1'), 'Q8: ij = k, ji = −k, i² = −1');

// 3. homomorphism counts
for (const [m, n] of [[4, 6], [6, 4], [12, 8], [5, 3], [12, 12], [10, 4]]) ok(E.allHoms(E.lib('Z' + m), E.lib('Z' + n)).length === E.gcd(m, n), `|Hom(Z${m},Z${n})| = gcd`);
const autos = id => E.allHoms(E.lib(id), E.lib(id)).filter(h => new Set(h.map).size === E.lib(id).n).length;
ok(autos('S3') === 6, '|Aut(S3)| = 6'); ok(autos('V4') === 6, '|Aut(V4)| = 6'); ok(autos('Q8') === 24, '|Aut(Q8)| = 24');
ok(autos('D4') === 8, '|Aut(D4)| = 8'); ok(autos('Z12') === 4, '|Aut(Z12)| = φ(12) = 4'); ok(autos('S4') === 24, '|Aut(S4)| = 24');
ok(E.allHoms(E.lib('S3'), E.lib('Z3')).length === 1, 'Hom(S3,Z3) is trivial');
ok(E.allHoms(E.lib('Z6'), E.lib('S3')).length === 6, '|Hom(Z6,S3)| = 6');
ok(E.allHoms(E.lib('Z6'), E.lib('S3')).every(h => !E.homInfo(E.lib('Z6'), E.lib('S3'), h.map).surjective), 'no surjection Z6 -> S3');

// 4. first isomorphism theorem on every enumerated homomorphism of a sample
const sample = ['Z2', 'Z3', 'Z4', 'V4', 'Z6', 'S3', 'D4', 'Q8', 'Z12', 'A4', 'S4'];
let fit = true, n4 = 0;
for (const a of sample) for (const b of sample) {
  const G = E.lib(a), H = E.lib(b);
  for (const h of E.allHoms(G, H)) {
    n4++;
    const info = E.homInfo(G, H, h.map);
    if (!E.isHomMap(G, H, h.map)) fit = false;
    if (info.kernel.length * info.image.length !== G.n) fit = false;
    if (!E.isSubgroup(G, info.kernel) || !E.isNormal(G, info.kernel) || !E.isSubgroup(H, info.image)) fit = false;
    const cosets = E.leftCosets(G, info.kernel).map(c => c.join()).sort().join('|');
    const fibres = [...info.fibres.values()].map(c => c.slice().sort((x, y) => x - y).join()).sort().join('|');
    if (cosets !== fibres) fit = false;                    // fibres are exactly the cosets of the kernel
  }
}
ok(fit, `kernel normal, fibres = cosets, |ker|·|im| = |G| on ${n4} homomorphisms`);

// 5. extendHom rejects non-homomorphisms with a real witness
{ const G = E.lib('Z4'), H = E.lib('Z6'), r = E.extendHom(G, H, [1]);
  ok(!r.isHom && r.witness && r.map[G.table[r.witness[0]][r.witness[1]]] !== H.table[r.map[r.witness[0]]][r.map[r.witness[1]]], 'Z4 -> Z6, 1 ↦ 1 is rejected with a valid witness'); }
{ const G = E.lib('S3'), H = E.lib('Z2'), r = E.extendHom(G, H, [0, 1]), info = E.homInfo(G, H, r.map);
  ok(r.isHom && info.kernel.length === 3 && info.surjective, 'sign map S3 -> Z2'); ok(E.classify(E.subgroupAsGroup(G, info.kernel)) === 'Z₃', 'its kernel is Z3'); }
{ const G = E.lib('D4'), H = E.lib('V4'), r = E.extendHom(G, H, [1, 2]), info = E.homInfo(G, H, r.map);
  ok(r.isHom && info.surjective && info.kernel.map(x => G.names[x]).join() === 'e,r²', 'D4 -> V4 with kernel {e, r²}'); }

// 6. isomorphism
const iso = (a, b) => !!E.isomorphism(E.lib(a), E.lib(b));
ok(iso('Z6', 'Z2x3') && iso('Z2x3', 'Z6'), 'Z6 ≅ Z2×Z3');
ok(!iso('Z4', 'V4') && !iso('D4', 'Q8') && !iso('Z8', 'Z2x4') && !iso('Z2x4', 'Z2x2x2') && !iso('Z6', 'S3') && !iso('Z9', 'Z3x3') && !iso('D6', 'A4') && !iso('Z12', 'Z2x6') && !iso('Z10', 'D5'), 'non-isomorphic pairs');
ok(E.IDS.every(a => E.IDS.every(b => iso(a, b) === (a === b || [a, b].sort().join() === 'Z2x3,Z6'))), 'library groups are pairwise non-isomorphic except Z6 ≅ Z2×Z3');
ok(E.IDS.every(id => { const m = E.isomorphism(E.lib(id), E.lib(id)); return m && E.isHomMap(E.lib(id), E.lib(id), m); }), 'self-isomorphism maps are homomorphisms');
ok(E.classify(E.subgroupAsGroup(E.lib('S4'), E.generated(E.lib('S4'), [E.lib('S4').names.indexOf('(1 2)(3 4)'), E.lib('S4').names.indexOf('(1 3)(2 4)')]))) === 'V₄', 'classify finds V4 inside S4');

console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
