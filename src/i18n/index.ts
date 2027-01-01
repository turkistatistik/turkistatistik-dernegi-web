export type Dil = 'tr' | 'en';

// Sayfa adresleri. İngilizce sayfa src/pages/en/ altına eklenince "en" adresi buraya yazılır;
// dil bağlantısı ve hreflang etiketleri o sayfada kendiliğinden çıkar.
export const sayfalar = {
  anasayfa: { tr: '', en: '' },
  hakkimizda: { tr: 'hakkimizda.html', en: 'about.html' },
  tuzuk: { tr: 'tuzuk.html', en: 'statutes.html' },
  dergi: { tr: 'dergi.html', en: 'journal.html' },
  etkinlikler: { tr: 'etkinlikler.html', en: 'events.html' },
  'tid-genc': { tr: 'tid-genc.html', en: 'tid-genc.html' },
  uyelik: { tr: 'uyelik.html', en: 'membership.html' },
  iletisim: { tr: 'iletisim.html', en: 'contact.html' },
  kaynaklar: { tr: 'kaynaklar.html', en: 'resources.html' },
  sozluk: { tr: 'sozluk.html', en: 'glossary.html' },
  'sozluk-grafigi': { tr: 'sozluk-grafigi.html', en: 'glossary-graph.html' },
  'site-haritasi': { tr: 'site-haritasi.html', en: 'site-map.html' },
} satisfies Record<string, { tr: string; en: string | null }>;

export type SayfaAdi = keyof typeof sayfalar;

const kok = import.meta.env.BASE_URL.replace(/\/$/, '');

/** public/ içindeki bir dosyanın adresi */
export const dosya = (yol: string) => `${kok}/${yol}`;

/** Sayfanın o dildeki adresi; o dilde sayfa yoksa null */
export function sayfaYolu(sayfa: SayfaAdi, dil: Dil): string | null {
  let adres: string | null = sayfalar[sayfa][dil];
  if (adres === null) return null;
  // Önizleme sunucusu (npm run dev) .html uzantılı adresleri tanımaz.
  if (import.meta.env.DEV) adres = adres.replace(/\.html$/, '');
  return `${kok}/${dil === 'en' ? 'en/' : ''}${adres}`;
}

/** Bağlantı adresi; İngilizcesi henüz yoksa Türkçe sayfaya gider */
export const baglanti = (sayfa: SayfaAdi, dil: Dil = 'tr') =>
  sayfaYolu(sayfa, dil) ?? sayfaYolu(sayfa, 'tr')!;

export const metin = {
  tr: {
    dernek: 'Türk İstatistik Derneği',
    birim: 'Türk İstatistik Derneği, Genç İstatistikçiler Birimi',
    icerigeGec: 'İçeriğe geç',
    anaMenu: 'Ana menü',
    menuDugmesi: 'Menüyü aç/kapat',
    digerDil: 'English',
    uyeOl: 'Üye olun',
    etkinlikSitesi: 'Etkinliğin sitesi',
    tanim: "1990'da kurulan bilimsel meslek derneği.",
    haklar: 'Türk İstatistik Derneği. Tüm hakları saklıdır.',
    tasarim: 'Tasarım',
    sayfa: {
      anasayfa: 'Anasayfa',
      hakkimizda: 'Hakkımızda',
      tuzuk: 'Tüzük',
      dergi: 'Dergi',
      etkinlikler: 'Etkinlikler',
      'tid-genc': 'TİD-Genç',
      uyelik: 'Üyelik',
      iletisim: 'İletişim',
      kaynaklar: 'Kaynaklar',
      sozluk: 'Sözlük',
      'sozluk-grafigi': 'İlişki grafiği',
      'site-haritasi': 'Site haritası',
    },
  },
  en: {
    dernek: 'Turkish Statistical Association',
    birim: 'Turkish Statistical Association, Young Statisticians Section',
    icerigeGec: 'Skip to content',
    anaMenu: 'Main menu',
    menuDugmesi: 'Open or close the menu',
    digerDil: 'Türkçe',
    uyeOl: 'Become a member',
    etkinlikSitesi: 'Event website',
    tanim: 'Scientific and professional association, founded in 1990.',
    haklar: 'Turkish Statistical Association. All rights reserved.',
    tasarim: 'Design',
    sayfa: {
      anasayfa: 'Home',
      hakkimizda: 'About',
      tuzuk: 'Statutes',
      dergi: 'Journal',
      etkinlikler: 'Events',
      'tid-genc': 'TİD-Genç',
      uyelik: 'Membership',
      iletisim: 'Contact',
      kaynaklar: 'Resources',
      sozluk: 'Glossary',
      'sozluk-grafigi': 'Graph of terms',
      'site-haritasi': 'Site map',
    },
  },
} satisfies Record<Dil, { sayfa: Record<SayfaAdi, string> } & Record<string, unknown>>;
