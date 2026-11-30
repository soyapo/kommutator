/* ============================================================================
   Morphism Lab — UI. All mathematics lives in engine.js (global `Engine`).
   Products are written with the rightmost factor applied first.
   ============================================================================ */
'use strict';
const E = Engine;
const VISIBLE = E.IDS.filter(id => id !== 'Z1');
const $ = s => document.querySelector(s);
const store = { get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (_) { return d; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} } };

/* ---------------------------------------------------------------- i18n */
const I18N = {
  fa: {
    title: 'ریخت', tagline: 'آزمایشگاه هم‌ریختی و قضیهٔ اول یکریختی', backLink: 'کموتاتور', help: 'راهنما', sound: 'صدا',
    tabBuild: 'بساز', tabChallenge: 'یکریخت یا نه؟', tabTour: 'گشت راهنما',
    randomHom: 'یک هم‌ریختی تصادفی', clear: 'پاک کردن', share: 'اشتراک‌گذاری', copied: 'لینک کپی شد.',
    cayleyTitle: 'جدول کیلی G', allTitle: 'همهٔ هم‌ریختی‌های G → H',
    cayleyPlain: 'خانهٔ سطر a و ستون b حاصل a·b است.', cayleyCosets: 'مرتب‌شده بر اساس هم‌مجموعه‌های هسته: بلوک‌های هم‌رنگ، جدول گروه خارج‌قسمتی را می‌سازند.',
    order: 'مرتبه', abelian: 'آبلی', nonabelian: 'ناآبلی',
    guidePick: (g, o) => `تصویر مولد ${g} را در H انتخاب کنید. مرتبهٔ تصویر باید ${o} را بشمارد؛ عضوهای مناسب خط پیوسته دارند.`,
    guideDone: 'برای تغییر، روی یکی از مولدهای G (با نقطهٔ آبی) بزنید.',
    vEmpty: 'مولدهای G را به عضوهایی از H بفرستید تا φ ساخته شود.',
    vGood: '✓ φ یک هم‌ریختی است', vBad: '✗ این نگاشت هم‌ریختی نیست',
    vBadWhy: 'زیرا',
    but: 'ولی',
    tTrivial: 'بدیهی', tInj: 'یک‌به‌یک', tSur: 'پوشا', tIso: 'یکریختی', tNotInj: 'غیر یک‌به‌یک', tNotSur: 'غیر پوشا',
    kerIs: 'هسته', imIs: 'تصویر', elements: n => `${n} عضو`,
    collapse: 'فروریزش به هم‌مجموعه‌ها', expand: 'بازگشت به عضوها',
    firstIso: 'قضیهٔ اول یکریختی',
    homsCount: n => `${n} تا`, kerSize: 'هسته',
    prev: 'قبلی', next: 'بعدی', closeTour: 'پایان گشت', tourTitle: 'شش صحنه دربارهٔ هم‌ریختی', tourDesc: 'هر صحنه یک هم‌ریختی آماده را روی صفحه می‌آورد و نکته‌اش را توضیح می‌دهد.', sceneOf: (a, b) => `${a} از ${b}`,
    chTitle: 'این دو جدول یک گروه‌اند؟', chDesc: 'نام عضوها پنهان و ترتیب‌شان درهم است. تصمیم بگیرید آیا این دو، جدول کیلی دو گروه یکریخت‌اند یا نه؛ سپس برای ادعایتان دلیل بیاورید.',
    level: 'مرتبه', newRound: 'دور تازه', daily: 'چالش امروز', score: n => `امتیاز: ${n}`, streak: n => `پیاپی: ${n}`,
    chHint: 'راهنمایی', chHintText: 'تعداد عضوها بر حسب مرتبه. یکریختی مرتبهٔ عضوها را حفظ می‌کند؛ اگر این دو سطر فرق کنند گروه‌ها یکریخت نیستند (ولی برابری‌شان به‌تنهایی کافی نیست).',
    chAsk: 'این دو گروه یکریخت‌اند؟', chYes: 'یکریخت‌اند', chNo: 'یکریخت نیستند',
    chRight: 'درست!', chWrong: 'نادرست.', chWere: (a, b) => `جدول چپ ${a} و جدول راست ${b} بود.`,
    chProveIso: gens => `حالا ثابت کنید: تصویر مولدهای جدول چپ (${gens}) را طوری انتخاب کنید که یک یکریختی ساخته شود.`,
    chCheck: 'بررسی', chShow: 'نشانم بده', chIsoOk: 'یکریختی است! جدول راست با همان رنگ‌ها بازرنگ شد.', chIsoNotHom: 'این انتخاب هم‌ریختی نمی‌سازد.', chIsoNotBij: 'هم‌ریختی است ولی یک‌به‌یک نیست.',
    chIsoShown: 'یک یکریختی: عضوهای هم‌رنگ دو جدول به هم می‌روند.',
    chProveNo: 'کدام ناوردا این دو گروه را از هم جدا می‌کند؟', chInvOk: 'درست؛ این ناوردا در دو گروه فرق دارد.', chInvNo: 'این ناوردا در هر دو یکسان است.',
    invAbelian: 'آبلی بودن', invInvol: 'تعداد عضوهای مرتبهٔ ۲', invMax: 'بزرگ‌ترین مرتبهٔ عضو', invCenter: 'اندازهٔ مرکز', yes: 'بله', no: 'خیر', left: 'چپ', right: 'راست',
    nextRound: 'دور بعد',
    credit: 'دنبالهٔ بازی «کموتاتور» · برای درس جبر مجرد', helpTitle: 'این آزمایشگاه چیست؟', gotIt: 'فهمیدم',
    scenes: [
      { t: 'نگاشت علامت', x: 'دور سه‌تایی به ۰ و ترانهش به ۱ می‌رود. هسته همان سه جایگشت زوج است (A₃ ≅ Z₃) و دو هم‌مجموعهٔ آن، «زوج» و «فرد»، روی Z₂ می‌نشینند: S₃/A₃ ≅ Z₂. دکمهٔ فروریزش را بزنید.' },
      { t: 'کاهش به پیمانهٔ ۴', x: 'با 1 ↦ 1 هر عدد به باقی‌مانده‌اش بر ۴ می‌رود. هسته {0, 4, 8} است و هر هم‌مجموعه یک ردهٔ هم‌نهشتی: Z₁₂/Z₃ ≅ Z₄. در جدول کیلی بلوک‌های ۳×۳ را ببینید که خودشان جدول Z₄ را می‌سازند.' },
      { t: 'از D₄ به چهارگروه کلاین', x: 'r ↦ a و s ↦ b. تنها r² (نیم‌دور) به همانی می‌رود، پس هسته {e, r²} یعنی مرکز D₄ است و D₄/Z(D₄) ≅ V₄. گروهی ناآبلی، خارج‌قسمتی آبلی دارد.' },
      { t: 'وقتی فقط نگاشت بدیهی ممکن است', x: 'تنها هم‌ریختی S₃ → Z₃ همه‌چیز را به ۰ می‌فرستد. اگر ترانهش به عضو ناصفر برود مرتبه‌ها جور درنمی‌آید، و هستهٔ پوشا باید زیرگروه نرمال دوعضوی باشد که S₃ ندارد. فهرست «همهٔ هم‌ریختی‌ها» فقط یک سطر دارد؛ خودتان گزینهٔ دیگری را امتحان کنید.' },
      { t: 'نشاندن: هستهٔ بدیهی', x: '1 ↦ (1 2 3). هسته فقط {0} است، پس φ یک‌به‌یک است و Z₃ با تصویرش، زیرگروه A₃ از S₃، یکریخت است. هم‌ریختی یک‌به‌یک یعنی «یک کپی از G درون H».' },
      { t: 'چرا Z₆ روی S₃ پوشا نمی‌شود؟', x: 'هر دو گروه ۶ عضو دارند، اما تصویر یک گروه دوری همیشه دوری است و S₃ دوری نیست. هر شش هم‌ریختی فهرست را امتحان کنید: تصویر هیچ‌کدام کل S₃ نیست. پس Z₆ ≇ S₃، هرچند هم‌اندازه‌اند.' },
    ],
    helpHtml: `
      <p>یک <b>هم‌ریختی</b> نگاشتی <span class="m">φ: G → H</span> میان دو گروه است که عمل گروه را حفظ می‌کند: <span class="m">φ(ab) = φ(a)φ(b)</span>. چون هر عضو حاصل‌ضربی از مولدهاست، کافی است تصویر مولدها را تعیین کنید.</p>
      <h4>بساز</h4>
      <ul>
        <li>دو گروه <span class="m">G</span> و <span class="m">H</span> را انتخاب کنید. مولدهای <span class="m">G</span> نقطهٔ آبی دارند.</li>
        <li>روی یک مولد بزنید و سپس روی عضوی از <span class="m">H</span>. برنامه نگاشت را به همهٔ <span class="m">G</span> گسترش می‌دهد و شرط هم‌ریختی را روی <b>همهٔ</b> جفت‌ها می‌آزماید؛ اگر برقرار نباشد، یک جفت ناقض نشان می‌دهد.</li>
        <li>اگر هم‌ریختی باشد: <b>هسته</b> (عضوهایی که به همانی می‌روند) قاب سفید می‌گیرد، هر <b>هم‌مجموعهٔ</b> هسته یک رنگ دارد و <b>تصویر</b> در <span class="m">H</span> با همان رنگ‌ها روشن می‌شود.</li>
        <li>«فروریزش» هر هم‌مجموعه را یک عضوِ <span class="m">G/ker φ</span> می‌کند: <b>قضیهٔ اول یکریختی</b>، <span class="m">G/ker φ ≅ im φ</span>.</li>
      </ul>
      <h4>یکریخت یا نه؟</h4>
      <p>دو جدول کیلی با نام‌های پنهان می‌بینید. اگر یکریخت‌اند با فرستادن مولدها یک یکریختی بسازید؛ اگر نیستند، ناوردایی بیابید که فرق دارد (یکریختی آبلی بودن، مرتبهٔ عضوها و اندازهٔ مرکز را حفظ می‌کند).</p>
      <h4>قراردادها</h4>
      <p>در حاصل‌ضرب، عامل سمت راست زودتر اثر می‌کند (مانند بازی کموتاتور): <span class="m">(1 2)(1 2 3) = (2 3)</span>. گروه‌های <span class="m">Zₙ</span> جمعی نوشته می‌شوند. در <span class="m">Dₙ</span>، <span class="m">r</span> دوران و <span class="m">s</span> بازتاب است و <span class="m">sr = r⁻¹s</span>. هیچ جدولی دستی وارد نشده است؛ همه از قاعدهٔ گروه ساخته و آزموده می‌شوند.</p>`,
  },
  en: {
    title: 'Morphism Lab', tagline: 'Homomorphisms and the First Isomorphism Theorem, by hand', backLink: 'Kommutator', help: 'Help', sound: 'Sound',
    tabBuild: 'Build', tabChallenge: 'Same or different?', tabTour: 'Guided tour',
    randomHom: 'Random homomorphism', clear: 'Clear', share: 'Share', copied: 'Link copied.',
    cayleyTitle: 'Cayley table of G', allTitle: 'All homomorphisms G → H',
    cayleyPlain: 'The cell in row a, column b is a·b.', cayleyCosets: 'Sorted by cosets of the kernel: the coloured blocks form the table of the quotient group.',
    order: 'order', abelian: 'abelian', nonabelian: 'non-abelian',
    guidePick: (g, o) => `Choose the image of the generator ${g} in H. Its order must divide ${o}; suitable elements have a solid border.`,
    guideDone: 'To change the map, tap one of the generators of G (blue dot).',
    vEmpty: 'Send the generators of G to elements of H to build φ.',
    vGood: '✓ φ is a homomorphism', vBad: '✗ This map is not a homomorphism',
    vBadWhy: 'because', but: 'but',
    tTrivial: 'trivial', tInj: 'injective', tSur: 'surjective', tIso: 'isomorphism', tNotInj: 'not injective', tNotSur: 'not surjective',
    kerIs: 'kernel', imIs: 'image', elements: n => `${n} elements`,
    collapse: 'Collapse into cosets', expand: 'Back to elements',
    firstIso: 'First Isomorphism Theorem',
    homsCount: n => `${n}`, kerSize: 'kernel',
    prev: 'Previous', next: 'Next', closeTour: 'End tour', tourTitle: 'Six scenes about homomorphisms', tourDesc: 'Each scene loads a ready-made homomorphism and explains its point.', sceneOf: (a, b) => `${a} of ${b}`,
    chTitle: 'Are these two tables the same group?', chDesc: 'Element names are hidden and the order is shuffled. Decide whether these are Cayley tables of isomorphic groups, then back up your claim.',
    level: 'Order', newRound: 'New round', daily: "Today's challenge", score: n => `Score: ${n}`, streak: n => `Streak: ${n}`,
    chHint: 'Hint', chHintText: 'Number of elements of each order. Isomorphisms preserve element orders, so if the rows differ the groups are not isomorphic (equal rows alone are not a proof).',
    chAsk: 'Are these two groups isomorphic?', chYes: 'Isomorphic', chNo: 'Not isomorphic',
    chRight: 'Correct!', chWrong: 'Not quite.', chWere: (a, b) => `The left table was ${a}, the right one ${b}.`,
    chProveIso: gens => `Now prove it: choose images for the generators of the left table (${gens}) so that you get an isomorphism.`,
    chCheck: 'Check', chShow: 'Show me', chIsoOk: 'An isomorphism! The right table is recoloured to match.', chIsoNotHom: 'That choice does not give a homomorphism.', chIsoNotBij: 'A homomorphism, but not injective.',
    chIsoShown: 'An isomorphism: elements of the same colour correspond.',
    chProveNo: 'Which invariant tells these two groups apart?', chInvOk: 'Right: this invariant differs.', chInvNo: 'This invariant is the same for both.',
    invAbelian: 'Being abelian', invInvol: 'Number of elements of order 2', invMax: 'Largest element order', invCenter: 'Size of the centre', yes: 'yes', no: 'no', left: 'left', right: 'right',
    nextRound: 'Next round',
    credit: 'A sequel to the Kommutator game · for an abstract algebra course', helpTitle: 'What is this lab?', gotIt: 'Got it',
    scenes: [
      { t: 'The sign map', x: 'The 3-cycle goes to 0 and the transposition to 1. The kernel is the three even permutations (A₃ ≅ Z₃), and its two cosets, "even" and "odd", land on Z₂: S₃/A₃ ≅ Z₂. Press Collapse.' },
      { t: 'Reduction mod 4', x: 'With 1 ↦ 1 every number goes to its remainder mod 4. The kernel is {0, 4, 8} and each coset is a residue class: Z₁₂/Z₃ ≅ Z₄. In the Cayley table, look for the 3×3 blocks that themselves form the table of Z₄.' },
      { t: 'From D₄ onto the Klein four-group', x: 'r ↦ a and s ↦ b. Only r² (the half turn) goes to the identity, so the kernel {e, r²} is the centre of D₄ and D₄/Z(D₄) ≅ V₄. A non-abelian group with an abelian quotient.' },
      { t: 'When only the trivial map exists', x: 'The only homomorphism S₃ → Z₃ sends everything to 0. A transposition cannot go to a non-zero element because the orders do not match, and a surjection would need a normal subgroup of order 2, which S₃ lacks. The list of all homomorphisms has a single row; try another choice yourself.' },
      { t: 'An embedding: trivial kernel', x: '1 ↦ (1 2 3). The kernel is just {0}, so φ is injective and Z₃ is isomorphic to its image, the subgroup A₃ of S₃. An injective homomorphism is "a copy of G inside H".' },
      { t: 'Why Z₆ cannot map onto S₃', x: 'Both groups have 6 elements, but the image of a cyclic group is cyclic and S₃ is not. Try all six homomorphisms in the list: none has all of S₃ as its image. So Z₆ ≇ S₃ despite the equal size.' },
    ],
    helpHtml: `
      <p>A <b>homomorphism</b> is a map <span class="m">φ: G → H</span> between groups that respects the operation: <span class="m">φ(ab) = φ(a)φ(b)</span>. Every element is a product of generators, so it is enough to choose the images of the generators.</p>
      <h4>Build</h4>
      <ul>
        <li>Pick two groups <span class="m">G</span> and <span class="m">H</span>. Generators of <span class="m">G</span> carry a blue dot.</li>
        <li>Tap a generator, then an element of <span class="m">H</span>. The app extends the map to all of <span class="m">G</span> and tests the condition on <b>every</b> pair; if it fails you get a concrete counterexample.</li>
        <li>If it is a homomorphism, the <b>kernel</b> (everything sent to the identity) gets a white frame, each <b>coset</b> of the kernel gets a colour, and the <b>image</b> lights up in <span class="m">H</span> with the same colours.</li>
        <li>"Collapse" turns each coset into a single element of <span class="m">G/ker φ</span>: the <b>First Isomorphism Theorem</b>, <span class="m">G/ker φ ≅ im φ</span>.</li>
      </ul>
      <h4>Same or different?</h4>
      <p>You see two Cayley tables with hidden names. If they are isomorphic, build an isomorphism by sending generators; if not, find an invariant that differs (isomorphisms preserve commutativity, element orders and the size of the centre).</p>
      <h4>Conventions</h4>
      <p>In a product the rightmost factor acts first (as in Kommutator): <span class="m">(1 2)(1 2 3) = (2 3)</span>. The groups <span class="m">Zₙ</span> are written additively. In <span class="m">Dₙ</span>, <span class="m">r</span> is a rotation, <span class="m">s</span> a reflection, and <span class="m">sr = r⁻¹s</span>. No table is typed by hand; each is generated from the group law and tested.</p>`,
  },
};
let lang = store.get('kommutator.lang', 'fa');
const T = k => I18N[lang][k];
const FA = '۰۱۲۳۴۵۶۷۸۹';
const num = n => (lang === 'fa' ? String(n).replace(/\d/g, d => FA[d]) : String(n));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ltr = s => `<span class="ltr">${s}</span>`;
// in Persian text, keep runs of Latin maths (containing ≅ ≇ ↦ → or a brace) left-to-right
const mathIso = s => (lang !== 'fa' ? esc(s) : esc(s).replace(/[A-Za-z0-9₀-₉²³(){},\/≅≇↦→×·+ ]*[≅≇↦→{][A-Za-z0-9₀-₉²³(){},\/≅≇↦→×·+ ]*/g, m => { const t = m.trim(); return m.replace(t, `<span class="iso">${t}</span>`); }));

/* ---------------------------------------------------------------- sound & confetti */
let soundOn = store.get('kommutator.sound', 'on') !== 'off', audio = null;
function beep(freq, when = 0, dur = 0.1, gain = 0.06, type = 'triangle') {
  if (!soundOn) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
    const t0 = audio.currentTime + when, o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(audio.destination); o.start(t0); o.stop(t0 + dur + 0.02);
  } catch (_) {}
}
const chime = () => [659.25, 987.77].forEach((f, i) => beep(f, i * 0.09, 0.22, 0.07, 'sine'));
const buzz = () => beep(170, 0, 0.22, 0.06, 'sawtooth');
const fanfare = () => [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => beep(f, i * 0.09, 0.28, 0.08, 'sine'));
function confetti() {
  const cv = $('#confetti'), ctx = cv.getContext('2d');
  cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio; ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  const colors = ['#89b4ff', '#ff7ad9', '#5ee6a8', '#ffc66d', '#ffffff'];
  const parts = Array.from({ length: 130 }, () => ({ x: innerWidth / 2 + (Math.random() - 0.5) * 120, y: innerHeight * 0.45, vx: (Math.random() - 0.5) * 14, vy: -Math.random() * 14 - 4, s: 5 + Math.random() * 6, r: Math.random() * 3, vr: (Math.random() - 0.5) * 0.3, c: colors[Math.floor(Math.random() * colors.length)] }));
  const t0 = performance.now();
  (function frame(now) {
    const k = (now - t0) / 1000; ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (const p of parts) { p.x += p.vx; p.y += p.vy; p.vy += 0.35; p.vx *= 0.99; p.r += p.vr; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.globalAlpha = Math.max(0, 1 - k / 2.2); ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.6); ctx.restore(); }
    if (k < 2.3) requestAnimationFrame(frame); else ctx.clearRect(0, 0, innerWidth, innerHeight);
  })(t0);
}

