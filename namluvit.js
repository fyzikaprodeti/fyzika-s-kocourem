/* Nahrávání hlasu po větách. Nahrávky jsou v IndexedDB, ven jdou jen stažením ZIPu. */
{
  const $ = id => document.getElementById(id), vety = o => [['j', o.e], ...o.l];
  let o, k = 0, db = null, mam = new Map(), nahravac = null, ceka = false, prehrava = 0;
  const klic = (d = o, n = k) => d.id + '-' + n, zprava = s => { $('zprava').textContent = s; };
  const pamet = { get: n => { try { return localStorage.getItem(n); } catch { return null; } }, set: (n, h) => { try { localStorage.setItem(n, h); } catch { } } };

  /* ---------- úložiště ---------- */
  const slib = q => new Promise((ano, ne) => { q.onsuccess = () => ano(q.result); q.onerror = () => ne(q.error); });
  async function nacti() {
    const q = indexedDB.open('namlouvani', 1); q.onupgradeneeded = () => q.result.createObjectStore('n'); db = await slib(q);
    const s = db.transaction('n').objectStore('n'), [ks, hs] = await Promise.all([slib(s.getAllKeys()), slib(s.getAll())]); ks.forEach((x, i) => mam.set(x, hs[i]));
  }
  async function uloz(id, h) { mam.set(id, h); if (!db) throw 0; const tx = db.transaction('n', 'readwrite'); tx.objectStore('n').put(h, id); await new Promise((a, n) => { tx.oncomplete = a; tx.onerror = tx.onabort = n; }); }

  /* ---------- zobrazení ---------- */
  const hotovo = d => vety(d).filter((_, n) => mam.has(klic(d, n))).length;
  function dily() { const r = +$('trida').value; $('dilek').innerHTML = TEMATA.filter(d => d.r === r).map(d => `<option value="${d.id}">${d.n} (${hotovo(d)}/${vety(d).length})</option>`).join(''); $('dilek').value = o.id; }
  function ukaz() {
    const [w, text] = vety(o)[k], m = mam.has(klic()), n = vety(o).length, h = hotovo(o), bezi = !!nahravac || ceka;
    $('veta').textContent = text; $('kdo').textContent = (k ? '' : 'Název dílu, ') + (w === 'k' ? 'kocour Ampér' : 'jablko Izák') + ` · věta ${k + 1} z ${n}`;
    c = $('tvar').getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 168, 168); w === 'k' ? cat(76, 165, 1.25, { t: 0 }) : apple(84, 100, 1.5, { t: 0 });
    $('rec').textContent = ceka ? 'Čekám na mikrofon' : nahravac ? 'Zastavit' : m ? 'Nahrát znovu' : 'Nahrát'; $('rec').classList.toggle('bezi', bezi); $('rec').disabled = ceka;
    $('pust').disabled = bezi || !m; $('zpet').disabled = bezi || !k; $('dal').disabled = bezi || k + 1 >= n; $('cely').disabled = bezi || !h;
    $('cely').textContent = prehrava === 2 ? 'Zastavit přehrávání' : 'Poslechnout celý díl';
    $('trida').disabled = $('dilek').disabled = bezi; $('stahdil').disabled = bezi || !h; $('stahvse').disabled = bezi || !mam.size;
    $('tecky').innerHTML = vety(o).map((_, x) => `<button data-k="${x}" class="${mam.has(klic(o, x)) ? 'ma' : ''}" ${x === k ? 'aria-current="true"' : ''} ${bezi ? 'disabled' : ''} aria-label="Věta ${x + 1}${mam.has(klic(o, x)) ? ', nahraná' : ''}">${x + 1}</button>`).join('');
    const vse = TEMATA.reduce((a, d) => a + vety(d).length, 0); $('souhrn').textContent = `V tomto dílu máte ${h} z ${n} vět. Celkem ${mam.size} z ${vse}.`; dily();
  }
  function jdi(n) { ticho(); k = n; zprava(''); ukaz(); }
  function vyber(id) { ticho(); o = TEMATA.find(d => d.id === id) || TEMATA[0]; $('trida').value = o.r; const n = vety(o).findIndex((_, x) => !mam.has(klic(o, x))); k = max(0, n); pamet.set('namlouvani-dil', o.id); zprava(''); ukaz(); }

  /* ---------- nahrávání ---------- */
  async function nahraj() {
    ticho();
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return zprava('Tento prohlížeč nahrávat neumí. Otevřete stránku v Safari nebo Chrome.');
    ceka = true; zprava(''); ukaz(); let proud;
    try { proud = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true } }); }
    catch (e) { ceka = false; ukaz(); return zprava(e.name === 'NotAllowedError' ? 'Mikrofon je zakázaný. Povolte ho pro tuto stránku v nastavení prohlížeče.' : 'Mikrofon se nepodařilo spustit.'); }
    const typ = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find(x => MediaRecorder.isTypeSupported(x)), casti = [], id = klic();
    let r, ac = null, konec = false;
    const uklid = () => { konec = true; proud.getTracks().forEach(x => x.stop()); ac?.close().catch(() => { }); $('uroven').firstChild.style.transform = ''; nahravac = null; ceka = false; };
    try {
      r = new MediaRecorder(proud, { ...(typ && { mimeType: typ }), audioBitsPerSecond: 128000 });
      r.ondataavailable = e => { if (e.data.size) casti.push(e.data); };
      r.onerror = () => { uklid(); ukaz(); zprava('Nahrávání se přerušilo, zkuste to znovu.'); };
      r.onstart = () => { ceka = false; nahravac = r; ukaz(); zprava('Mluvte. Až dočtete, zmáčkněte Zastavit.'); };
      r.onstop = async () => {
        uklid(); const b = new Blob(casti, { type: r.mimeType || typ }); if (!b.size) { ukaz(); return zprava('Nic se nenahrálo, zkuste to znovu.'); }
        try { await uloz(id, { typ: b.type, data: await b.arrayBuffer() }); zprava('Uloženo. Poslechněte si to, nebo jděte na další větu.'); } catch { zprava('Nahráno, ale prohlížeč to neuložil natrvalo. Stáhněte si díl, než stránku zavřete.'); } ukaz();
      };
      r.start();
    } catch { uklid(); ukaz(); return zprava('Nahrávání se nepodařilo spustit.'); }
    try { // ukazatel hlasitosti
      ac = new AudioContext(); const a = ac.createAnalyser(), d = new Uint8Array(a.fftSize = 1024); ac.createMediaStreamSource(proud).connect(a);
      const krok = () => { if (konec) return; a.getByteTimeDomainData(d); let m = 0; for (const x of d) m = max(m, abs(x - 128)); $('uroven').firstChild.style.transform = `scaleX(${min(1, m / 90)})`; requestAnimationFrame(krok); }; krok();
    } catch { }
  }

  /* ---------- poslech ---------- */
  const zv = new Audio(); let adresa = '';
  function ticho() { prehrava = 0; zv.pause(); zv.onended = null; }
  function pust(n, dalsi, vys = 1) {
    const h = mam.get(klic(o, n)); if (adresa) URL.revokeObjectURL(adresa); adresa = URL.createObjectURL(new Blob([h.data], { type: h.typ }));
    zv.src = adresa; zv.preservesPitch = vys === 1; zv.playbackRate = vys; zv.onended = dalsi; zv.play().catch(e => { if (e.name !== 'AbortError') { ticho(); ukaz(); zprava('Nahrávku se nepodařilo přehrát.'); } });
  }
  function celyDil() {
    if (prehrava === 2) { ticho(); return ukaz(); } ticho(); prehrava = 2; let n = -1;
    const dalsi = () => { do n++; while (n < vety(o).length && !mam.has(klic(o, n))); if (n >= vety(o).length) { ticho(); return ukaz(); } k = n; ukaz(); pust(n, dalsi, vety(o)[n][0] === 'k' ? 1.2 : 1); }; zprava('Kocour je tu pro ukázku zvýšený a zrychlený.'); dalsi();
  }

  /* ---------- ZIP bez komprese ---------- */
  const TAB = Array.from({ length: 256 }, (_, n) => { for (let i = 0; i < 8; i++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const crc = d => { let x = -1; for (const b of d) x = TAB[(x ^ b) & 255] ^ (x >>> 8); return (x ^ -1) >>> 0; };
  function zip(soubory) {
    const casti = [], adr = []; let poz = 0, av = 0; const cis = (...x) => { const d = new DataView(new ArrayBuffer(x.reduce((a, [, s]) => a + s, 0))); let p = 0; for (const [h, s] of x) { s === 4 ? d.setUint32(p, h, true) : d.setUint16(p, h, true); p += s; } return new Uint8Array(d.buffer); };
    for (const [nazev, d] of soubory) {
      const j = new TextEncoder().encode(nazev), spol = [[20, 2], [2048, 2], [0, 2], [0, 2], [33, 2], [crc(d), 4], [d.length, 4], [d.length, 4], [j.length, 2], [0, 2]];
      adr.push(cis([0x02014b50, 4], [20, 2], ...spol, [0, 2], [0, 2], [0, 2], [0, 4], [poz, 4]), j); av += 46 + j.length;
      casti.push(cis([0x04034b50, 4], ...spol), j, d); poz += 30 + j.length + d.length;
    }
    return new Blob([...casti, ...adr, cis([0x06054b50, 4], [0, 2], [0, 2], [soubory.length, 2], [soubory.length, 2], [av, 4], [poz, 4], [0, 2])], { type: 'application/zip' });
  }
  function stahni(ds, nazev) {
    const s = [], info = [];
    for (const d of ds) vety(d).forEach(([w, text], n) => { const h = mam.get(klic(d, n)); if (!h) return; const f = klic(d, n) + (/mp4/.test(h.typ) ? '.m4a' : /webm/.test(h.typ) ? '.webm' : '.ogg'); s.push([f, new Uint8Array(h.data)]); info.push({ f, id: d.id, n, w, text }); });
    s.push(['info.json', new TextEncoder().encode(JSON.stringify(info, null, 1))]);
    const a = document.createElement('a'); a.href = URL.createObjectURL(zip(s)); a.download = nazev + '.zip'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); zprava('Soubor ' + a.download + ' se stahuje.');
  }

  /* ---------- ovládání ---------- */
  $('trida').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(r => `<option value="${r}">${r}. třída</option>`).join('');
  $('trida').onchange = () => vyber(TEMATA.find(d => d.r === +$('trida').value).id); $('dilek').onchange = () => vyber($('dilek').value);
  $('rec').onclick = () => { if (nahravac) { if (nahravac.state !== 'inactive') nahravac.stop(); } else if (!ceka) nahraj(); };
  $('pust').onclick = () => { ticho(); pust(k, null); ukaz(); }; $('zpet').onclick = () => jdi(k - 1); $('dal').onclick = () => jdi(k + 1);
  $('tecky').onclick = e => { const b = e.target.closest('button'); if (b) jdi(+b.dataset.k); };
  $('cely').onclick = celyDil; $('stahdil').onclick = () => stahni([o], o.id); $('stahvse').onclick = () => stahni(TEMATA, 'namluveno');
  document.addEventListener('visibilitychange', () => { if (document.hidden && nahravac?.state === 'recording') nahravac.stop(); });
  nacti().catch(() => zprava('Prohlížeč neumí nahrávky uložit (třeba v anonymním okně). Před zavřením stránky si je stáhněte.')).then(() => { const z = $('zprava').textContent; vyber(location.hash.slice(1) || pamet.get('namlouvani-dil') || 'energie-pohyb'); if (z) zprava(z); navigator.storage?.persist?.().catch(() => { }); });
}
