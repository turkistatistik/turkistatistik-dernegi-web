# Türk İstatistik Derneği — Web Sitesi

Astro ile derlenen statik kurumsal web sitesi. Node.js 22.23.4 ya da üstü gerekir.

## Çalıştırma
```
npm install        ilk seferde
npm run dev        önizleme: http://localhost:4321
npm run build      denetler ve dist/ klasörüne derler
```

## İçerik nerede?
Sık değişen bilgiler `src/content/` içinde, kod bilgisi gerektirmeyen dosyalarda durur.

| Dosya | İçerik |
|---|---|
| `tr/etkinlikler/*.md` | Etkinlikler, her biri ayrı dosya. En yeni dördü ana sayfada görünür, birincisi büyük başlıkla öne çıkar |
| `tr/kurullar.yaml` | Yönetim ve denetleme kurulu üyeleri |
| `tr/tuzuk.yaml` | Tüzüğün tam metni; PDF'i `public/assets/belgeler/tid-tuzuk.pdf` |
| `en/tuzuk.yaml` | Tüzüğün resmî olmayan İngilizce çevirisi, Türkçesiyle aynı yapıda; PDF'i `tid-tuzuk-en.pdf` |
| `kongreler.yaml` | 1999'dan beri istatistik kongreleri |
| `dergi.yaml` | Derginin son sayısı ve arşivi (DergiPark numaralarıyla) |
| `tr/bolumler.yaml` | Üniversitelerin istatistik bölümleri |
| `sozluk.yaml` | İstatistik terimleri sözlüğü, iki dilde; PDF'leri `public/assets/belgeler/tid-sozluk.pdf` ve `tid-sozluk-en.pdf`, terimler değişince onlar da yeniden üretilir |
| | Her terimin iki dilde kendi sayfası da bu dosyadan oluşur (`/sozluk/…`, `/en/glossary/…`). `sitemap.xml` ve `llms.txt` derlemede kendiliğinden güncellenir |
| `tr/baglantilar.yaml` | Kaynaklar sayfasındaki bağlantılar |
| `iletisim.yaml` | E-posta, sosyal medya, banka hesabı |

Yeni etkinlik için `src/content/tr/etkinlikler/` içine bir dosya eklenir:
```
---
baslik: "Etkinliğin adı"
baslangic: 2027-03-12
bitis: 2027-03-13
yer: "Üniversite ya da şehir"
baglanti: "https://..."
---

Kısa açıklama.
```
- `bitis` ve `baglanti` isteğe bağlı. Günü belli değilse `yalnizAy: true` eklenir, yalnızca ay ve yıl görünür.
- Sıralama yeniden eskiyedir.
- Açıklama "18. İstatistik..." gibi sayı ve noktayla başlıyorsa `18\.` yazılır, yoksa liste sanılır.

Sayfaların kendi metinleri `src/pages/`, ortak başlık ve alt bilgi `src/components/`, stiller
`src/styles/site.css`, görseller `public/assets/img/` içindedir. Renkler, yazı boyutları ve motifin ölçüsü
`site.css` dosyasının başındaki `:root` bölümünde tek yerde tanımlıdır.

## Başvuru formları
Üyelik ve TİD-Genç sayfalarındaki belgeler `public/assets/belgeler/` içindedir: `asli-uyelik-formu.pdf`, `aday-uyelik-formu.pdf`,
`uyelik-kvkk-aydinlatma-metni.pdf`, `yurutme-kurulu-kvkk-aydinlatma-metni.pdf`. Yeni sürüm aynı adla üzerine yazılır. Yürütme Kurulu başvuru formunun PDF'i henüz yoktur,
yerinde "yakında" yazar; `yurutme-kurulu-basvuru-formu.pdf` adıyla konunca kendiliğinden bağlantıya döner.

## Otomatik denetimler
`npm run build` siteyi derledikten sonra denetler (`araclar/denetle.mjs`). Hata bulursa derleme durur, site yayımlanmaz:
- Site haritası sayfalarla birebir aynı mı, `robots.txt` ve `llms.txt` doğru mu
- Kırık iç bağlantı, eksik başlık, açıklama veya görsel açıklaması var mı
- Her sayfanın öbür dilde karşılığı var mı
- Sözlükte yinelenen terim var mı, PDF'ler güncel mi

