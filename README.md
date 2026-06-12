# Türk İstatistik Derneği — Web Sitesi

Statik (HTML/CSS/JS) kurumsal web sitesi. Build/derleme gerektirmez; dosyalar olduğu gibi
Turhost (veya herhangi bir) paylaşımlı hosting'e yüklenir.

## Dosya yapısı
```
turk-istatistik-dernegi/
├── index.html          Anasayfa
├── hakkimizda.html     Hakkımızda (tarihçe, resmî misyon/vizyon, kurullar)
├── tuzuk.html          Amaç & Tüzük (amaç maddeleri)
├── dergi.html          İstatistik: Journal of TSA (güncel sayı bilgisi)
├── etkinlikler.html    Etkinlikler / Haberler (18. Öğrenci Kolokyumu vb.)
├── uyelik.html         Üyelik (asil/aday üye, başvuru adımları, aidat)
├── iletisim.html       İletişim (adres, e-posta, web, sosyal medya, harita, form)
└── assets/
    ├── css/style.css   Tüm stiller (marka rengi #3070C0)
    ├── js/main.js      Mobil menü + footer yılı
    └── img/            Logolar (amblemden üretildi) + favicon
```

## İletişim & sosyal medya (resmî bilgilerle dolu)
Tüm bilgiler derneğin resmî sitesinden (turkistatistik.org.tr) alınarak işlenmiştir:
- **E-posta:** info@turkistatistik.org
- **Web:** www.turkistatistik.org.tr
- **Facebook (grup):** https://www.facebook.com/groups/5666664966
- **Instagram:** https://www.instagram.com/turkistatistikdernk/
- **LinkedIn:** https://www.linkedin.com/company/türk-istatistik-derneği/
- **Adres:** Dr. Mediha Eldem Sok. No: 56/12, Kültür Mah. 06640 Kızılay, Çankaya/Ankara

> Artık zorunlu placeholder yoktur; site yayına hazırdır.

## Turhost'a yükleme
1. Turhost **cPanel → Dosya Yöneticisi**'ni açın.
2. `public_html` klasörüne girin (alan adının kök dizini).
3. Bu klasördeki **tüm dosya ve klasörleri** (`index.html`, diğer `.html`'ler, `assets/`)
   `public_html` içine yükleyin. *(Bu README'yi yüklemenize gerek yok.)*
   - Alternatif: FileZilla gibi bir FTP istemcisiyle de aynı dosyaları aktarabilirsiniz.
4. Tarayıcıdan alan adınızı açın — site `index.html` ile açılır.

## Yerel önizleme (yayınlamadan önce bilgisayarda görmek için)
Proje klasöründe terminal açıp:
```
python3 -m http.server 8000
```
ardından tarayıcıda **http://localhost:8000** adresini açın.

## İçerik notları
- Metinler kamuya açık kaynaklardan derlenmiştir; yayın öncesi dernek tarafından teyit
  edilmesi önerilir.
- `etkinlikler.html` içindeki etkinlikler **örnek** içeriktir; gerçek program ile güncelleyin.
- İletişim formu varsayılan olarak `mailto:` ile çalışır (ziyaretçinin e-posta uygulamasını
  açar). Doğrudan sunucudan e-posta göndermek isterseniz, basit bir PHP handler (`gonder.php`,
  PHP `mail()`) ekleyip formun `action` değerini ona yönlendirebilirsiniz.

## Logolar
`assets/img/` içindeki PNG'ler, Downloads klasöründeki kaynak PDF'lerden (amblem + yatay/dikey
logo) yüksek çözünürlükte üretilmiş, arka planı şeffaf hâle getirilmiştir.

---

## Güncellemeler (TİD-Genç, Kaynaklar, formlar)

**Yeni sayfalar**
- `tid-genc.html` — Genç İstatistikçiler Birimi: kuruluş duyurusu, başvuru çağrısı, WhatsApp katılım formu.
- `kaynaklar.html` — 24 üniversitenin İstatistik Bölümleri tablosu + faydalı bağlantılar (TÜİK, EuroStat, Resmî İstatistik Portalı, DergiPark). Footer'dan erişilir.

**WhatsApp katılım formu (önemli)**
TİD-Genç sayfasındaki "WhatsApp Grubuna Katıl" formu **Netlify Forms** ile çalışır:
- Site **Netlify'da** yayınlanınca form otomatik algılanır; gönderimler Netlify panelinde **Forms** sekmesinde birikir.
- **E-posta bildirimi için:** Netlify → Site → **Forms → Form notifications → Add notification → Email** → `info@turkistatistik.org` girilmelidir. Böylece her katılım isteği e-posta olarak gelir.
- Not: Yerel önizlemede (python http.server) veya Netlify dışı bir hostta form gönderimi e-posta atmaz.

**Üyelik / başvuru bağlantıları**
- e-Devlet "Dernek Üyelik Başvurusu": https://www.turkiye.gov.tr/icisleri-dernek-uyelik-basvurusu
- TİD-Genç başvuru formları (LinkedIn kısa linkleri — zamanla değişebilir): Aday Üyelik `lnkd.in/dWAm8jgj`, Yürütme Kurulu `lnkd.in/dxvtEpMQ`
- Aidat IBAN: TR37 0006 4000 0014 2190 7105 37 (Türkiye İş Bankası, Beşevler/Ankara). Güncel aidat tutarı dernekten teyit edilmeli.

**Sosyal medya (tüm sayfalarda tutarlı)**
Facebook grubu · Instagram (turkistatistikdernk) · LinkedIn (company/turk-istatistik-dernegi) · TİD-Genç LinkedIn (showcase/tidgenc).
