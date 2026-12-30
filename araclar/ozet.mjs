import { createHash } from 'node:crypto';

/** Bir dildeki PDF'e giren metnin özeti. Terimler değişince değişir, PDF'in güncelliği bununla anlaşılır. */
export const sozlukOzeti = (maddeler, dil) =>
  createHash('sha256')
    .update(JSON.stringify(maddeler.map((m) => [m.ad, m.en, dil === 'tr' ? m.tanim : m.tanimEn])))
    .digest('hex')
    .slice(0, 16);

/** İngilizce tüzük PDF'ine giren metnin özeti */
export const tuzukOzeti = (maddeler) => createHash('sha256').update(JSON.stringify(maddeler)).digest('hex').slice(0, 16);
