#!/usr/bin/env node
// Builds morphism.html from morphism.template.html. Every figure and every
// number in the puzzles is computed with the tested engine of the app.
'use strict';
const fs = require('fs'), path = require('path');
const E = require('../game/morphism/engine.js');
const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const fa = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
const hue = (k, m) => Math.round((215 + (k * 360) / m) % 360);
const idx = (G, name) => { const i = G.names.indexOf(name); if (i < 0) throw new Error('no element ' + name); return i; };

function hom(gId, hId, imgNames) {
  const G = E.lib(gId), H = E.lib(hId), r = E.extendHom(G, H, imgNames.map(n => idx(H, n)));
  if (!r.isHom) throw new Error(`${gId}->${hId} is not a homomorphism`);
  const info = E.homInfo(G, H, r.map);
  return { G, H, map: r.map, info, h: x => hue(info.image.indexOf(x), info.image.length) };
}
const chip = (name, o = {}) => `<span class="chip${o.gen ? ' gen' : ''}${o.ker ? ' ker' : ''}${o.dim ? ' dim' : ''}" style="${o.h == null ? '' : `--h:${o.h}`}"><b>${esc(name)}</b>${o.to ? `<i>↦ ${esc(o.to)}</i>` : ''}</span>`;
const plainField = G => `<div class="field"><div class="fl">${G.label}</div><div class="chips">${G.names.map((n, i) => chip(n, { gen: G.gens.includes(i) && i !== 0 })).join('')}</div></div>`;
function mapFields(f) {
  const { G, H, map, info } = f, img = new Set(info.image);
  const g = `<div class="field"><div class="fl">G = ${G.label}</div><div class="chips">${G.names.map((n, i) => chip(n, { gen: G.gens.includes(i) && i !== 0, ker: map[i] === 0, h: f.h(map[i]), to: H.names[map[i]] })).join('')}</div></div>`;
  const h = `<div class="field"><div class="fl">H = ${H.label}</div><div class="chips">${H.names.map((n, i) => chip(n, img.has(i) ? { h: f.h(i) } : { dim: true })).join('')}</div></div>`;
  return `<div class="two">${g}<div class="arrow">φ<br>⟶</div>${h}</div>`;
}
function cosetBoxes(f) {
  const { G, H, info } = f;
  return `<div class="cosets">${info.image.map(h => { const m = info.fibres.get(h), rep = G.names[m[0]];
    const name = h === 0 ? 'ker φ' : G.additive ? `${rep} + K` : `${rep}K`;
    return `<div class="coset" style="--h:${f.h(h)}"><div class="chips">${m.map(x => chip(G.names[x], { h: f.h(h) })).join('')}</div><div class="cap">${esc(name)} ↦ ${esc(H.names[h])}</div></div>`; }).join('')}</div>`;
}
function cayley(G, order, label, colour, groupOf, corner) {
  const sep = i => groupOf && i + 1 < order.length && groupOf(order[i]) !== groupOf(order[i + 1]);
  const cell = (t, x, s) => `<${t} style="--h:${colour(x)}" class="${s ? 'sr' : ''}">${esc(label(x))}</${t}>`;
  let out = `<table class="cay"><tr><th class="corner">${corner || (G.additive ? '+' : '·')}</th>${order.map((x, j) => cell('th', x, sep(j))).join('')}</tr>`;
  order.forEach((a, i) => { out += `<tr class="${sep(i) ? 'sb' : ''}">${cell('th', a)}${order.map((b, j) => cell('td', G.table[a][b], sep(j))).join('')}</tr>`; });
  return out + '</table>';
}
const sortedCayley = f => cayley(f.G, [].concat(...f.info.image.map(h => f.info.fibres.get(h))), x => f.G.names[x], x => f.h(f.map[x]), x => f.map[x]);
const setOf = (G, S) => '{' + S.map(x => G.names[x]).join(', ') + '}';
const setShort = (G, S, label) => (S.length > 6 ? label : setOf(G, S) + ' ≅ ' + label);