/* ---------------------------------------------------------------- shared rendering */
const prod = (G, a, b) => (G.additive ? `${a} + ${b}` : `${a}·${b}`);
const spreadHue = (k, m) => Math.round((262 + (k * 360) / m) % 360);
function cayleyHTML(G, order, label, colour, groupOf, corner) {
  const n = G.n, longest = Math.max(...order.map(x => label(x).length));
  const text = n <= 8 ? longest <= 9 : longest <= 3;
  const cs = n <= 6 ? 40 : n <= 8 ? 36 : n <= 12 ? 30 : 17;
  const cf = !text ? 0 : longest > 5 ? 9 : longest > 3 ? 11 : 13;
  const cell = (tag, x, extra = '') => { const c = colour(x); return `<${tag} class="${c.col ? 'col' : ''} ${extra}" style="--h:${c.h}" title="${esc(label(x))}">${text ? esc(label(x)) : ''}</${tag}>`; };
  const sepAfter = i => groupOf && i + 1 < n && groupOf(order[i]) !== groupOf(order[i + 1]);
  let html = `<tr><th class="corner">${corner || (G.additive ? '+' : '·')}</th>${order.map((x, j) => cell('th', x, sepAfter(j) ? 'sep-r' : '')).join('')}</tr>`;
  order.forEach((a, i) => { html += `<tr class="${sepAfter(i) ? 'sep-b' : ''}">${cell('th', a)}${order.map((b, j) => cell('td', G.table[a][b], sepAfter(j) ? 'sep-r' : '')).join('')}</tr>`; });
  return { html, cs, cf };
}
function paintCayley(el, G, order, label, colour, groupOf, corner) {
  const r = cayleyHTML(G, order, label, colour, groupOf, corner);
  el.style.setProperty('--cs', r.cs + 'px'); el.style.setProperty('--cf', r.cf + 'px'); el.innerHTML = r.html;
}
const tag = (text, cls = '') => `<span class="badge ${cls}">${text}</span>`;

