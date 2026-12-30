import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';

export default defineConfig({
  site: 'https://www.turkistatistik.org.tr',
  // Eski adresler (/hakkimizda.html) çalışmaya devam etsin diye sayfalar .html olarak üretilir.
  build: { format: 'preserve' },
  // Boşluklar düz HTML'deki gibi davransın.
  compressHTML: true,
  // Türkçe adresin başına ek almaz, İngilizce /en/ altında durur.
  i18n: { locales: ['tr', 'en'], defaultLocale: 'tr' },
  // Kesme işaretleri yazıldığı gibi kalsın.
  markdown: { processor: satteri({ features: { smartPunctuation: false } }) },
});
