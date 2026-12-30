// Sözlük grafiği. Konumlar hazır gelir; yalnızca bir şey değiştiğinde bir kez çizilir, sürekli çalışan canlandırma yoktur.
const tuval = document.querySelector('.sozluk-grafigi canvas');
const genis = matchMedia('(min-width: 861px)');
if (tuval) {
  if (genis.matches) baslat();
  else genis.addEventListener('change', baslat, { once: true });
}

function baslat() {
  const { n, b } = JSON.parse(document.getElementById('grafik-verisi').textContent);
  const c = tuval.getContext('2d');
  const renk = (ad) => getComputedStyle(document.documentElement).getPropertyValue(ad).trim();
  const MAVI = renk('--mavi'), LACIVERT = renk('--lacivert'), ACIK = '#c5dbea', YAZI = renk('--yazi');
  const sadelestir = (s) => s.toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu, '').replaceAll('ı', 'i').trim();
  const adlar = n.map((d) => sadelestir(d[0]));
  const komsu = n.map(() => []);
  for (let i = 0; i < b.length; i += 2) { komsu[b[i]].push(b[i + 1]); komsu[b[i + 1]].push(b[i]); }
  const cap = komsu.map((k) => 2 + Math.min(5, Math.sqrt(k.length) * 0.9));
  const onem = n.map((_, i) => i).sort((x, y) => komsu[y].length - komsu[x].length);

  let G = 0, Y = 0, olcek = 1, kayX = 0, kayY = 0, uzerinde = -1, bulunan = null, bekliyor = false;
  const PAY = 60;
  const X = (i) => PAY + (n[i][2] / 1000) * (G - 2 * PAY) * olcek + kayX;
  const D = (i) => PAY / 2 + (n[i][3] / 1000) * (Y - PAY) * olcek + kayY;

  function ciz() {
    bekliyor = false;
    c.clearRect(0, 0, G, Y);
    c.lineWidth = 0.6; c.strokeStyle = ACIK; c.beginPath();
    for (let i = 0; i < b.length; i += 2) { c.moveTo(X(b[i]), D(b[i])); c.lineTo(X(b[i + 1]), D(b[i + 1])); }
    c.stroke();
    const vurgu = new Set(uzerinde >= 0 ? [uzerinde, ...komsu[uzerinde]] : bulunan ?? []);
    c.fillStyle = MAVI; c.globalAlpha = vurgu.size ? 0.35 : 1; c.beginPath();
    for (let i = 0; i < n.length; i++) { const x = X(i), y = D(i); c.moveTo(x + cap[i], y); c.arc(x, y, cap[i], 0, 6.283); }
    c.fill(); c.globalAlpha = 1;
    if (uzerinde >= 0) {
      c.strokeStyle = MAVI; c.lineWidth = 1.5; c.beginPath();
      for (const j of komsu[uzerinde]) { c.moveTo(X(uzerinde), D(uzerinde)); c.lineTo(X(j), D(j)); }
      c.stroke();
    }
    c.fillStyle = LACIVERT; c.beginPath();
    for (const i of vurgu) { const x = X(i), y = D(i), r = cap[i] + 2; c.moveTo(x + r, y); c.arc(x, y, r, 0, 6.283); }
    c.fill();
    // Adlar: vurgulananlar, yoksa en çok bağlı terimler; üst üste gelen yazılmaz
    c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = '#fff'; c.lineWidth = 4;
    const kutular = [];
    let kalan = vurgu.size ? 40 : Math.round(45 * olcek);
    for (const i of vurgu.size ? [...(uzerinde >= 0 ? [uzerinde] : []), ...vurgu] : onem) {
      if (!kalan) break;
      const x = X(i), y = D(i);
      if (x < 0 || y < 0 || x > G || y > Y) continue;
      c.font = `${i === uzerinde ? '600 18px' : '16px'} ${YAZI}`;
      const g = c.measureText(n[i][0]).width, sol = x + cap[i] + 5 + g > G ? x - cap[i] - 5 - g : x + cap[i] + 5;
      if (kutular.some((k) => sol < k[0] + k[2] + 6 && sol + g + 6 > k[0] && Math.abs(y - k[1]) < 19)) continue;
      kutular.push([sol, y, g]); kalan--;
      c.strokeText(n[i][0], sol, y); c.fillText(n[i][0], sol, y);
    }
  }
  const yenile = () => { if (!bekliyor) { bekliyor = true; requestAnimationFrame(ciz); } };

  function boyutla() {
    const k = tuval.getBoundingClientRect(), o = Math.min(devicePixelRatio || 1, 2);
    if (!k.width) return;
    G = k.width; Y = k.height; tuval.width = G * o; tuval.height = Y * o; c.setTransform(o, 0, 0, o, 0, 0); yenile();
  }
  const bul = (e) => {
    const k = tuval.getBoundingClientRect(), x = e.clientX - k.left, y = e.clientY - k.top;
    let en = -1, u = 144;
    for (let i = 0; i < n.length; i++) { const d = (X(i) - x) ** 2 + (D(i) - y) ** 2; if (d < u) { u = d; en = i; } }
    return en;
  };
  function olcekle(carpan) {
    if (!carpan) { olcek = 1; kayX = kayY = 0; } else {
      const yeni = Math.min(8, Math.max(1, olcek * carpan)), o = yeni / olcek;
      kayX = G / 2 - PAY - (G / 2 - PAY - kayX) * o; kayY = Y / 2 - PAY / 2 - (Y / 2 - PAY / 2 - kayY) * o; olcek = yeni;
      if (olcek === 1) kayX = kayY = 0;
    }
    yenile();
  }

  let tut = null, tasindi = false;
  tuval.addEventListener('pointerdown', (e) => { tut = [e.clientX - kayX, e.clientY - kayY, e.clientX, e.clientY]; tasindi = false; tuval.setPointerCapture(e.pointerId); });
  tuval.addEventListener('pointermove', (e) => {
    if (tut) {
      if (Math.hypot(e.clientX - tut[2], e.clientY - tut[3]) > 4) tasindi = true;
      if (tasindi) { kayX = e.clientX - tut[0]; kayY = e.clientY - tut[1]; yenile(); }
      return;
    }
    const i = bul(e);
    if (i !== uzerinde) { uzerinde = i; tuval.style.cursor = i < 0 ? 'grab' : 'pointer'; yenile(); }
  });
  tuval.addEventListener('pointerup', (e) => { const t = tasindi; tut = null; if (!t) { const i = bul(e); if (i >= 0) location.href = n[i][1]; } });
  tuval.addEventListener('pointercancel', () => { tut = null; });
  tuval.addEventListener('pointerleave', () => { if (uzerinde >= 0) { uzerinde = -1; yenile(); } });
  for (const d of document.querySelectorAll('.grafik-arac [data-olcek]')) d.addEventListener('click', () => olcekle(Number(d.dataset.olcek)));
  document.getElementById('grafik-ara').addEventListener('input', (e) => {
    const a = sadelestir(e.target.value);
    bulunan = a.length > 1 ? adlar.flatMap((ad, i) => (ad.includes(a) ? [i] : [])) : null;
    yenile();
  });
  new ResizeObserver(boyutla).observe(tuval);
  document.fonts.ready.then(yenile);
}
