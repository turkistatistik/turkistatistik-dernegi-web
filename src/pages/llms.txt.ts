import type { APIRoute } from 'astro';
import { dosya, metin, sayfaYolu, type Dil, type SayfaAdi } from '../i18n';
import { tekVeri } from '../i18n/icerik';
import { terimListesi } from '../i18n/sozluk';

// Yapay zekâ araçları için sitenin özeti (llmstxt.org biçiminde).
export const GET: APIRoute = async ({ site }) => {
  const tam = (yol: string) => new URL(yol, site).href;
  const { eposta } = await tekVeri('iletisim');
  const { issn } = await tekVeri('dergi');
  const sayi = (await terimListesi('tr')).length;

  const aciklamalar: Record<Dil, [SayfaAdi, string][]> = {
    tr: [
      ['hakkimizda', 'tarihçe, kurucular, misyon, vizyon ve kurullar'],
      ['tuzuk', 'tüzüğün 35 maddelik tam metni'],
      ['etkinlikler', "son etkinlikler ve 1999'dan bugüne istatistik kongreleri"],
      ['dergi', `İstatistik: Journal of the Turkish Statistical Association (ISSN ${issn}), son sayı ve arşiv`],
      ['uyelik', 'üyelik türleri, başvuru ve aidat'],
      ['tid-genc', 'Genç İstatistikçiler Birimi, aday üyelik'],
      ['kaynaklar', 'istatistik lisans programları ve resmî istatistik bağlantıları'],
      ['iletisim', 'e-posta adresleri ve sosyal medya hesapları'],
    ],
    en: [
      ['hakkimizda', 'history, founders, mission, vision and boards'],
      ['tuzuk', 'unofficial English translation of the statutes; the Turkish text prevails'],
      ['etkinlikler', 'recent events and statistics congresses since 1999'],
      ['dergi', `İstatistik: Journal of the Turkish Statistical Association (ISSN ${issn}), latest issue and archive`],
      ['uyelik', 'types of membership, applications and dues'],
      ['tid-genc', 'Young Statisticians Section, candidate membership'],
      ['kaynaklar', 'undergraduate statistics programmes and official statistics links'],
      ['iletisim', 'email addresses and social media accounts'],
    ],
  };
  const liste = (dil: Dil) =>
    aciklamalar[dil].map(([s, a]) => `- [${metin[dil].sayfa[s]}](${tam(sayfaYolu(s, dil)!)}): ${a}`).join('\n');

  return new Response(
    `# Türk İstatistik Derneği

> 1990'da kurulan Türk İstatistik Derneği (TİD), istatistik ve olasılık alanında çalışanları bir araya getiren ve 1999'dan beri istatistik kongreleri düzenleyen bilimsel meslek derneğidir. İngilizce adı Turkish Statistical Association'dır (TSA).

Site Türkçe ve İngilizcedir. İletişim: ${eposta}

## Sayfalar

${liste('tr')}

## Sözlük

- [İstatistik terimleri sözlüğü](${tam(sayfaYolu('sozluk', 'tr')!)}): ${sayi} terimin Türkçe tanımı ve İngilizce karşılığı, her terimin ayrı sayfası vardır
- [Glossary of statistical terms](${tam(sayfaYolu('sozluk', 'en')!)}): ${sayi} terms defined in English with their Turkish equivalents

## English pages

${liste('en')}

## Optional

- [Tüzük (PDF)](${tam(dosya('assets/belgeler/tid-tuzuk.pdf'))}): tüzüğün Türkçe tam metni
- [Sözlük (PDF)](${tam(dosya('assets/belgeler/tid-sozluk.pdf'))}): sözlüğün Türkçe sürümü
- [Glossary (PDF)](${tam(dosya('assets/belgeler/tid-sozluk-en.pdf'))}): the glossary in English
- [Asli üyelik formu (PDF)](${tam(dosya('assets/belgeler/asli-uyelik-formu.pdf'))}): asli üyelik başvuru formu
- [Aday üyelik formu (PDF)](${tam(dosya('assets/belgeler/aday-uyelik-formu.pdf'))}): aday üyelik başvuru formu
- [Üyelik KVKK aydınlatma metni (PDF)](${tam(dosya('assets/belgeler/uyelik-kvkk-aydinlatma-metni.pdf'))}): üyelik başvurularında kişisel verilerin işlenmesi
- [Yürütme Kurulu başvurusu KVKK aydınlatma metni (PDF)](${tam(dosya('assets/belgeler/yurutme-kurulu-kvkk-aydinlatma-metni.pdf'))}): TİD-Genç Yürütme Kurulu başvurularında kişisel verilerin işlenmesi
- [Site haritası](${tam(dosya('sitemap.xml'))}): bütün sayfaların adresleri
`,
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
};
