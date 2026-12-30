import { getCollection, type CollectionEntry } from 'astro:content';
import type { Dil } from './index';

type VeriAdi = 'kurullar' | 'baglantilar' | 'bolumler';

/** src/content/<dil>/<ad>.yaml; o dilde dosya yoksa Türkçesi */
export async function veri<A extends VeriAdi>(ad: A, dil: Dil = 'tr'): Promise<CollectionEntry<A>['data']> {
  const hepsi = await getCollection(ad);
  const kayit = hepsi.find((k) => k.id === `${dil}/${ad}`) ?? hepsi.find((k) => k.id === `tr/${ad}`);
  if (!kayit) throw new Error(`src/content/tr/${ad}.yaml bulunamadı`);
  return kayit.data as CollectionEntry<A>['data'];
}

type TekDosya = 'iletisim' | 'dergi' | 'kongreler' | 'tuzuk' | 'sozluk';

/** Tek dosyalık içerik: src/content/<ad>.yaml (tüzük: src/content/tr/tuzuk.yaml) */
export async function tekVeri<A extends TekDosya>(ad: A): Promise<CollectionEntry<A>['data']> {
  const [kayit] = await getCollection(ad);
  if (!kayit) throw new Error(`${ad}.yaml bulunamadı`);
  return kayit.data as CollectionEntry<A>['data'];
}

/** Yeniden eskiye */
export async function etkinlikListesi(dil: Dil = 'tr') {
  const hepsi = await getCollection('etkinlikler', (e) => e.id.startsWith(`${dil}/`));
  return hepsi.sort((a, b) => b.data.baslangic.getTime() - a.data.baslangic.getTime());
}

/** 18–19 Ekim 2025, 30 Ekim–2 Kasım 2025, Ekim 2024 */
export function tarihYaz(e: { baslangic: Date; bitis?: Date | undefined; yalnizAy: boolean }, dil: Dil = 'tr') {
  const bicim = (d: Date, s: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(dil === 'tr' ? 'tr-TR' : 'en-GB', { ...s, timeZone: 'UTC' }).format(d);
  const ayYil = { month: 'long', year: 'numeric' } as const;
  if (e.yalnizAy) return bicim(e.baslangic, ayYil);
  const { baslangic: b, bitis: s } = e;
  const tam = (d: Date) => bicim(d, { day: 'numeric', ...ayYil });
  if (!s || s.getTime() === b.getTime()) return tam(b);
  if (bicim(b, { year: 'numeric' }) !== bicim(s, { year: 'numeric' })) return `${tam(b)}–${tam(s)}`;
  const ayni = b.getUTCMonth() === s.getUTCMonth();
  return `${bicim(b, ayni ? { day: 'numeric' } : { day: 'numeric', month: 'long' })}–${tam(s)}`;
}