/* ================================================================ BUILD */
const B = { G: null, H: null, imgs: [], sel: -1, res: null, info: null, collapsed: false, homs: [] };
let scene = -1;

function setGroups(gId, hId, imgs) {
  B.G = E.lib(gId); B.H = E.lib(hId);
  B.imgs = imgs ? imgs.slice() : new Array(B.G.gens.length).fill(-1);
  B.homs = E.allHoms(B.G, B.H); B.collapsed = false;
  $('#sel-g').value = gId; $('#sel-h').value = hId;
  evaluate(); renderBuild();
}
function evaluate() {
  B.sel = B.imgs.indexOf(-1);
  if (B.sel === -1) { B.res = E.extendHom(B.G, B.H, B.imgs); B.info = B.res.isHom ? E.homInfo(B.G, B.H, B.res.map) : null; }
  else { B.res = null; B.info = null; }
  if (!B.info) B.collapsed = false;
}
const fibreHue = h => spreadHue(B.info.image.indexOf(h), B.info.image.length);

const cosetName = h => { const rep = B.info.fibres.get(h)[0]; return h === 0 ? 'ker φ' : B.G.additive ? `${B.G.names[rep]} + K` : `${B.G.names[rep]}K`; };
function gChip(i) {
  const { G, H } = B, gi = G.gens.indexOf(i), isGen = gi !== -1 && i !== 0;
  const cls = ['el']; let style = '', to = '';
  if (isGen) cls.push('gen');
  if (isGen && gi === B.sel) cls.push('sel');
  if (B.info) { cls.push('col'); style = `--h:${fibreHue(B.res.map[i])}`; if (B.res.map[i] === 0) cls.push('ker'); to = H.names[B.res.map[i]]; }
  else if (B.res) { to = H.names[B.res.map[i]]; if (B.res.witness && (B.res.witness.includes(i) || G.table[B.res.witness[0]][B.res.witness[1]] === i)) cls.push('bad'); }
  else if (isGen && B.imgs[gi] !== -1) to = H.names[B.imgs[gi]];
  return `<button type="button" class="${cls.join(' ')}" style="${style}" data-i="${i}" ${isGen ? '' : 'disabled'}><span>${esc(G.names[i])}</span>${to ? `<span class="to">${esc(to)}</span>` : ''}</button>`;
}
function renderG() {
  const { G, H } = B, box = $('#g-chips');
  const before = new Map([...box.querySelectorAll('[data-i]')].map(n => [n.dataset.i, n.getBoundingClientRect()]));
  if (B.collapsed && B.info) {
    box.innerHTML = B.info.image.map(h => {
      const members = B.info.fibres.get(h), name = cosetName(h);
      return `<div class="coset" style="--h:${fibreHue(h)}"><div class="stack">${members.map(gChip).join('')}</div><div class="cap"><b>${esc(name)}</b> ↦ ${esc(H.names[h])}</div></div>`;
    }).join('');
  } else box.innerHTML = G.names.map((_, i) => gChip(i)).join('');
  if (before.size && !matchMedia('(prefers-reduced-motion: reduce)').matches) box.querySelectorAll('[data-i]').forEach(n => {
    const a = before.get(n.dataset.i); if (!a) return; const b = n.getBoundingClientRect();
    if (Math.abs(a.left - b.left) + Math.abs(a.top - b.top) > 1) n.animate([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px)` }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.22,.9,.24,1)' });
  });
}
function renderH() {
  const { G, H } = B, picking = B.sel !== -1;
  $('#field-h').classList.toggle('picking', picking);
  const og = picking ? G.order[G.gens[B.sel]] : 0, img = B.info ? new Set(B.info.image) : null;
  $('#h-chips').innerHTML = H.names.map((nm, h) => {
    const cls = ['el']; let style = '';
    if (picking) { cls.push('target'); if (og % H.order[h] === 0) cls.push('fit'); }
    let from = '';
    if (img) { if (img.has(h)) { cls.push('col'); style = `--h:${fibreHue(h)}`; if (B.collapsed) { cls.push('landed'); from = cosetName(h); } } else cls.push('dim'); }
    return `<button type="button" class="${cls.join(' ')}" style="${style}" data-h="${h}" ${picking ? '' : 'disabled'}><span>${esc(nm)}</span>${from ? `<span class="from">${esc(from)}</span>` : ''}</button>`;
  }).join('');
}
function setList(G, S) { return S.length <= 8 ? `{${S.map(x => G.names[x]).join(', ')}}` : `{…}`; }
function renderVerdict() {
  const { G, H } = B, card = $('#verdict'), main = $('#verdict-main'), th = $('#theorem'), btn = $('#btn-collapse');
  card.classList.remove('good', 'bad'); th.hidden = true; btn.hidden = true;
  if (!B.res) { main.innerHTML = T('vEmpty'); return; }
  if (!B.res.isHom) {
    card.classList.add('bad');
    const [a, b] = B.res.witness, m = B.res.map, ab = G.table[a][b];
    main.innerHTML = `${T('vBad')}<div class="small" style="font-weight:400;margin-top:6px">${T('vBadWhy')} ${ltr(`φ(${prod(G, G.names[a], G.names[b])}) = φ(${G.names[ab]}) = ${H.names[m[ab]]}`)} ${T('but')} ${ltr(`${prod(H, 'φ(' + G.names[a] + ')', 'φ(' + G.names[b] + ')')} = ${prod(H, H.names[m[a]], H.names[m[b]])} = ${H.names[H.table[m[a]][m[b]]]}`)}</div>`;
    return;
  }
  card.classList.add('good');
  const info = B.info, kerL = E.classify(E.subgroupAsGroup(G, info.kernel)), imL = E.classify(E.subgroupAsGroup(H, info.image));
  const tags = [];
  if (info.image.length === 1) tags.push(tag(T('tTrivial')));
  if (info.injective && info.surjective) tags.push(tag(T('tIso'), 'star'));
  else { tags.push(tag(info.injective ? T('tInj') : T('tNotInj'), info.injective ? 'ok' : '')); tags.push(tag(info.surjective ? T('tSur') : T('tNotSur'), info.surjective ? 'ok' : '')); }
  main.innerHTML = `${T('vGood')}<div class="tags">${tags.join('')}</div>
    <div class="small" style="font-weight:400;margin-top:6px">${T('kerIs')}: ${ltr(`ker φ = ${setList(G, info.kernel)}${kerL ? ' ≅ ' + kerL : ''}`)} · ${T('imIs')}: ${ltr(`im φ = ${setList(H, info.image)}${imL ? ' ≅ ' + imL : ''}`)}</div>`;
  th.hidden = false;
  th.innerHTML = `<span>${G.label} / ${kerL && info.kernel.length > 1 ? kerL : info.kernel.length === 1 ? '{' + G.names[0] + '}' : 'ker φ'} ≅ ${imL || 'im φ'}</span><span class="line2">G / ker φ ≅ im φ &nbsp;·&nbsp; |G| = |ker φ| · |im φ| : ${G.n} = ${info.kernel.length} · ${info.image.length}</span>`;
  btn.hidden = false; btn.textContent = B.collapsed ? T('expand') : T('collapse');
}
function renderCayleyAndList() {
  const { G, H } = B;
  if (B.info) {
    const order = [].concat(...B.info.image.map(h => B.info.fibres.get(h)));
    paintCayley($('#cayley'), G, order, x => G.names[x], x => ({ h: fibreHue(B.res.map[x]), col: true }), x => B.res.map[x]);
    $('#cayley-note').textContent = T('cayleyCosets');
  } else {
    paintCayley($('#cayley'), G, G.names.map((_, i) => i), x => G.names[x], x => ({ h: spreadHue(x, G.n), col: true }), null);
    $('#cayley-note').textContent = T('cayleyPlain');
  }
  $('#all-count').textContent = T('homsCount')(num(B.homs.length));
  $('#hom-list').innerHTML = B.homs.slice(0, 120).map((hm, k) => {
    const info = E.homInfo(G, H, hm.map), active = hm.imgs.every((v, i) => v === B.imgs[i]);
    const rule = G.gens.map((g, i) => `${G.names[g]} ↦ ${H.names[hm.imgs[i]]}`).join(',  ');
    const kind = info.image.length === 1 ? tag(T('tTrivial')) : info.injective && info.surjective ? tag(T('tIso'), 'star') : info.injective ? tag(T('tInj'), 'ok') : info.surjective ? tag(T('tSur'), 'ok') : '';
    return `<button type="button" class="hom ${active ? 'active' : ''}" data-k="${k}"><span class="rule">${esc(rule)}</span><span class="tags">${kind}${tag(ltr(`|ker| = ${info.kernel.length}`))}</span></button>`;
  }).join('');
}
function renderBuild() {
  const { G, H } = B;
  $('#g-label').textContent = 'G = ' + G.label; $('#h-label').textContent = 'H = ' + H.label;
  $('#g-meta').textContent = `${T('order')} ${num(G.n)} · ${E.isAbelian(G) ? T('abelian') : T('nonabelian')}`;
  $('#h-meta').textContent = `${T('order')} ${num(H.n)} · ${E.isAbelian(H) ? T('abelian') : T('nonabelian')}`;
  $('#field-g').classList.toggle('picking', false);
  renderG(); renderH(); renderVerdict(); renderCayleyAndList();
  $('#guide').innerHTML = B.sel !== -1 ? T('guidePick')(ltr(esc(G.names[G.gens[B.sel]])), num(G.order[G.gens[B.sel]])) : T('guideDone');
}
function assign(h) {
  if (B.sel === -1) return;
  B.imgs[B.sel] = h; evaluate(); renderBuild();
  if (!B.res) beep(520); else if (!B.res.isHom) buzz(); else if (B.info.injective && B.info.surjective) { fanfare(); confetti(); } else chime();
  writeHash();
}
function loadHom(imgs) { B.imgs = imgs.slice(); B.collapsed = false; evaluate(); renderBuild(); chime(); writeHash(); }
function writeHash() { history.replaceState(null, '', `${location.pathname}#g=${B.G.id}&h=${B.H.id}${B.imgs.includes(-1) ? '' : '&f=' + B.imgs.join(',')}`); }
function readHash() {
  const p = new URLSearchParams(location.hash.slice(1)), g = p.get('g'), h = p.get('h');
  if (!VISIBLE.includes(g) || !VISIBLE.includes(h)) return false;
  const G = E.lib(g), H = E.lib(h), raw = p.get('f') || '', f = /^\d+(,\d+)*$/.test(raw) ? raw.split(',').map(Number) : [];
  const ok = f.length === G.gens.length && f.every(x => Number.isInteger(x) && x >= 0 && x < H.n);
  setGroups(g, h, ok ? f : null); return true;
}

/* ---------------------------------------------------------------- tour */
const SCENES = [
  { g: 'S3', h: 'Z2', f: ['0', '1'] }, { g: 'Z12', h: 'Z4', f: ['1'] }, { g: 'D4', h: 'V4', f: ['a', 'b'] },
  { g: 'S3', h: 'Z3', f: ['0', '0'] }, { g: 'Z3', h: 'S3', f: ['(1 2 3)'] }, { g: 'Z6', h: 'S3', f: ['(1 2 3)'] },
];
const sceneMap = s => { const G = E.lib(s.g), H = E.lib(s.h); return G.gens.map((g, i) => `${G.names[g]} ↦ ${s.f[i]}`).join(', '); };
function renderTour() {
  $('#tour-list').innerHTML = SCENES.map((s, k) => `<button type="button" class="card scene" data-k="${k}"><span class="num">${num(k + 1)}</span><h3>${T('scenes')[k].t}</h3><span class="map">${E.lib(s.g).label} → ${E.lib(s.h).label} &nbsp; ${esc(sceneMap(s))}</span></button>`).join('');
}
function renderNarr() {
  const box = $('#narr'); box.hidden = scene < 0; if (scene < 0) return;
  $('#narr-title').textContent = T('scenes')[scene].t; $('#narr-text').innerHTML = mathIso(T('scenes')[scene].x);
  $('#narr-step').textContent = T('sceneOf')(num(scene + 1), num(SCENES.length));
  $('#narr-prev').disabled = scene === 0; $('#narr-next').disabled = scene === SCENES.length - 1;
}
function loadScene(k) {
  scene = k; const s = SCENES[k], H = E.lib(s.h);
  setGroups(s.g, s.h, s.f.map(nm => H.names.indexOf(nm))); renderNarr(); switchView('build'); writeHash();
  $('#narr').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

/* ================================================================ CHALLENGE */
const LEVELS = { 1: [['Z4', 'V4'], ['Z6', 'S3', 'Z2x3']], 2: [['Z8', 'Z2x4', 'Z2x2x2', 'D4', 'Q8']], 3: [['Z9', 'Z3x3'], ['Z10', 'D5'], ['Z12', 'Z2x6', 'D6', 'A4']] };
const LAT = 'abcdefghijkl'.split(''), GRK = 'αβγδεζηθικλμ'.split('');
const score = JSON.parse(store.get('morphism.score', '{"points":0,"streak":0}'));
let C = null;
function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function newRound(rnd = Math.random, level = +$('#ch-level').value) {
  const pick = arr => arr[Math.floor(rnd() * arr.length)];
  const shuffle = n => { const p = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } return p; };
  const cls = pick(LEVELS[level]), a = pick(cls), wantIso = rnd() < 0.5;
  const same = cls.filter(x => E.isomorphism(E.lib(a), E.lib(x))), diff = cls.filter(x => !same.includes(x));
  const b = wantIso ? pick(same) : pick(diff);
  const A = E.lib(a), Bg = E.lib(b);
  C = { A, B: Bg, pa: shuffle(A.n), pb: shuffle(Bg.n), iso: !!E.isomorphism(A, Bg), stage: 'ask', msg: '', match: null, invPicked: null };
  renderChallenge();
}
const chLabel = (perm, letters) => { const lab = []; perm.forEach((x, pos) => { lab[x] = letters[pos]; }); return x => lab[x]; };
function renderChallenge() {
  if (!C) return;
  const la = chLabel(C.pa, LAT), lb = chLabel(C.pb, GRK), posA = x => C.pa.indexOf(x), posB = x => C.pb.indexOf(x);
  paintCayley($('#ch-a'), C.A, C.pa, la, x => ({ h: spreadHue(posA(x), C.A.n), col: true }), null, '∗');
  // after an isomorphism is known, colour B by the matching element of A
  const inv = C.match ? (() => { const m = []; C.match.forEach((y, x) => { m[y] = x; }); return m; })() : null;
  paintCayley($('#ch-b'), C.B, C.pb, lb, x => (inv ? { h: spreadHue(posA(inv[x]), C.A.n), col: true } : { h: spreadHue(posB(x), C.B.n) + 20, col: true }), null, '∗');
  $('#ch-score').textContent = T('score')(num(score.points)); $('#ch-streak').textContent = T('streak')(num(score.streak));
  const orderTable = () => { const oa = E.invariants(C.A).orderCounts, ob = E.invariants(C.B).orderCounts, ks = [...new Set([...Object.keys(oa), ...Object.keys(ob)])].map(Number).sort((x, y) => x - y);
    return `<p class="small muted">${T('chHintText')}</p><table class="inv-table"><tr><th>${T('order')}</th>${ks.map(k => `<th>${num(k)}</th>`).join('')}</tr><tr><td>${T('left')}</td>${ks.map(k => `<td>${num(oa[k] || 0)}</td>`).join('')}</tr><tr><td>${T('right')}</td>${ks.map(k => `<td>${num(ob[k] || 0)}</td>`).join('')}</tr></table>`; };
  const panel = $('#ch-panel'), were = T('chWere')(ltr(C.A.label), ltr(C.B.label));
  const nextBtn = `<div class="row center"><button class="btn accent" data-act="next" type="button">${T('nextRound')}</button></div>`;
  if (C.stage === 'ask') { panel.innerHTML = `<p class="big-q">${T('chAsk')}</p><div class="row center"><button class="btn accent" data-act="yes" type="button">${T('chYes')}</button><button class="btn" data-act="no" type="button">${T('chNo')}</button><button class="btn ghost" data-act="hint" type="button">${T('chHint')}</button></div>${C.hint ? orderTable() : ''}`; return; }
  const head = `<p class="big-q ${C.right ? 'res-ok' : 'res-bad'}">${C.right ? T('chRight') : T('chWrong')} <span style="font-weight:400;color:var(--ink)">${were}</span></p>`;
  const invRows = () => { const va = E.invariants(C.A), vb = E.invariants(C.B), yn = v => (v ? T('yes') : T('no'));
    const rows = [[T('invAbelian'), yn(va.abelian), yn(vb.abelian)], [T('invInvol'), num(va.involutions), num(vb.involutions)], [T('invMax'), num(va.maxOrder), num(vb.maxOrder)], [T('invCenter'), num(va.center), num(vb.center)]];
    return `<table class="inv-table"><tr><th></th><th>${T('left')}</th><th>${T('right')}</th></tr>${rows.map(r => `<tr><td>${r[0]}</td><td class="${r[1] !== r[2] ? 'diff' : ''}">${r[1]}</td><td class="${r[1] !== r[2] ? 'diff' : ''}">${r[2]}</td></tr>`).join('')}</table>`; };
  if (C.stage === 'proveIso') {
    const gens = C.A.gens.filter(g => g !== 0);
    panel.innerHTML = head + `<p>${T('chProveIso')(ltr(gens.map(la).join(', ')))}</p><div class="iso-build">${gens.map((g, i) => `<label>${la(g)} ↦ <select data-gen="${i}">${C.pb.map(x => `<option value="${x}">${lb(x)}</option>`).join('')}</select></label>`).join('')}</div><p class="small" id="ch-msg">${C.msg}</p><div class="row center"><button class="btn accent" data-act="check" type="button">${T('chCheck')}</button><button class="btn ghost" data-act="show" type="button">${T('chShow')}</button></div>`;
    return;
  }
  if (C.stage === 'proveNo') {
    const opts = [['abelian', T('invAbelian')], ['involutions', T('invInvol')], ['maxOrder', T('invMax')], ['center', T('invCenter')]];
    panel.innerHTML = head + `<p>${T('chProveNo')}</p><div class="row center">${opts.map(o => `<button class="btn" data-act="inv" data-inv="${o[0]}" type="button">${o[1]}</button>`).join('')}</div>`;
    return;
  }
  panel.innerHTML = head + (C.msg ? `<p>${C.msg}</p>` : '') + (C.iso ? '' : invRows()) + nextBtn;
}
function saveScore() { store.set('morphism.score', JSON.stringify(score)); }
function challengeAct(btn) {
  const act = btn.dataset.act;
  if (act === 'next') return newRound();
  if (act === 'hint') { C.hint = true; return renderChallenge(); }
  if (act === 'yes' || act === 'no') {
    C.right = (act === 'yes') === C.iso;
    if (C.right) { score.points++; score.streak++; chime(); C.stage = C.iso ? 'proveIso' : 'proveNo'; }
    else { score.streak = 0; buzz(); C.stage = 'done'; if (C.iso) { C.match = E.isomorphism(C.A, C.B); C.msg = T('chIsoShown'); } }
    saveScore(); return renderChallenge();
  }
  if (act === 'show') { C.match = E.isomorphism(C.A, C.B); C.msg = T('chIsoShown'); C.stage = 'done'; return renderChallenge(); }
  if (act === 'check') {
    const gens = C.A.gens.filter(g => g !== 0), chosen = [...document.querySelectorAll('#ch-panel select')].map(s => +s.value);
    const imgs = C.A.gens.map(g => (g === 0 ? 0 : chosen[gens.indexOf(g)])), r = E.extendHom(C.A, C.B, imgs);
    if (r.isHom && new Set(r.map).size === C.A.n) { C.match = r.map; C.msg = T('chIsoOk'); C.stage = 'done'; score.points++; saveScore(); fanfare(); confetti(); return renderChallenge(); }
    buzz(); $('#ch-msg').textContent = r.isHom ? T('chIsoNotBij') : T('chIsoNotHom'); $('#ch-msg').className = 'small res-bad'; return;
  }
  if (act === 'inv') {
    const va = E.invariants(C.A), vb = E.invariants(C.B), k = btn.dataset.inv, differs = va[k] !== vb[k];
    if (differs) { score.points++; chime(); } else buzz();
    C.msg = `<span class="${differs ? 'res-ok' : 'res-bad'}">${differs ? T('chInvOk') : T('chInvNo')}</span>`; C.stage = 'done'; saveScore(); return renderChallenge();
  }
}

/* ================================================================ wiring */
function switchView(name) {
  document.querySelectorAll('.tab').forEach(t => { const on = t.dataset.view === name; t.classList.toggle('active', on); t.setAttribute('aria-selected', on); });
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + name));
  if (name === 'challenge' && !C) newRound();
}
function fillSelects() {
  const opts = () => VISIBLE.map(id => { const G = E.lib(id); return `<option value="${id}">${G.label} — ${T('order')} ${num(G.n)}</option>`; }).join('');
  const g = $('#sel-g').value, h = $('#sel-h').value;
  $('#sel-g').innerHTML = opts(); $('#sel-h').innerHTML = opts();
  if (g) { $('#sel-g').value = g; $('#sel-h').value = h; }
}
function applyLang() {
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr';
  document.title = lang === 'fa' ? 'ریخت — آزمایشگاه هم‌ریختی' : 'Morphism Lab — homomorphisms by hand';
  document.querySelectorAll('[data-i18n]').forEach(n => { const v = T(n.dataset.i18n); if (typeof v === 'string') n.textContent = v; });
  document.querySelectorAll('[data-i18n-title]').forEach(n => { n.title = T(n.dataset.i18nTitle); });
  $('#btn-lang').textContent = lang === 'fa' ? 'EN' : 'فا';
  $('#help-body').innerHTML = T('helpHtml');
  const lv = $('#ch-level'); [...lv.options].forEach((o, i) => { o.textContent = [`${num(4)}, ${num(6)}`, num(8), `${num(9)}–${num(12)}`][i]; });
  fillSelects(); renderTour(); renderNarr();
  if (B.G) renderBuild();
  renderChallenge();
}
function init() {
  fillSelects();
  $('#sel-g').addEventListener('change', () => { scene = -1; renderNarr(); setGroups($('#sel-g').value, $('#sel-h').value); writeHash(); });
  $('#sel-h').addEventListener('change', () => { scene = -1; renderNarr(); setGroups($('#sel-g').value, $('#sel-h').value); writeHash(); });
  $('#g-chips').addEventListener('click', e => { const b = e.target.closest('.el.gen'); if (!b) return; B.sel = B.G.gens.indexOf(+b.dataset.i); B.collapsed = false; renderBuild(); beep(440, 0, 0.06); });
  $('#h-chips').addEventListener('click', e => { const b = e.target.closest('.el'); if (b && !b.disabled) assign(+b.dataset.h); });
  $('#btn-collapse').addEventListener('click', () => { B.collapsed = !B.collapsed; renderG(); renderH(); renderVerdict(); if (B.collapsed) { $('#theorem').classList.remove('pop'); void $('#theorem').offsetWidth; $('#theorem').classList.add('pop'); chime(); } });
  $('#btn-clear').addEventListener('click', () => { setGroups(B.G.id, B.H.id); writeHash(); });
  $('#btn-random').addEventListener('click', () => { const nontrivial = B.homs.filter(h => h.map.some(x => x !== 0)), pool = nontrivial.length ? nontrivial : B.homs; loadHom(pool[Math.floor(Math.random() * pool.length)].imgs); });
  $('#btn-share').addEventListener('click', () => { writeHash(); const done = () => { $('#guide').textContent = T('copied'); }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(location.href).then(done, () => { $('#guide').textContent = location.href; }); else $('#guide').textContent = location.href; });
  $('#hom-list').addEventListener('click', e => { const b = e.target.closest('.hom'); if (b) loadHom(B.homs[+b.dataset.k].imgs); });
  $('#tour-list').addEventListener('click', e => { const b = e.target.closest('.scene'); if (b) loadScene(+b.dataset.k); });
  $('#narr-prev').addEventListener('click', () => loadScene(scene - 1)); $('#narr-next').addEventListener('click', () => loadScene(scene + 1));
  $('#narr-close').addEventListener('click', () => { scene = -1; renderNarr(); });
  $('#ch-panel').addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b) challengeAct(b); });
  $('#ch-new').addEventListener('click', () => newRound()); $('#ch-level').addEventListener('change', () => newRound());
  $('#ch-daily').addEventListener('click', () => { const d = new Date(), key = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); $('#ch-level').value = '2'; newRound(mulberry32(key * 2654435761 % 4294967296), 2); });
  document.querySelectorAll('.tab').forEach(t => t.addEventListener('click', () => switchView(t.dataset.view)));
  $('#btn-help').addEventListener('click', () => { $('#modal-help').hidden = false; });
  document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => { $('#modal-help').hidden = true; }));
  $('#modal-help').addEventListener('click', e => { if (e.target.id === 'modal-help') e.target.hidden = true; });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') $('#modal-help').hidden = true; });
  $('#btn-lang').addEventListener('click', () => { lang = lang === 'fa' ? 'en' : 'fa'; store.set('kommutator.lang', lang); applyLang(); });
  const sb = $('#btn-sound'); sb.setAttribute('aria-pressed', soundOn);
  sb.addEventListener('click', () => { soundOn = !soundOn; sb.setAttribute('aria-pressed', soundOn); store.set('kommutator.sound', soundOn ? 'on' : 'off'); if (soundOn) beep(660); });
  applyLang();
  if (!readHash()) setGroups('D4', 'V4');
  window.addEventListener('hashchange', readHash);
}
document.addEventListener('DOMContentLoaded', init);
