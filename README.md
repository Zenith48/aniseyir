# AniSeyir

AniSeyir, anime odakli bir web platformudur. Kullanici tarafinda anime listeleme, detay ve izleme sayfalari sunar; yonetim tarafinda ise anime/haber icerik yonetimi icin bir admin paneli bulunur. Veri katmani Firebase Firestore uzerinden calisir.

> Bu proje, hizli acilan ve sade arayuzlu bir anime deneyimi hedefler: "arama -> kesfetme -> izleme" akisini minimum tikla tamamlatir.

---

## Canli Deneyim

- Ana sayfa: `public/index.html`
- Anime listesi: `public/anime.html`
- Anime detay: `public/anime-detail.html`
- Izleme sayfasi: `public/watch.html`
- Giris/Kayit: `public/login.html`
- Admin panel: `public/admin/admin.html`



---

## One Cikan Ozellikler

- Firebase Firestore tabanli anime verisi yonetimi
- Tur/harf bazli filtreleme ve arama deneyimi
- Anime detay ve bolum izleme akislari
- Beğeni/takip benzeri kullanici etkileşimleri
- Admin panelden anime ekleme/duzenleme/silme
- Admin panelde haber ve istatistik sayfalari
- PWA manifest ve temel SEO metadata destegi

---

## Teknoloji Ozeti

- Frontend: HTML, CSS, Vanilla JavaScript
- UI kutuphaneleri: Bootstrap, Font Awesome
- Veri servisi: Firebase (Firestore, Auth/Storage entegrasyonlari)
- Dagitim: Firebase Hosting + GitHub Actions workflow dosyalari

---

## Proje Yapisi

```text
.
|- public/
|  |- admin/            # Yonetim paneli ekranlari
|  |- data/             # Veri katmani JS dosyalari
|  |- js/               # Client-side genel scriptler
|  |- css/              # Stil dosyalari
|  |- index.html        # Ana sayfa
|  |- anime.html        # Listeleme sayfasi
|  |- anime-detail.html # Detay sayfasi
|  |- watch.html        # Izleme sayfasi
|  |- login.html        # Giris/Kayit
|- data/                # Eski/ayri veri scriptleri
|- scripts/
|  |- generate-runtime-env.js # .env -> public/js/runtime-env.js
|- .env.example
|- .firebaserc
```

---

## Guvenlik ve Ortam Degiskenleri

Firebase config degerleri kod icine sabitlenmek yerine `.env` dosyasindan beslenir.

### 1) Ortam degiskenlerini hazirla

Kok dizinde `.env` olustur:

```bash
FIREBASE_API_KEY=
FIREBASE_AUTH_DOMAIN=
FIREBASE_PROJECT_ID=
FIREBASE_STORAGE_BUCKET=
FIREBASE_MESSAGING_SENDER_ID=
FIREBASE_APP_ID=
```

Istersen `.env.example` dosyasini kopyalayip doldurabilirsin.

### 2) Runtime env dosyasini uret

```bash
node scripts/generate-runtime-env.js
```

Bu komut `public/js/runtime-env.js` dosyasini uretir.  
Not: Bu dosya `.gitignore` icinde oldugu icin repoya gitmez.

### 3) Uygulamayi calistir

Statik dosyalari bir local server ile acman gerekir (dogrudan file:// yerine):

```bash
# Ornek (Node yuksuz ise)
npx serve public
```

Ardindan tarayicida verilen local URL'i ac.

---

## Uygulama Nasil Calisiyor?

Kisa akis:

1. Sayfa yuklenince Firebase, runtime env'den alinan config ile init edilir.
2. `public/data/loadanimes.js` Firestore'dan anime verilerini ceker.
3. Listeleme ve filtreleme client-side olarak render edilir.
4. Detay sayfasi secilen anime ID'si ile ilgili icerigi ve sezon/bolum yapisini kurar.
5. Izleme sayfasi secilen bolumu gosterir ve gecis navigasyonu sunar.
6. Admin panel Firestore uzerinden anime/haber iceriklerini yonetir.

---

## Gelistirme Notlari

- Kod tabaninda vanilla JS agirlikli bir yapi var; modulerlestirme adim adim ilerletilebilir.
- `public/data/loadanimes.js` dosyasinda cok sayida fonksiyon bulunuyor; uzun vadede dosya bolme fayda saglar.
- UI ve veri katmani su anda sikica bagli; servis katmanini ayirmak test edilebilirligi artirir.

---

## Yol Haritasi (Oneri)

- [ ] Daha guclu kimlik dogrulama ve yetki kontrolu
- [ ] ESLint + Prettier ile standart kod formati
- [ ] Basit test altyapisi (smoke/e2e)
- [ ] Performans takibi (Lighthouse + bundle/distribution analizi)
- [ ] CI adimlarinda otomatik quality check

---

## Katki

PR acmadan once:

1. `main` ile branch'ini guncelle
2. `.env` yerine `.env.example` kullandigindan emin ol
3. Runtime env dosyasini repoya dahil etme
4. Degisiklikleri acik, kisa commit mesajlariyla gonder

---

## Lisans

Bu repoya uygun lisans dosyasi eklenmesi onerilir (`LICENSE`).

---

## GitHub'da Profesyonel Gorunum Icin Mini Checklist

- Net bir repo aciklamasi ve konu etiketleri (`anime`, `firebase`, `javascript`, `webapp`)
- Dolu README + ekran goruntuleri + hizli kurulum bolumu
- `LICENSE`, `CONTRIBUTING.md`, `SECURITY.md` gibi temel dokumanlar
- Temiz commit mesajlari (amaca odakli)
- Acik issue/PR sablonlari (`.github/ISSUE_TEMPLATE`, `PULL_REQUEST_TEMPLATE.md`)
- Release notlari ve versiyonlama (etiketleme)