GitHub bunu her PR'da çalıştırır (`.github/workflows/denetim.yml`). Pazartesi günleri dış bağlantılar da denenir;
elle denemek için `npm run dis-baglantilar`.

## İngilizce sürüm
Türkçe adresler aynı kalır, İngilizce sayfalar `/en/` altında yayımlanır. Bir sayfayı eklemek için:
1. `src/pages/en/` içine sayfayı yazın (ör. `about.astro`).
2. `src/i18n/index.ts` içindeki sayfa listesinde `en` adresini girin (ör. `'about.html'`).
3. Varsa içeriğini `src/content/en/` altına, Türkçesiyle aynı dosya adıyla koyun.

Dil bağlantısı, hreflang etiketleri ve İngilizce logo bundan sonra kendiliğinden görünür.

## İletişim & sosyal medya (resmî bilgilerle dolu)
Tüm bilgiler derneğin resmî sitesinden (turkistatistik.org.tr) alınarak işlenmiştir:
- **E-posta:** info@turkistatistik.org.tr
- **Web:** www.turkistatistik.org.tr
- **Facebook (grup):** https://www.facebook.com/groups/5666664966
- **Instagram:** https://www.instagram.com/turkistatistikdernk/
- **LinkedIn:** https://www.linkedin.com/company/türk-istatistik-derneği/

## Yayımlama
**GitHub Pages:** `.github/workflows/deploy.yml`, `main` dalına gelen her değişiklikte siteyi derleyip
yayımlar. Depoda *Settings → Pages → Source* bir kez **GitHub Actions** yapılmalıdır.

**Paylaşımlı hosting (Turhost vb.):** `npm run build` çalıştırın, `dist/` klasörünün **içindekileri**
`public_html` içine yükleyin.

## İçerik notları
- Metinler kamuya açık kaynaklardan derlenmiştir; yayın öncesi dernek tarafından teyit
  edilmesi önerilir.

## Logolar
`public/assets/img/` içindeki logolar ve motifler Kurumsal Kimlik klasöründeki SVG'lerin aynısıdır, değiştirilmez:
- `logo-yatay`: Dernek logosu, tek satırlı yatay. `-beyaz` lacivert zemin, `-en` İngilizce sayfalar içindir.
- `logo-genc`: birim adlı logo, yalnızca TİD-Genç sayfasında kullanılır.
- `motif-lacivert`, `motif-mavi`: köşe motifi, sağ alt köşede durur.
- `paylasim-tr.png`, `paylasim-en.png`: bağlantı paylaşılınca görünen görsel (1200 × 627).

## Yazı tipi
Libertinus Serif `public/assets/yazi/` içinden yüklenir (normal, yarı kalın, italik). Dosyalar Latin harflerine
indirgenmiş WOFF2'dir, lisansı aynı klasördeki `OFL.txt` dosyasındadır. ₺ işareti bu yazı tipinde yoktur,
yedek yazı tipinden gelir.

---

## Güncellemeler (TİD-Genç, Kaynaklar, formlar)

**Yeni sayfalar**
- `tid-genc` — Genç İstatistikçiler Birimi: kuruluş duyurusu, başvuru çağrısı.
- `kaynaklar` — 24 üniversitenin İstatistik Bölümleri tablosu + faydalı bağlantılar (TÜİK, EuroStat, Resmî İstatistik Portalı, DergiPark). Footer'dan erişilir.

> Not: WhatsApp grubu duyurusu/katılım formu, grup TİD'e ait olmadığı için kaldırılmıştır.

**Üyelik / başvuru bağlantıları**
- e-Devlet "Dernek Üyelik Başvurusu": https://www.turkiye.gov.tr/icisleri-dernek-uyelik-basvurusu
- TİD-Genç başvuru formları (LinkedIn kısa linkleri — zamanla değişebilir): Aday Üyelik `lnkd.in/dWAm8jgj`, Yürütme Kurulu `lnkd.in/dxvtEpMQ`
- Aidat IBAN: TR37 0006 4000 0014 2190 7105 37 (Türkiye İş Bankası, Beşevler/Ankara). Güncel aidat tutarı dernekten teyit edilmeli.

**Sosyal medya (tüm sayfalarda tutarlı)**
Facebook grubu · Instagram (turkistatistikdernk) · LinkedIn (company/turk-istatistik-dernegi) · TİD-Genç LinkedIn (showcase/tidgenc).
