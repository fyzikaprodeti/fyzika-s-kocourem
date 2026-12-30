{
  const $ = i => document.getElementById(i);
  const klid = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const TRIDY = ['', 'Světlo, teplo a zvuky kolem nás.', 'Magnety, plavání, síla a první měření.', 'Z čeho jsou věci a co všechno umí voda.', 'Kompas, první obvod a chytré stroje.', 'Gravitace, vesmír a energie.', 'Částice, atomy, měření, hustota a elektřina.', 'Pohyb, síly, tlak a světlo.', 'Energie, teplo, proud a zvuk.', 'Elektromagnetismus, jádro a hvězdy.'];

  /* uložený postup: { id: počet hvězd }, d: zhlédnuté díly */
  let ul = { h: {}, d: {}, r: 1, p: 0 }; // p: počet správně spočítaných příkladů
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
    const np = PRIKLADY.filter(x => trida(x) === ul.r).length; $('napr').hidden = !!q || !np; $('napr').href = '#priklady-' + ul.r; $('napr').textContent = `Počítat příklady pro ${ul.r}. třídu`;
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
  let o = null, rezim = 'video', hraje = false, i = -1, ti = 0, t = 0, p = 0, v = 0, cil = 0, pos = 0, pomalu = false, hlas = true, ton = null, prol = 0;
  // namluvený díl je jeden souvislý zvuk; podle jeho času běží scény. Když se nenačte, běží čas sám s titulky.
  const zv = new Audio(), stary = document.createElement('canvas'), PROL = .45;
  let nejde = false, ticho = 0;
  zv.preload = 'auto';
  const bezZvuku = () => { nejde = true; $('bezhlasu').hidden = false; };
  zv.addEventListener('error', () => { if (o) bezZvuku(); });
  const mlc = () => zv.pause();
  const rychlost = () => { zv.preservesPitch = true; zv.playbackRate = pomalu ? .8 : 1; zv.muted = !hlas; };
  function rekni() {
    if (nejde) return; rychlost(); ticho = 0; if (abs(zv.currentTime - pos) > .25) zv.currentTime = pos;
    zv.play().catch(e => { if (e.name === 'NotAllowedError') prehraj(false); else if (e.name !== 'AbortError') bezZvuku(); });
  }
  const od = k => HLAS[o.id][k + 1], delka = k => od(k + 1) - od(k);
  const prolni = () => { const e = $('platno'); if (klid || !e.width || rezim !== 'video') return; stary.width = e.width; stary.height = e.height; stary.getContext('2d').drawImage(e, 0, 0); prol = PROL; };
  const jeKonec = () => i >= o.l.length;
  function scena(k) { // plynulý přechod na repliku k (−1 = titulky dílu)
    if (k !== i && (k < 0 || i < 0 || i >= o.l.length || (o.o && o.l[k][2] !== cil))) prolni();
    i = k; $('konec').hidden = true;
    if (k >= 0) { const n = o.l[k][2]; if (o.o && n !== cil) t = 0; cil = n; }
    if (k <= 0) { v = cil = o.l[0][2]; }
    titulek();
  }
  function usek(k) { // skok na repliku
    scena(k); ti = 0; pos = od(k); if (!nejde && zv.readyState) zv.currentTime = pos; if (hraje) rekni();
  }
  function titulek() {
    $('titulek').textContent = rezim === 'pokus' ? (o.u ? 'Hýbej posuvníkem a sleduj, co se změní.' : 'Klikej na tlačítka a sleduj, co se změní.') : i < 0 ? o.e : o.l[min(i, o.l.length - 1)][1];
  }
  function stavHraj() { $('hraj').textContent = hraje ? 'Pauza' : 'Přehrát'; $('velke').hidden = hraje || rezim !== 'video' || !$('konec').hidden; }
  function prehraj(ano) {
    if (ano && jeKonec()) usek(-1);
    hraje = ano; if (ano) rekni(); else mlc(); stavHraj();
  }
  function konec() { hraje = false; mlc(); i = o.l.length; $('konec').hidden = false; ul.d[o.id] = 1; uloz(); stavHraj(); osaKresli(); }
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
    if (prol > 0) { c.globalAlpha = prol / PROL; c.drawImage(stary, 0, 0, W, H); }
    c.restore();
    const kdo = hraje && i >= 0 && !jeKonec() ? o.l[i][0] : '', k = hraje && ti < delka(i) - .45 ? abs(sin(t * 11)) : 0;
    if (plat($('hk'), 130)) { c.clearRect(0, 0, 130, 130); cat(58, 128, .98, { t, k: kdo === 'k' ? k : 0 }); }
    if (plat($('hj'), 130)) { c.clearRect(0, 0, 130, 130); apple(65, 78, 1.15, { t, k: kdo === 'j' ? k : 0, r: kdo === 'j' ? sin(t * 6) * .07 : 0 }); }
  }

  let min0 = 0, uvodT = 0;
  function smycka(cas) {
    requestAnimationFrame(smycka);
    const dt = min(.05, (cas - min0) / 1000 || 0); min0 = cas;
    if (!o) { if (!klid) { uvodT += dt; if (scrollY < innerHeight) plakat(uvodT); } return; }
    prol = max(0, prol - dt); const bezi = rezim === 'pokus' || hraje;
    if (bezi) {
      const d = dt * (pomalu && rezim === 'video' ? .75 : 1); t += d; p += d * krok(o, v);
      if (o.u) { const r = (cil - v) * min(1, d * 2.6), m = o.u[3] * d * 2; v = abs(cil - v) < max(m, 1e-3) ? cil : v + (abs(r) < m ? Math.sign(cil - v) * m : r); } else v = cil;
      if (rezim === 'video') {
        if (nejde) pos += dt * (pomalu ? .8 : 1);
        else if (zv.ended) pos = od(o.l.length);
        else { const z = zv.currentTime; if (z > pos) { pos = z; ticho = 0; } else if ((ticho += dt) > 6) bezZvuku(); }
        let k = i; while (k < o.l.length && pos >= od(k + 1)) k++;
        if (k >= o.l.length) konec(); else { if (k !== i) scena(k); ti = pos - od(i); } osaKresli();
      }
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

  /* ---------- příklady ---------- */
  const trida = x => TEMATA.find(y => y.id === x.id).r;
  const cislo = s => { s = s.replace(/[\s\u00a0\u202f]/g, '').replace(/[−–]/g, '-').replace(',', '.'); return /^-?(\d+\.?\d*|\.\d+)$/.test(s) ? +s : NaN; };
  const spocitano = () => { $('cstav').textContent = ul.p ? 'Spočítáno správně: ' + ul.p + '.' : ''; };
  function pocty(el, seznam, odkaz) {
    el.replaceChildren(...seznam.map((x, k) => {
      const f = document.createElement('form'), id = el.id + k; f.noValidate = true;
      f.innerHTML = `<h3>${x.n}</h3><p></p><div class="odp"><label for="${id}"></label><input id="${id}" inputmode="decimal" autocomplete="off"><span></span></div><ol></ol><output for="${id}"></output><div class="tl"><button class="btn cerv">Zkontrolovat</button><button class="btn" type="button">Poradit krok</button><button class="btn" type="button">Nová čísla</button></div>${odkaz ? `<a href="#${x.id}">Pustit díl: ${TEMATA.find(y => y.id === x.id).n}</a>` : ''}`;
      const [zad] = f.getElementsByTagName('p'), [pole] = f.getElementsByTagName('input'), [ol] = f.getElementsByTagName('ol'), [out] = f.getElementsByTagName('output'), [, rada, nova] = f.getElementsByTagName('button');
      let e, kr, hot;
      const losuj = () => { const pred = e?.z; for (let i = 0; i < 20; i++) { e = x.f(); if (e.z !== pred) break; } kr = 0; hot = false; zad.textContent = e.z; f.querySelector('label').textContent = e.s + ' ='; f.querySelector('.odp span').textContent = e.j; pole.value = ''; pole.disabled = false; ol.replaceChildren(); out.textContent = ''; rada.disabled = false; };
      const krokuj = () => { const [n, t] = [['Co známe', e.zn], ['Vzorec', e.v], ['Dosadíme', `${e.s} = ${e.d}`], ['Výsledek', `${e.s} = ${cisloText(e.o)} ${e.j}`]][kr++], li = document.createElement('li'), b = document.createElement('b'); b.textContent = n; li.append(b, t); ol.append(li); if (kr > 3) rada.disabled = true; };
      f.onsubmit = ev => {
        ev.preventDefault(); if (hot) return; const o1 = cislo(pole.value);
        if (isNaN(o1)) { out.textContent = 'Napiš výsledek číslem, třeba 12,5.'; return; }
        if (abs(o1 - e.o) <= abs(e.o) * .005 + 1e-9) { hot = true; pole.disabled = true; const sam = kr < 4; while (kr < 4) krokuj(); if (sam) { ul.p++; uloz(); spocitano(); } out.textContent = 'Správně! ' + (e.p || '') + (sam ? ' Kocour ti dává pac.' : ''); }
        else out.textContent = 'Zatím ne. ' + (kr < 4 ? 'Zkus to znovu nebo si nech poradit krok.' : 'Podívej se na výsledek v postupu.');
      };
      rada.onclick = () => { krokuj(); if (kr > 3) out.textContent = 'Teď zkus nová čísla a spočítej to bez rady.'; }; nova.onclick = losuj; losuj(); return f;
    }));
  }
  const cisloText = q;
  function cviceni(r) {
    ul.r = r; uloz(); $('domu').hidden = $('dil').hidden = true; $('cviceni').hidden = false;
    $('cnazev').textContent = `Příklady pro ${r}. třídu`; $('ckde').textContent = r + '. třída'; $('czpet').href = '#t' + r; spocitano();
    $('ctridy').innerHTML = [6, 7, 8, 9].map(k => `<a class="btn" href="#priklady-${k}" ${k === r ? 'aria-current="true"' : ''}>${k}. třída</a>`).join('');
    pocty($('cpocty'), PRIKLADY.filter(x => trida(x) === r), true); scrollTo(0, 0);
  }

  /* ---------- stránka dílu a adresy ---------- */
  function otevri(x) {
    o = x; t = p = prol = 0; hraje = false; nejde = false; $('bezhlasu').hidden = true; zv.src = `hlas/${o.id}.mp3?v=1`; ul.r = o.r; uloz(); $('domu').hidden = $('cviceni').hidden = true; $('dil').hidden = false;
    const mp = PRIKLADY.filter(y => y.id === o.id); $('priklady').hidden = !mp.length; pocty($('pocty'), mp);
    $('nazev').textContent = o.n; $('kde').textContent = o.r + '. třída'; $('zpet').href = '#t' + o.r; $('platno').setAttribute('aria-label', 'Animace: ' + o.n);
    $('body').innerHTML = o.z.map(s => `<li>${s}</li>`).join(''); $('doma').textContent = o.d;
    $('osa').innerHTML = ['Úvod', ...o.l.map((_, k) => 'Scéna ' + (k + 1))].map((n, k) => `<button aria-label="${n}" data-k="${k - 1}"><i></i></button>`).join('');
    const k = TEMATA.indexOf(o), a = TEMATA[k - 1], b = TEMATA[k + 1];
    $('dalsi').innerHTML = (a ? `<a class="btn" href="#${a.id}">Předchozí: ${a.n}</a>` : '<span></span>') + (b ? `<a class="btn" href="#${b.id}">Další: ${b.n}</a>` : '');
    prepni('video'); osaKresli(); kviz(); scrollTo(0, 0);
  }
  function trasa() {
    const h = location.hash.slice(1), x = TEMATA.find(q => q.id === h), m = h.match(/^t([1-9])$/), mc = h.match(/^priklady-([6-9])$/);
    if (x) return otevri(x);
    if (o) { hraje = false; mlc(); tonStop(); o = null; }
    if (mc) return cviceni(+mc[1]);
    $('cviceni').hidden = true;
    if (m) { ul.r = +m[1]; uloz(); $('hledat').value = ''; }
    $('dil').hidden = true; $('domu').hidden = false; karty(); plakat(uvodT || 3.4);
  }
  $('osa').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { usek(+b.dataset.k); stavHraj(); osaKresli(); } });
  $('hraj').onclick = () => prehraj(!hraje); $('velke').onclick = () => prehraj(true);
  $('platno').onclick = () => { if (rezim === 'video' && $('konec').hidden) prehraj(!hraje); };
  $('mvideo').onclick = () => prepni('video'); $('mpokus').onclick = $('kpokus').onclick = () => prepni('pokus');
  $('kznovu').onclick = () => { usek(-1); prehraj(true); };
  $('kkviz').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); $('kviz').scrollIntoView({ behavior: klid ? 'auto' : 'smooth' }); };
  $('hlas').onclick = () => { hlas = !hlas; $('hlas').textContent = hlas ? 'Hlas zapnutý' : 'Hlas vypnutý'; $('hlas').setAttribute('aria-pressed', hlas); rychlost(); };
  $('tempo').onclick = () => { pomalu = !pomalu; $('tempo').setAttribute('aria-pressed', pomalu); $('tempo').textContent = pomalu ? 'Normálně' : 'Pomaleji'; rychlost(); };
  if (!document.fullscreenEnabled) $('cela').hidden = true;
  $('cela').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else $('kino').requestFullscreen().catch(() => { $('cela').hidden = true; }); };
  addEventListener('keydown', e => { if (!o || rezim !== 'video' || e.target.closest('button,input,a')) return; if (e.key === ' ') { e.preventDefault(); prehraj(!hraje); } if (e.key === 'ArrowRight' && i + 1 < o.l.length) usek(i + 1); if (e.key === 'ArrowLeft' && i > -1) usek(min(i, o.l.length) - 1); osaKresli(); stavHraj(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && o) { if (hraje) prehraj(false); tonStop(); } });
  addEventListener('hashchange', trasa); addEventListener('resize', () => { if (!o) { karty(); plakat(uvodT || 3.4); } });
  trasa(); document.fonts?.load('700 20px "Baloo 2"', 'ěščř').then(() => { if (!o) karty(); }).catch(() => { });
  requestAnimationFrame(smycka);
}
