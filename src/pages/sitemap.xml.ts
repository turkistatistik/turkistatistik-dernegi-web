import type { APIRoute } from 'astro';
import { sayfaYolu, sayfalar, type SayfaAdi } from '../i18n';
import { terimListesi } from '../i18n/sozluk';

// Bütün sayfaların iki dildeki adresleri. Yeni sayfa ve terimler kendiliğinden eklenir.
export const GET: APIRoute = async ({ site }) => {
  const tam = (yol: string) => new URL(yol, site).href.replaceAll('&', '&amp;');
  const ciftler: { tr: string; en: string | null }[] = [
    ...(Object.keys(sayfalar) as SayfaAdi[]).map((s) => ({ tr: sayfaYolu(s, 'tr')!, en: sayfaYolu(s, 'en') })),
    ...(await terimListesi('tr')).map((t) => ({ tr: t.yol, en: t.digerYol })),
  ];
  const kayitlar = ciftler.flatMap(({ tr, en }) => {
    const diller = en
      ? `<xhtml:link rel="alternate" hreflang="tr" href="${tam(tr)}"/><xhtml:link rel="alternate" hreflang="en" href="${tam(en)}"/>`
      : '';
    return [tr, en].filter((y) => y !== null).map((y) => `<url><loc>${tam(y)}</loc>${diller}</url>`);
  });
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${kayitlar.join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
};
