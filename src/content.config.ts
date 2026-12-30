import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Her içerik dil klasöründe durur: src/content/tr/..., src/content/en/...
const veri = (dosya: string) => glob({ base: './src/content', pattern: `{tr,en}/${dosya}.yaml` });

const ikiDil = z.object({ tr: z.string(), en: z.string() });

const etkinlikler = defineCollection({
  loader: glob({ base: './src/content', pattern: '{tr,en}/etkinlikler/*.md' }),
  schema: z
    .object({
      baslik: z.string(),
      baslangic: z.coerce.date(),
      bitis: z.coerce.date().optional(),
      // Günü kesin değilse yalnızca ay ve yıl yazılır.
      yalnizAy: z.boolean().default(false),
      yer: z.string(),
      baglanti: z.url().optional(),
    })
    .refine((e) => !e.bitis || e.bitis >= e.baslangic, { error: 'Bitiş tarihi başlangıçtan önce olamaz.' }),
});

const kongreler = defineCollection({
  loader: glob({ base: './src/content', pattern: 'kongreler.yaml' }),
  schema: z.object({ maddeler: z.array(z.object({ no: z.number(), tarih: ikiDil, yer: z.string() })) }),
});

const dergi = defineCollection({
  loader: glob({ base: './src/content', pattern: 'dergi.yaml' }),
  schema: z.object({
    issn: z.string(),
    sonSayi: z.object({
      cilt: z.number(),
      sayi: z.number(),
      tarih: ikiDil,
      makaleler: z.array(z.object({ baslik: z.string(), yazarlar: z.string(), sayfa: z.string(), no: z.number() })),
    }),
    arsiv: z.array(z.object({ yil: z.number(), sayilar: z.array(z.object({ ad: z.string(), no: z.number() })) })),
  }),
});

// Tüzük: her bölüm ya paragraf, ya liste, ya da kişi tablosu.
const tuzuk = defineCollection({
  loader: glob({ base: './src/content', pattern: 'tr/tuzuk.yaml' }),
  schema: z.object({
    maddeler: z.array(
      z.object({
        no: z.number(),
        baslik: z.string(),
        bolum: z.array(
          z.object({
            p: z.string().optional(),
            madde: z.array(z.string()).optional(),
            sayi: z.array(z.string()).optional(),
            harf: z.array(z.string()).optional(),
            ilk: z.number().optional(),
            kisiler: z.array(z.object({ ad: z.string(), gorev: z.string() })).optional(),
          }),
        ),
      }),
    ),
  }),
});

const kisi = z.object({ ad: z.string(), gorev: z.string().optional() });
const kurullar = defineCollection({
  loader: veri('kurullar'),
  schema: z.object({ yonetim: z.array(kisi), denetleme: z.array(kisi) }),
});

const baglantilar = defineCollection({
  loader: veri('baglantilar'),
  schema: z.object({
    maddeler: z.array(z.object({ ad: z.string(), aciklama: z.string(), adres: z.url() })),
  }),
});

const bolumler = defineCollection({
  loader: veri('bolumler'),
  schema: z.object({
    maddeler: z.array(z.object({ universite: z.string(), bolum: z.string(), adres: z.url() })),
  }),
});

const sozluk = defineCollection({
  loader: glob({ base: './src/content', pattern: 'sozluk.yaml' }),
  schema: z.object({ maddeler: z.array(z.object({ ad: z.string(), en: z.string(), tanim: z.string(), tanimEn: z.string() })) }),
});

const iletisim = defineCollection({
  loader: glob({ base: './src/content', pattern: 'iletisim.yaml' }),
  schema: z.object({
    eposta: z.email(),
    facebook: z.url(),
    instagram: z.url(),
    linkedin: z.url(),
    banka: z.object({ hesapAdi: z.string(), sube: z.string(), iban: z.string() }),
  }),
});

export const collections = { etkinlikler, kongreler, dergi, tuzuk, kurullar, baglantilar, bolumler, sozluk, iletisim };
