// Sitedeki dış bağlantıları dener. Yalnızca kesin kırık olanlar (404, 410, bulunamayan alan adı) hata sayılır;
// 403 ve 999 gibi yanıtlar otomatik denetimi reddeden sitelerdir, uyarı olarak yazılır.
import { readFileSync, readdirSync } from 'node:fs';

const yerler = new Map();
for (const d of readdirSync('dist', { recursive: true, withFileTypes: true })) {
  if (!d.name.endsWith('.html')) continue;
  const yol = `${d.parentPath}/${d.name}`;
  for (const [, a] of readFileSync(yol, 'utf8').matchAll(/<a\b[^>]* href="(https?:\/\/[^"]+)"/g)) {
    const adres = a.replaceAll('&amp;', '&').replaceAll('&#38;', '&');
    if (!yerler.has(adres)) yerler.set(adres, yol.replace(/^dist/, ''));
  }
}
async function dene(adres) {
  for (let i = 0; ; i++) {
    try {
      const y = await fetch(adres, { redirect: 'follow', signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'Mozilla/5.0 (baglanti denetimi)' } });
      await y.body?.cancel();
      return y.status;
    } catch (e) {
      if (i === 1) return e.cause?.code ?? e.name;
    }
  }
}
const sira = [...yerler.keys()], kirik = [], uyari = [];
await Promise.all(Array.from({ length: 10 }, async () => {
  for (let a; (a = sira.shift()); ) {
    const s = await dene(a);
    if ([404, 410, 'ENOTFOUND'].includes(s)) kirik.push(`${s} ${a} (${yerler.get(a)})`);
    else if (typeof s !== 'number' || s >= 400) uyari.push(`${s} ${a}`);
  }
}));
if (uyari.length) console.log(`Elle bakılacak ${uyari.length} bağlantı:\n  ${uyari.join('\n  ')}`);
if (kirik.length) { console.error(`Kırık ${kirik.length} bağlantı:\n  ${kirik.join('\n  ')}`); process.exit(1); }
console.log(`${yerler.size} dış bağlantı denendi, kırık yok.`);
