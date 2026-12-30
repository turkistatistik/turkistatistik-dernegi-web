import { tekVeri } from './icerik';
import type { Dil } from './index';

export interface Terim {
  /** Sayfa adresinin son parçası, ör. "fisher-bilgisi" */
  no: string;
  ad: string;
  diger: string;
  tanim: string;
  harf: string;
  yol: string;
  digerYol: string;
  ilgili: { ad: string; yol: string }[];
}

const sadelestir = (s: string) => s.toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu, '').replaceAll('ı', 'i');
const adres = (s: string) => sadelestir(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const kok = import.meta.env.BASE_URL.replace(/\/$/, '');
// Önizleme sunucusu .html uzantılı adresleri tanımaz.
const uzanti = import.meta.env.DEV ? '' : '.html';
const yollar = {
  tr: (ad: string) => `${kok}/sozluk/${adres(ad)}${uzanti}`,
  en: (ad: string) => `${kok}/en/glossary/${adres(ad)}${uzanti}`,
};

/** Her terim için ilgili terimlerin sıra numaraları: önce tanımında geçenler ve onu tanımında geçirenler, seyrek olanlar başta. */
function iliskiler(maddeler: { en: string; tanimEn: string }[]) {
  const kacis = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // Türkçe ekler eşleşmeyi bozduğu için ilişkiler İngilizce tanımlardan bulunur.
  const kaliplar = maddeler.map((m) => {
    const adlar = m.en.replace(/ \(.*\)$/, '').split('; ').map((a) => kacis(a.toLowerCase()));
    return new RegExp(`(?<![\\w-])(?:${adlar.join('|')})s?(?![\\w-])`);
  });
  const metinler = maddeler.map((m) => m.tanimEn.toLowerCase());
  const gecen = kaliplar.map((k, i) => metinler.flatMap((t, j) => (j !== i && k.test(t) ? [j] : [])));
  const baglar = maddeler.map(() => new Set<number>());
  gecen.forEach((yerler, i) => {
    if (yerler.length > 40) return; // "data", "sample" gibi her yerde geçenler bağ sayılmaz
    for (const j of yerler) { baglar[i]!.add(j); baglar[j]!.add(i); }
  });
  // Bağı az olanlar, adında aynı ayırt edici sözcük bulunan ve tanımında geçen genel terimlerle tamamlanır.
  const sozcukler = maddeler.map((m) => new Set(m.en.toLowerCase().match(/[\p{L}]{4,}/gu) ?? []));
  const adinda = new Map<string, number[]>();
  sozcukler.forEach((k, i) => k.forEach((w) => adinda.set(w, [...(adinda.get(w) ?? []), i])));
  return baglar.map((b, i) => {
    const secilen = [...b].sort((a, c) => gecen[a]!.length - gecen[c]!.length || a - c).slice(0, 8);
    const ortak = [...sozcukler[i]!].map((w) => adinda.get(w)!).filter((l) => l.length <= 25).sort((a, c) => a.length - c.length).flat();
    const genel = kaliplar.flatMap((_, j) => (gecen[j]!.length > 40 && gecen[j]!.includes(i) ? [j] : []));
    for (const j of [...ortak, ...genel]) {
      if (secilen.length >= 5) break;
      if (j !== i && !secilen.includes(j)) secilen.push(j);
    }
    return secilen;
  });
}

const onbellek = new Map<Dil, Promise<Terim[]>>();

/** O dilde alfabetik terim listesi */
export function terimListesi(dil: Dil): Promise<Terim[]> {
  if (!onbellek.has(dil) || import.meta.env.DEV) onbellek.set(dil, hazirla(dil));
  return onbellek.get(dil)!;
}

async function hazirla(dil: Dil): Promise<Terim[]> {
  const { maddeler } = await tekVeri('sozluk');
  const bag = iliskiler(maddeler);
  const adi = (i: number) => (dil === 'tr' ? maddeler[i]!.ad : maddeler[i]!.en);
  const sira = new Intl.Collator(dil);
  const digerDil = dil === 'tr' ? 'en' : 'tr';
  return maddeler
    .map((m, i) => {
      const ad = adi(i);
      const diger = dil === 'tr' ? m.en : m.ad;
      return {
        no: adres(ad), ad, diger,
        tanim: dil === 'tr' ? m.tanim : m.tanimEn,
        harf: ad[0]!.toLocaleUpperCase(dil),
        yol: yollar[dil](ad),
        digerYol: yollar[digerDil](diger),
        ilgili: bag[i]!.map((j) => ({ ad: adi(j), yol: yollar[dil](adi(j)) })).sort((a, b) => sira.compare(a.ad, b.ad)),
      };
    })
    .sort((a, b) => sira.compare(a.ad, b.ad));
}