const F = {};
// 3.1 the board
F.FIG_BOARD = `<div class="two">${plainField(E.lib('D4'))}<div class="arrow">φ<br>⟶</div>${plainField(E.lib('V4'))}</div>`;
// 3.2 building a map: the sign map, and a failed attempt with its witness
const sign = hom('S3', 'Z2', ['0', '1']);
F.FIG_SIGN = mapFields(sign);
{ const G = E.lib('S3'), H = E.lib('Z2'), r = E.extendHom(G, H, [idx(H, '1'), idx(H, '1')]);
  if (r.isHom) throw new Error('expected a failure');
  const [a, b] = r.witness, ab = G.table[a][b];
  F.BAD_LHS = `φ(${G.names[a]}·${G.names[b]}) = φ(${G.names[ab]}) = ${H.names[r.map[ab]]}`;
  F.BAD_RHS = `φ(${G.names[a]}) + φ(${G.names[b]}) = ${H.names[r.map[a]]} + ${H.names[r.map[b]]} = ${H.names[H.table[r.map[a]][r.map[b]]]}`; }
// 3.3 kernel, cosets, collapse
const red = hom('Z12', 'Z4', ['1']);
F.FIG_RED = mapFields(red); F.FIG_RED_COSETS = cosetBoxes(red); F.FIG_RED_CAYLEY = sortedCayley(red);
if (setOf(red.G, red.info.kernel) !== '{0, 4, 8}') throw new Error('kernel of Z12->Z4 changed');
// 4 theory example: D4 -> V4
const d4 = hom('D4', 'V4', ['a', 'b']);
F.FIG_D4 = mapFields(d4); F.FIG_D4_CAYLEY = sortedCayley(d4);
if (setOf(d4.G, d4.info.kernel) !== '{e, r²}') throw new Error('kernel of D4->V4 changed');

// puzzle 1 (with answer): all homomorphisms Z12 -> Z8
{ const G = E.lib('Z12'), H = E.lib('Z8'), homs = E.allHoms(G, H);
  if (homs.length !== E.gcd(12, 8)) throw new Error('count mismatch');
  F.P1_COUNT = fa(homs.length);
  F.P1_ROWS = homs.map(hm => { const info = E.homInfo(G, H, hm.map);
    const kl = E.classify(E.subgroupAsGroup(G, info.kernel)), il = E.classify(E.subgroupAsGroup(H, info.image));
    return `<tr><td class="m">1 ↦ ${H.names[hm.imgs[0]]}</td><td class="m">${setShort(G, info.kernel, kl)}</td><td class="m">${setShort(H, info.image, il)}</td><td class="m">12 = ${info.kernel.length} · ${info.image.length}</td><td class="m">Z₁₂ / ${kl} ≅ ${il}</td></tr>`; }).join('');
  const pick = hom('Z12', 'Z8', ['2']);
  F.P1_FIG = mapFields(pick) + cosetBoxes(pick);
  const bad = E.extendHom(G, H, [idx(H, '1')]); if (bad.isHom) throw new Error('1->1 should fail'); }

// puzzle 2 (no answer): S4 -> S3, and two anonymous tables (D4 and Q8)
F.P2_BOARD = `<div class="two">${plainField(E.lib('S4'))}<div class="arrow">φ<br>⟶</div>${plainField(E.lib('S3'))}</div>`;
{ // deterministic shuffles so the PDF is reproducible
  const rnd = (s => () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648)(20261130);
  const shuffle = n => { const p = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } return p; };
  const anon = (id, letters) => { const G = E.lib(id), p = shuffle(G.n), lab = []; p.forEach((x, pos) => { lab[x] = letters[pos]; });
    return cayley(G, p, x => lab[x], x => hue(p.indexOf(x), G.n), null, '∗'); };
  if (E.isomorphism(E.lib('D4'), E.lib('Q8'))) throw new Error('D4 and Q8 should differ');
  F.P2_TABLES = `<div class="two tables"><div><div class="fl">جدول الف</div>${anon('Q8', 'abcdefgh')}</div><div><div class="fl">جدول ب</div>${anon('D4', 'αβγδεζηθ')}</div></div>`; }

let html = fs.readFileSync(path.join(__dirname, 'morphism.template.html'), 'utf8');
for (const [k, v] of Object.entries(F)) html = html.split('{{' + k + '}}').join(v);
const left = html.match(/\{\{[A-Z0-9_]+\}\}/); if (left) throw new Error('unreplaced ' + left[0]);
fs.writeFileSync(path.join(__dirname, 'morphism.html'), html);
console.log('morphism.html written; all checks passed.');
