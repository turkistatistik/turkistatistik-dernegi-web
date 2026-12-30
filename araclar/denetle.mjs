// Derlenen siteyi (dist/) denetler. "npm run build" sonunda çalışır; hata varsa derleme durur ve site yayımlanmaz.
import { readFileSync, readdirSync } from 'node:fs';
import { parse } from 'yaml';
import { sozlukOzeti, tuzukOzeti } from './ozet.mjs';

const KOK = 'dist';
const SITE = 'https://www.turkistatistik.org.tr';
const hatalar = [];
const hata = (yer, ne) => hatalar.push(`${yer}: ${ne}`);

const dosyalar = new Set(readdirSync(KOK, { recursive: true, withFileTypes: true })
  .filter((d) => d.isFile())
  .map((d) => `${d.parentPath}/${d.name}`.replaceAll('\\', '/').slice(KOK.length)));
const sayfalar = new Map([...dosyalar].filter((d) => d.endsWith('.html')).map((d) => [d, readFileSync(KOK + d, 'utf8')]));
const dosyaYolu = (adres) => (adres.endsWith('/') ? `${adres}index.html` : adres);
const adresi = (dosya) => SITE + dosya.replace(/\/index\.html$/, '/');
const coz = (s) => s.replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&#38;', '&').replaceAll('&amp;', '&');
const kimlikler = new Map([...sayfalar].map(([d, h]) => [d, new Set([...h.matchAll(/ id="([^"]+)"/g)].map((m) => coz(m[1])))]));
const tek = (h, kalip) => coz(kalip.exec(h)?.[1] ?? '').trim();

// 1. Her sayfa: başlık, açıklama, tek h1, kendi adresi, görsellerde açıklama, iç bağlantılar
const basliklar = new Map();
for (const [d, h] of sayfalar) {
  const baslik = tek(h, /<title>([^<]*)<\/title>/);
  if (!baslik) hata(d, 'sayfa başlığı yok');
  const dil = tek(h, /<html lang="([^"]+)"/);
  const anahtar = `${dil} ${baslik}`;
  if (basliklar.has(anahtar)) hata(d, `başlığı ${basliklar.get(anahtar)} ile aynı`);
  basliklar.set(anahtar, d);
  if (dil !== (d.startsWith('/en/') ? 'en' : 'tr')) hata(d, `sayfa dili yanlış (${dil})`);
  if (!tek(h, /<meta name="description" content="([^"]*)"/)) hata(d, 'açıklaması yok');
  const h1 = h.match(/<h1[ >]/g)?.length ?? 0;
  if (h1 !== 1) hata(d, `${h1} tane h1 var, bir tane olmalı`);
  if (tek(h, /<link rel="canonical" href="([^"]*)"/) !== adresi(d)) hata(d, 'canonical adresi yanlış');
  for (const [etiket] of h.matchAll(/<img\b[^>]*>/g)) if (!/ alt="[^"]+"/.test(etiket)) hata(d, `görselin açıklaması yok: ${etiket.slice(0, 80)}`);
  for (const [, ham] of h.matchAll(/ (?:href|src|srcset)="((?:\/(?!\/)|#)[^"]*)"/g)) {
    const [yol, bolum] = coz(ham).split('#');
    const hedef = yol ? dosyaYolu(decodeURI(yol)) : d;
    if (!dosyalar.has(hedef)) hata(d, `kırık bağlantı ${ham}`);
    else if (bolum && !kimlikler.get(hedef)?.has(decodeURIComponent(bolum))) hata(d, `bağlantının bölümü yok ${ham}`);
  }
  // 2. Öbür dildeki sayfa da buraya bağlanmalı
  const diller = Object.fromEntries([...h.matchAll(/<link rel="alternate" hreflang="(tr|en)" href="([^"]+)"/g)].map((m) => [m[1], m[2]]));
  if (!diller.tr || !diller.en) hata(d, 'öbür dildeki karşılığı yok');
  for (const a of Object.values(diller)) {
    const es = sayfalar.get(dosyaYolu(a.slice(SITE.length)));
    if (!es) hata(d, `öbür dildeki sayfa yok: ${a}`);
    else if (!es.includes(`href="${adresi(d)}"`)) hata(d, `${a} bu sayfaya geri bağlanmıyor`);
  }
  // 3. Kimlik ve iletişim kuralları
  if (/@turkistatistik\.org(?!\.tr)/.test(h)) hata(d, 'eski uzantılı e-posta var');
  if (/fonts\.(googleapis|gstatic)\.com/.test(h)) hata(d, 'dışarıdan yazı tipi yükleniyor');
}

// 4. Site haritası sayfalarla birebir aynı olmalı
const harita = [...readFileSync(`${KOK}/sitemap.xml`, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => coz(m[1]));
const beklenen = new Set([...sayfalar.keys()].map(adresi));
for (const a of beklenen) if (!harita.includes(a)) hata('sitemap.xml', `eksik ${a}`);
for (const a of harita) if (!beklenen.has(a)) hata('sitemap.xml', `olmayan sayfa ${a}`);
if (new Set(harita).size !== harita.length) hata('sitemap.xml', 'yinelenen adres var');
if (!readFileSync(`${KOK}/robots.txt`, 'utf8').includes(`Sitemap: ${SITE}/sitemap.xml`)) hata('robots.txt', 'site haritası yazmıyor');

// 5. llms.txt bağlantıları
for (const [, a] of readFileSync(`${KOK}/llms.txt`, 'utf8').matchAll(/\]\(([^)]+)\)/g))
  if (!dosyalar.has(dosyaYolu(a.slice(SITE.length)))) hata('llms.txt', `kırık bağlantı ${a}`);

// 6. Sözlük: yinelenen terim ve PDF'in güncelliği
const { maddeler } = parse(readFileSync('src/content/sozluk.yaml', 'utf8'));
for (const alan of ['ad', 'en']) {
  const gorulen = new Set();
  for (const m of maddeler) {
    const k = m[alan].toLocaleLowerCase(alan === 'ad' ? 'tr' : 'en');
    if (gorulen.has(k)) hata('sozluk.yaml', `yinelenen terim ${m[alan]}`);
    gorulen.add(k);
  }
}
const pdf = JSON.parse(readFileSync('src/content/sozluk-pdf.json', 'utf8'));
for (const dil of ['tr', 'en'])
  if (pdf[dil].ozet !== sozlukOzeti(maddeler, dil)) hata('sozluk-pdf.json', `sözlük değişmiş, ${dil} PDF'i eski; yeniden üretilmeli`);

// 7. Tüzük çevirisi Türkçesiyle aynı yapıda olmalı, PDF'i güncel olmalı
const tuzuk = Object.fromEntries(['tr', 'en'].map((d) => [d, parse(readFileSync(`src/content/${d}/tuzuk.yaml`, 'utf8')).maddeler]));
const yapi = (m) => JSON.stringify(m.bolum.map((b) => Object.entries(b).map(([k, v]) => [k, Array.isArray(v) ? v.length : typeof v === 'number' ? v : 1])));
if (tuzuk.tr.length !== tuzuk.en.length) hata('en/tuzuk.yaml', `${tuzuk.en.length} madde var, Türkçesinde ${tuzuk.tr.length}`);
tuzuk.tr.forEach((m, i) => { if (!tuzuk.en[i] || tuzuk.en[i].no !== m.no || yapi(m) !== yapi(tuzuk.en[i])) hata('en/tuzuk.yaml', `${m.no}. maddenin yapısı Türkçesinden farklı`); });
const tuzukPdf = JSON.parse(readFileSync('src/content/tuzuk-pdf.json', 'utf8'));
if (tuzukPdf.ozet !== tuzukOzeti(tuzuk.en)) hata('tuzuk-pdf.json', 'İngilizce tüzük değişmiş, PDF eski; yeniden üretilmeli');

if (hatalar.length) {
  console.error(`Denetim: ${hatalar.length} hata\n` + hatalar.slice(0, 50).map((h) => `  ${h}`).join('\n') + (hatalar.length > 50 ? `\n  … ve ${hatalar.length - 50} hata daha` : ''));
  process.exit(1);
}
console.log(`Denetim: ${sayfalar.size} sayfa, ${harita.length} site haritası adresi, ${maddeler.length} terim; hata yok.`);
