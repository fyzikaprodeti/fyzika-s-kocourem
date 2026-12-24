{
  const $ = i => document.getElementById(i);
  const klid = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const TRIDY = ['', 'Světlo, teplo a zvuky kolem nás.', 'Magnety, plavání, síla a první měření.', 'Z čeho jsou věci a co všechno umí voda.', 'Kompas, první obvod a chytré stroje.', 'Gravitace, vesmír a energie.', 'Částice, atomy, měření, hustota a elektřina.', 'Pohyb, síly, tlak a světlo.', 'Energie, teplo, proud a zvuk.', 'Elektromagnetismus, jádro a hvězdy.'];

  /* uložený postup: { id: počet hvězd }, d: zhlédnuté díly */
  let ul = { h: {}, d: {}, r: 1 };
  try { ul = Object.assign(ul, JSON.parse(localStorage.getItem('fyzika-postup') || '{}')); } catch { }
  const uloz = () => { try { localStorage.setItem('fyzika-postup', JSON.stringify(ul)); } catch { } };

  // připraví plátno na skutečné rozlišení a nastaví je jako aktuální; w = logická šířka
  const plat = (el, w = W) => {
    const sir = Math.round(el.clientWidth * min(2, devicePixelRatio || 1)), vys = Math.round(sir * el.clientHeight / (el.clientWidth || 1));
    if (!sir) return false;
    if (el.width !== sir || el.height !== vys) { el.width = sir; el.height = vys; }
    c = el.getContext('2d'); c.setTransform(sir / w, 0, 0, sir / w, 0, 0); c.globalAlpha = 1; return true;
  };
  const vych = o => o.u ? o.u[5] : 0;
  const krok = (o, v) => o.u ? +(Math.round(v / o.u[3]) * o.u[3]).toFixed(4) : Math.round(v);

  /* ---------- úvodní stránka ---------- */
  const hvezdy = n => `<span class="hv" role="img" aria-label="Hvězdy: ${n} ze 3">${[1, 2, 3].map(i => `<svg viewBox="0 0 24 24" class="${i <= n ? 'on' : ''}"><path d="m12 1 3.3 7 7.7 1-5.600 5.300L18.800 22 12 18.300 5.200 22l1.400-7.700L1 9l7.700-1z"/></svg>`).join('')}</span>`;
  const bezDia = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function karty() {
    const q = bezDia($('hledat').value.trim()), l = TEMATA.filter(o => q ? bezDia([o.n, o.e, ...o.z].join(' ')).includes(q) : o.r === ul.r);
    $('tridy').innerHTML = TRIDY.slice(1).map((_, i) => `<a href="#t${i + 1}" aria-label="${i + 1}. třída" ${!q && i + 1 === ul.r ? 'aria-current="true"' : ''}>${i + 1}</a>`).join('');
    $('tnazev').textContent = q ? 'Nalezená témata' : ul.r + '. třída';
    $('tpopis').textContent = q ? (l.length ? 'Počet dílů: ' + l.length : 'Nic takového tu není. Zkus jiné slovo, třeba voda nebo světlo.') : TRIDY[ul.r];
    $('karty').innerHTML = l.map(o => `<a href="#${o.id}"><canvas></canvas><div><h3>${o.n}</h3><span>${o.e}${q ? ' · ' + o.r + '. třída' : ''}</span>${hvezdy(ul.h[o.id] || 0)}</div></a>`).join('');
    nahledy(l);
    const hv = Object.values(ul.h).reduce((a, b) => a + b, 0), dal = TEMATA.find(o => o.r >= ul.r && !ul.d[o.id]) || TEMATA[0];
    $('stav').textContent = hv ? `Máš ${hv} z ${TEMATA.length * 3} hvězd.` : `${TEMATA.length} dílů, ${TEMATA.length * 3} hvězd k získání.`;
    $('pokracovat').href = '#' + dal.id; $('pokracovat').textContent = Object.keys(ul.d).length ? 'Pokračovat: ' + dal.n : 'Pustit první díl';
  }
  function nahledy(l) { [...$('karty').querySelectorAll('canvas')].forEach((el, i) => { if (plat(el)) { l[i].s(1.2, krok(l[i], vych(l[i])), 30); } }); }
  $('hledat').addEventListener('input', karty);

  function plakat(t) {
    if (!plat($('plakat'))) return; c.clearRect(0, 0, 800, 600);
    at(400, 262, t * .05, 1, () => { for (let i = 0; i < 14; i++) { const a = i * TAU / 14; G([[0, 0], [cos(a) * 900, sin(a) * 900], [cos(a + .22) * 900, sin(a + .22) * 900]], 'rgba(255,255,255,.2)'); } });
    zeme(400, 640, 300, t * .6);
    const q = mod(t, 5), pad = min(q * 1.1, 1) ** 2, pc = q > .91, y = pc ? 168 - abs(sin(min((q - .91) * 3.2, PI))) * 70 : -60 + 228 * pad, x = pc ? 400 + min((q - .91) * 95, 175) : 400;
    const z = lim((q - .91) * 3), yy = z >= 1 ? min(168 + (q - 1.9) ** 2 * 60 * (q > 1.9 ? 1 : 0), 366) : y;
    cat(400, 352, 1.65, { t, m: q > .85 && q < 2 ? 'o' : '' });
    apple(x, yy, .95, { t, r: pc ? min((q - .91) * 3, TAU) : 0 });
    if (q > .91 && q < 1.5) for (let i = 0; i < 6; i++) { const a = -PI + i * PI / 5; L(400 + cos(a) * 75, 195 + sin(a) * 50, 400 + cos(a) * 105, 195 + sin(a) * 76, RED, 7); }
    at(130, 180, sin(t * .7) * .2, 1, () => magnet(0, 0, 150, 46)); bulb(680, 120, .5 + .5 * sin(t * 2), 1.15);
    const a = .75 * cos(t * 2); L(690, 260, 690 + sin(a) * 110, 260 + cos(a) * 110, INK, 5); C(690 + sin(a) * 110, 260 + cos(a) * 110, 22, BLU); C(690, 260, 7, INK);
    at(120, 370, t * .8, 1, () => { for (let i = 0; i < 3; i++) { c.rotate(PI / 3); c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.ellipse(0, 0, 66, 22, 0, 0, TAU); c.stroke(); } C(0, 0, 13, RED); });
  }

  /* ---------- přehrávač ---------- */
  let o = null, rezim = 'video', hraje = false, i = -1, ti = 0, t = 0, p = 0, v = 0, cil = 0, domluvil = true, pomalu = false, hlas = true, cesky = null, ton = null;
  const TIT = 2.8, umi = 'speechSynthesis' in window;
  const najdiHlas = () => { if (umi) cesky = speechSynthesis.getVoices().find(h => /^cs/i.test(h.lang)) || null; $('hlas').hidden = !cesky; $('bezhlasu').hidden = !!cesky; };
  if (umi) speechSynthesis.addEventListener?.('voiceschanged', najdiHlas); najdiHlas();
  const mlc = () => { if (umi) speechSynthesis.cancel(); };
  let vyrok = null;
  function rekni() {
    mlc(); domluvil = true; if (!hlas || !cesky || i < 0 || rezim !== 'video') return;
    const u = vyrok = new SpeechSynthesisUtterance(o.l[i][1]); u.voice = cesky; u.lang = 'cs-CZ'; u.pitch = o.l[i][0] === 'k' ? 1.5 : .85; u.rate = pomalu ? .75 : 1;
    domluvil = false; u.onend = u.onerror = () => { if (u === vyrok) domluvil = true; }; speechSynthesis.speak(u);
  }
  const delka = k => k < 0 ? TIT : 1.6 + o.l[k][1].length / 14;
  const jeKonec = () => i >= o.l.length;
  function usek(k) { // skok na repliku k (−1 = titulky dílu)
    i = k; ti = 0; $('konec').hidden = true;
    if (k >= 0) { const n = o.l[k][2]; if (o.o && n !== cil) t = 0; cil = n; }
    if (k <= 0) { v = cil = o.l[0][2]; }
    titulek(); if (hraje) rekni(); else mlc();
  }
  function titulek() {
    $('titulek').textContent = rezim === 'pokus' ? (o.u ? 'Hýbej posuvníkem a sleduj, co se změní.' : 'Klikej na tlačítka a sleduj, co se změní.') : i < 0 ? o.e : o.l[min(i, o.l.length - 1)][1];
  }
  function stavHraj() { $('hraj').textContent = hraje ? 'Pauza' : 'Přehrát'; $('velke').hidden = hraje || rezim !== 'video' || !$('konec').hidden; }
  function prehraj(ano) {
    if (ano && jeKonec()) usek(-1);
    hraje = ano; if (umi) { if (ano) rekni(); else { vyrok = null; mlc(); domluvil = true; } } stavHraj();
  }
  function konec() { hraje = false; i = o.l.length; $('konec').hidden = false; ul.d[o.id] = 1; uloz(); stavHraj(); osaKresli(); }
  function prepni(m) {
    rezim = m; prehraj(false); $('mvideo').setAttribute('aria-pressed', m === 'video'); $('mpokus').setAttribute('aria-pressed', m === 'pokus');
    $('ovlvideo').hidden = m !== 'video'; $('ovlpokus').hidden = m === 'video'; $('konec').hidden = true; tonStop();
    if (m === 'pokus') { v = cil = vych(o); t = 0; ovladani(); } else usek(-1);
    titulek(); stavHraj();
  }
  function ovladani() {
    const el = $('ovlpokus');
    if (o.u) {
      const [n, a, b, s, j] = o.u, txt = x => x.toLocaleString('cs-CZ').replace('-', '−') + (j ? ' ' + j : '');
      el.innerHTML = `<label class="posuv" for="posuvnik"><span>${n}: <output id="hodnota">${txt(v)}</output></span><input id="posuvnik" type="range" min="${a}" max="${b}" step="${s}" value="${v}"></label>${o.zvuk ? '<button class="btn cerv" id="ton">Pustit tón</button>' : ''}`;
      $('posuvnik').addEventListener('input', e => { v = cil = +e.target.value; $('hodnota').textContent = txt(v); if (ton) ton.o.frequency.value = v; });
      if (o.zvuk) $('ton').addEventListener('click', () => { if (ton) return tonStop(); try { const a = new AudioContext(), os = a.createOscillator(), g = a.createGain(); g.gain.value = .06; os.frequency.value = v; os.connect(g).connect(a.destination); os.start(); ton = { a, o: os }; $('ton').textContent = 'Vypnout tón'; } catch { $('ton').textContent = 'Zvuk tu nejde pustit'; } });
    } else {
      el.innerHTML = `<div class="volby">${o.o.map((n, k) => `<button class="btn" id="volba${k}" aria-pressed="${k === v}">${n}</button>`).join('')}</div>`;
      o.o.forEach((_, k) => $('volba' + k).addEventListener('click', () => { v = cil = k; t = 0; o.o.forEach((_, m) => $('volba' + m).setAttribute('aria-pressed', m === k)); }));
    }
  }
  function tonStop() { if (ton) { ton.a.close(); ton = null; if ($('ton')) $('ton').textContent = 'Pustit tón'; } }
  function osaKresli() { [...$('osa').children].forEach((b, k) => b.firstChild.style.setProperty('--k', (k - 1 < i ? 100 : k - 1 > i ? 0 : min(100, ti / delka(i) * 100)) + '%')); }

  function radky(s, max) { const out = ['']; for (const w of s.split(' ')) { if ((out.at(-1) + ' ' + w).length > max && out.at(-1)) out.push(w); else out[out.length - 1] += (out.at(-1) ? ' ' : '') + w; } return out; }
  function kresli() {
    if (!plat($('platno'))) return;
    c.save();
    if (rezim === 'video' && i < 0) { // úvodní karta dílu
      bg(RED); at(400, 240, t * .1, 1, () => { for (let k = 0; k < 12; k++) { const a = k * TAU / 12; G([[0, 0], [cos(a) * 700, sin(a) * 700], [cos(a + .26) * 700, sin(a + .26) * 700]], 'rgba(255,255,255,.1)'); } });
      const l = radky(o.e, 24), n = l.length; l.forEach((s, k) => T(s, 400, 120 + (k - (n - 1) / 2) * 60, 52, WHI));
      cat(200, 460, 1.5, { t }); apple(610, 390, 1.6, { t, r: sin(t * 2) * .1 });
    } else o.s(t, krok(o, v), p);
    c.restore();
    const kdo = hraje && i >= 0 && !jeKonec() ? o.l[i][0] : '', k = hraje && (ti < delka(i) - 1 || !domluvil) ? abs(sin(t * 11)) : 0;
    if (plat($('hk'), 130)) { c.clearRect(0, 0, 130, 130); cat(58, 128, .98, { t, k: kdo === 'k' ? k : 0 }); }
    if (plat($('hj'), 130)) { c.clearRect(0, 0, 130, 130); apple(65, 78, 1.15, { t, k: kdo === 'j' ? k : 0, r: kdo === 'j' ? sin(t * 6) * .07 : 0 }); }
  }

  let min0 = 0, uvodT = 0;
  function smycka(cas) {
    requestAnimationFrame(smycka);
    const dt = min(.05, (cas - min0) / 1000 || 0); min0 = cas;
    if (!o) { if (!klid) { uvodT += dt; if (scrollY < innerHeight) plakat(uvodT); } return; }
    const bezi = rezim === 'pokus' || hraje;
    if (bezi) {
      const d = dt * (pomalu && rezim === 'video' ? .75 : 1); t += d; p += d * krok(o, v);
      if (o.u) { const r = (cil - v) * min(1, d * 2.6), m = o.u[3] * d * 2; v = abs(cil - v) < max(m, 1e-3) ? cil : v + (abs(r) < m ? Math.sign(cil - v) * m : r); } else v = cil;
      if (rezim === 'video') { ti += d; const D = delka(i); if (ti > D && (domluvil || ti > D * 2.5)) i + 1 >= o.l.length ? konec() : usek(i + 1); osaKresli(); }
    }
    kresli();
  }

  /* ---------- kvíz ---------- */
  function kviz() {
    let ok = 0, hot = 0; $('vysledek').textContent = '';
    $('otazky').innerHTML = o.q.map((q, k) => { const m = [1, 2, 3].sort(() => Math.random() - .5); return `<fieldset data-k="${k}"><legend>${q[0]}</legend>${m.map(x => `<button data-x="${x}">${q[x]}</button>`).join('')}</fieldset>`; }).join('');
    $('otazky').onclick = e => {
      const b = e.target.closest('button'); if (!b || b.disabled) return; const f = b.closest('fieldset'), dobre = b.dataset.x === '1';
      f.querySelectorAll('button').forEach(x => { x.disabled = true; if (x.dataset.x === '1') { x.className = 'ano'; x.textContent += ' ✓'; } }); if (!dobre) { b.className = 'ne'; b.textContent += ' ✗'; }
      ok += dobre; hot++;
      if (hot < 3) { $('vysledek').textContent = dobre ? 'Správně! Kocour tleská tlapkami.' : 'Vedle, ale i Newton se někdy spletl. Správná odpověď je zelená.'; return; }
      ul.h[o.id] = max(ul.h[o.id] || 0, ok); uloz();
      $('vysledek').innerHTML = `${hvezdy(ok)} ${['Nevadí! Pusť si díl znovu a zkus to ještě jednou.', 'Jedna hvězda. Zkus to znovu, půjde to líp.', 'Dvě hvězdy! Ke třetí chybí kousek.', 'Tři hvězdy! Izák je pyšný, kocour žárlí.'][ok]} <button class="btn" id="kvznovu">Kvíz znovu</button>`;
      $('kvznovu').onclick = kviz;
    };
  }

  /* ---------- stránka dílu a adresy ---------- */
  function otevri(x) {
    o = x; t = p = 0; ul.r = o.r; uloz(); $('domu').hidden = true; $('dil').hidden = false;
    $('nazev').textContent = o.n; $('kde').textContent = o.r + '. třída'; $('zpet').href = '#t' + o.r; $('platno').setAttribute('aria-label', 'Animace: ' + o.n);
    $('body').innerHTML = o.z.map(s => `<li>${s}</li>`).join(''); $('doma').textContent = o.d;
    $('osa').innerHTML = ['Úvod', ...o.l.map((_, k) => 'Scéna ' + (k + 1))].map((n, k) => `<button aria-label="${n}" data-k="${k - 1}"><i></i></button>`).join('');
    const k = TEMATA.indexOf(o), a = TEMATA[k - 1], b = TEMATA[k + 1];
    $('dalsi').innerHTML = (a ? `<a class="btn" href="#${a.id}">Předchozí: ${a.n}</a>` : '<span></span>') + (b ? `<a class="btn" href="#${b.id}">Další: ${b.n}</a>` : '');
    prepni('video'); osaKresli(); kviz(); scrollTo(0, 0);
  }
  function trasa() {
    const h = location.hash.slice(1), x = TEMATA.find(q => q.id === h), m = h.match(/^t([1-9])$/);
    if (x) return otevri(x);
    if (o) { hraje = false; mlc(); tonStop(); o = null; }
    if (m) { ul.r = +m[1]; uloz(); $('hledat').value = ''; }
    $('dil').hidden = true; $('domu').hidden = false; karty(); plakat(uvodT || 3.4);
  }
  $('osa').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { usek(+b.dataset.k); stavHraj(); osaKresli(); } });
  $('hraj').onclick = () => prehraj(!hraje); $('velke').onclick = () => prehraj(true);
  $('platno').onclick = () => { if (rezim === 'video' && $('konec').hidden) prehraj(!hraje); };
  $('mvideo').onclick = () => prepni('video'); $('mpokus').onclick = $('kpokus').onclick = () => prepni('pokus');
  $('kznovu').onclick = () => { usek(-1); prehraj(true); };
  $('kkviz').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); $('kviz').scrollIntoView({ behavior: klid ? 'auto' : 'smooth' }); };
  $('hlas').onclick = () => { hlas = !hlas; $('hlas').textContent = hlas ? 'Hlas zapnutý' : 'Hlas vypnutý'; $('hlas').setAttribute('aria-pressed', hlas); if (hraje) rekni(); };
  $('tempo').onclick = () => { pomalu = !pomalu; $('tempo').setAttribute('aria-pressed', pomalu); $('tempo').textContent = pomalu ? 'Normálně' : 'Pomaleji'; if (hraje) rekni(); };
  if (!document.fullscreenEnabled) $('cela').hidden = true;
  $('cela').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else $('kino').requestFullscreen().catch(() => { $('cela').hidden = true; }); };
  addEventListener('keydown', e => { if (!o || rezim !== 'video' || e.target.closest('button,input,a')) return; if (e.key === ' ') { e.preventDefault(); prehraj(!hraje); } if (e.key === 'ArrowRight' && i + 1 < o.l.length) usek(i + 1); if (e.key === 'ArrowLeft' && i > -1) usek(min(i, o.l.length) - 1); osaKresli(); stavHraj(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && o) { if (hraje) prehraj(false); tonStop(); } });
  addEventListener('hashchange', trasa); addEventListener('resize', () => { if (!o) { karty(); plakat(uvodT || 3.4); } });
  trasa(); document.fonts?.load('700 20px "Baloo 2"', 'ěščř').then(() => { if (!o) karty(); }).catch(() => { });
  requestAnimationFrame(smycka);
}
