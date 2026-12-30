// Sözlük grafiğindeki noktaların yeri derlemede hesaplanır; tarayıcı yalnızca hazır konumları çizer.
const onbellek = new Map<string, Float64Array>();

/** Bağlı noktaları yaklaştıran, öbürlerini uzaklaştıran yerleşim. Sonuç 0–1 arasındadır: x0, y0, x1, y1… */
export function yerlestir(n: number, baglar: [number, number][]): Float64Array {
  const anahtar = `${n}:${baglar.join(';')}`;
  const eski = onbellek.get(anahtar);
  if (eski) return eski;
  const k = Math.sqrt(1 / n);
  const p = new Float64Array(2 * n);
  // Altın açıyla dizilen başlangıç, her derlemede aynı sonucu verir.
  for (let i = 0; i < n; i++) {
    const r = 0.5 * Math.sqrt((i + 0.5) / n), a = i * 2.399963;
    p[2 * i] = r * Math.cos(a); p[2 * i + 1] = r * Math.sin(a);
  }
  const adim = 260;
  for (let t = 0; t < adim; t++) {
    const g = new Float64Array(2 * n);
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const dx = p[2 * i]! - p[2 * j]!, dy = p[2 * i + 1]! - p[2 * j + 1]!;
        const f = (k * k) / (dx * dx + dy * dy + 1e-6);
        g[2 * i]! += dx * f; g[2 * i + 1]! += dy * f; g[2 * j]! -= dx * f; g[2 * j + 1]! -= dy * f;
      }
      // Kopuk parçalar uzağa kaçmasın
      g[2 * i]! -= p[2 * i]! * 3; g[2 * i + 1]! -= p[2 * i + 1]! * 3;
    }
    for (const [a, b] of baglar) {
      const dx = p[2 * a]! - p[2 * b]!, dy = p[2 * a + 1]! - p[2 * b + 1]!;
      const f = Math.hypot(dx, dy) / k * 0.06;
      g[2 * a]! -= dx * f; g[2 * a + 1]! -= dy * f; g[2 * b]! += dx * f; g[2 * b + 1]! += dy * f;
    }
    const isi = 0.05 * (1 - t / adim) + 0.0005;
    for (let i = 0; i < n; i++) {
      const u = Math.hypot(g[2 * i]!, g[2 * i + 1]!) || 1, m = Math.min(u, isi) / u;
      p[2 * i]! += g[2 * i]! * m; p[2 * i + 1]! += g[2 * i + 1]! * m;
    }
  }
  for (const e of [0, 1]) {
    let az = Infinity, cok = -Infinity;
    for (let i = e; i < 2 * n; i += 2) { az = Math.min(az, p[i]!); cok = Math.max(cok, p[i]!); }
    for (let i = e; i < 2 * n; i += 2) p[i] = (p[i]! - az) / (cok - az);
  }
  onbellek.set(anahtar, p);
  return p;
}
