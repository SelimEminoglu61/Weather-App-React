# Weather App V2 — Mimari yol haritası

Bu belge teknoloji kararı için öneridir. İlk uygulama adımı, backend seçildikten sonra hava durumu uç noktasını tek başına çalıştırmak ve doğrulamaktır.

## Kısa karar önerisi

- **Frontend:** React ve Vite ile devam et. Arayüzü mevcut bileşenler üzerinden geliştir.
- **Backend:** İki uç nokta için mevcut Vercel dağıtımına Node.js tabanlı Vercel Functions ekle. Express router ve middleware deneyimi de bu projenin öğrenme hedefiyse **Express 5 + TypeScript** seçeneğini tercih et.
- **TypeScript:** Yeni sunucu kodu ve API veri tipleri ilk günden TypeScript olsun. React tarafında önce API’ye bağlanan modülleri, ardından ilgili hook ve bileşenleri parça parça dönüştür.
- **Veri:** Hava durumu ve şehir koordinatları OpenWeather’dan gelir. Tema, favoriler ve son aramalar `localStorage`’da kalır. Veritabanı bu projenin kapsamı dışında.
- **Tasarım:** Mevcut CSS dosyalarıyla ilerle. Hava durumuna bağlı arka planlar, tema ve şeffaf kartlar arayüzün tasarım çizgisini oluşturur.

## Bugünkü koddan neyi taşıyoruz?

| Parça | Backend geçişinden sonra |
| --- | --- |
| Hava durumu isteği, OpenWeather anahtarı ve sağlayıcı yanıtını kartın kullandığı biçime dönüştürme | Sunucudaki hava durumu işleyicisi ve OpenWeather modülü üstlenir. [Mevcut kaynak](client/src/hooks/useWeather.js#L18) |
| Şehir adını koordinatlara çeviren OpenWeather çağrısı | Sunucudaki şehir arama işleyicisine geçer. İstemci kendi `/api/cities` adresini çağırır. [Mevcut kaynak](client/src/hooks/useCitySearch.js#L26) |
| Yüklenme, hata ve iptal davranışı | React hook’larında kalır. Hook’lar kullanıcının güncel seçimini ve ekrana yansıyan isteği yönetir. |
| 400 ms debounce, klavye vurgusu ve şehir seçimi | React’te kalır. Sunucu, gelen sorgunun geçerli olup olmadığını denetler. |
| Favoriler, son aramalar ve tema | Mevcut `localStorage` anahtarlarıyla React’te kalır. Eski kayıtları okuyabilmek bir kabul ölçütüdür. [Mevcut kaynak](client/src/components/MainPage/MainPage.jsx#L14) |
| Hava durumuna göre arka plan seçimi | React’te kalır. Hava durumu yanıtı, kartın kullandığı alanlarla birlikte arka planın kullandığı `main` alanını da korur. [Mevcut kaynak](client/src/components/MainPage/MainPage.jsx#L132) |

Express seçilirse React hook’ları yine hook olarak çalışır. `Router`, sunucuda HTTP adresini ilgili işleyiciyle eşleştirir. `app` router’ı ve hata middleware’ini bağlar, OpenWeather modülü ise sağlayıcıya yapılan isteği üstlenir. Netmate benzeri bir yapı istiyorsak burada yeniden kullanacağımız ayrım bu. [Express Router](https://expressjs.com/en/guide/routing/)

## Backend seçenekleri

| Karar | A. Vercel Functions + TypeScript | B. Express 5 + TypeScript |
| --- | --- | --- |
| İstekleri karşılayan yer | Vercel proje kökündeki `api/` giriş noktası. İlk olarak hava durumu işleyicisi eklenir. İkinci uç nokta eklendiğinde ilgili yollar ortak girişe bağlanabilir. | Ayrı `server/` paketi. `app.ts` Express uygulamasını kurar. `routes/` işleyicileri `/api` altında bağlar. `openweather.ts` sağlayıcı çağrılarını toplar. |
| Yerelde çalışma | Vercel projesiyle bağlantılı geliştirme ortamında `vercel dev` ile arayüz ve API birlikte doğrulanır. | Vite ve Express ayrı yerel süreçler olarak çalışır. Vite `/api` isteklerini Express’e yönlendirir. |
| Dağıtım | React ve API aynı Vercel projesinde doğrulanır. `Root Directory` ayarı `client` ise işleyici `client/api/` altında yer alır. | Express uygulaması Vercel’de ayrı bir backend projesi olarak yayımlanabilir. Üretimde frontend’in `/api` istekleri için backend’e yönlendirme ayrıca yapılandırılır ve önizlemede denenir. |
| Hangi durumda seçilir? | İki uç noktayı mevcut canlı demoya az yapılandırmayla eklemek öncelikse. | Router, middleware ve bağımsız sunucu yapısını öğrenmek ve göstermek de öncelikse. |

**Önerim A.** İki seçenek de aynı API adreslerini ve yanıtlarını sağlayabilir. Express’i seçmemiz durumunda ek iş, ayrı sunucu projesinin yerel çalıştırılması ve yayımlanmasıdır. Vercel, Express uygulamasını tek bir Function olarak çalıştırmayı destekler. [Vercel Node.js Functions](https://vercel.com/docs/functions/runtimes/node-js) · [Vercel’de Express](https://vercel.com/docs/frameworks/backend/express) · [Vercel Root Directory](https://vercel.com/docs/builds/configure-a-build)

## İlk API sözleşmesi

| Uç nokta | İstek | Başarı yanıtı | İlk doğrulamalar |
| --- | --- | --- | --- |
| `GET /api/weather` | `lat` ve `lon` | Kartın bugün kullandığı hava durumu nesnesi. Sıcaklık alanları, şehir, ülke, ikon, `main` ve koordinatlar korunur. | Parametreler boş olamaz, sonlu sayı ve geçerli koordinat aralığında olmalı. `0` geçerli bir koordinattır. |
| `GET /api/cities` | `q` | Seçim için gereken şehir adı, ülke ve koordinatların listesi. Eşleşme yoksa `200` ve boş dizi. | Sorguyu kırp ve asgari üç karakter kuralını uygula. Özel karakterleri tek bir sorgu parametresi olarak ilet. |

- Geçersiz giriş için `400`, sağlayıcıya erişilemediğinde anlaşılır bir servis hatası döndür. Sunucu yapılandırma hatasını da ayrı ele al. İstemciye uygulamanın tanımladığı JSON hata kodunu ve mesajını gönder.
- Backend, `OPENWEATHER_API_KEY` değişkenini sunucu ortamından okur. İki endpoint de önizlemede doğrulandıktan sonra istemcideki `VITE_WEATHER_API_KEY` kullanımlarını kaldır. Yeni anahtarla canlı geçişi doğrula ve tarayıcıya daha önce dağıtılmış anahtarı devreden çıkar. [Vite 4 ortam değişkenleri](https://v4.vite.dev/guide/env-and-mode.html) · [Vercel ortam değişkenleri](https://vercel.com/docs/environment-variables)
- TypeScript, uygulamanın kendi veri tiplerini denetler. HTTP sorguları ve OpenWeather JSON’u çalışma anında da doğrulanır.

## TypeScript’e geçiş sırası

1. Yeni backend işleyicilerini ve React’e dönen veri tiplerini `.ts` olarak yaz. İlk bağımlılıklar TypeScript ve Node tipleri. B seçilirse Express ve Express tipleri de eklenir.
2. Frontend’de JavaScript ve TypeScript dosyalarını birlikte çalıştırmak için `allowJs` kullan. Önce veri tiplerini ve API çağrılarını, sonra `useWeather` ve `useCitySearch` hook’larını taşı.
3. Kartları ve `MainPage`’i ihtiyaç oldukça `.tsx` yap. Her dosyada davranışı doğruladıktan sonra sonraki dosyaya geç. Sunucu ile tarayıcının tip kontrolü ayrı komutlar veya ayrı yapılandırmalar üzerinden çalışabilir.
4. Vite derlemenin, `tsc --noEmit` ise tip kontrolünün sonucunu verir. İkisini ayrı komutlarla doğrula. [TypeScript allowJs](https://www.typescriptlang.org/tsconfig/allowJs.html) · [Vite 4 TypeScript desteği](https://v4.vite.dev/guide/features.html#typescript)

## Uygulama ve doğrulama sırası

| Aşama | İş | Tamamlanma ölçütü |
| --- | --- | --- |
| 1 | **Backend seçimi ve mevcut durumun kaydı.** A veya B seçilir. Vercel kök dizini ve yerel çalışma komutu netleşir. | Mevcut derleme sonucu ve lint başlangıç sayıları [çalışma günlüğünde](WORK_LOG.md) kayıtlıdır. Seçilen yapı için dosya konumu bellidir. |
| 2 | **İlk hava durumu uç noktası.** `/api/weather`, girdi doğrulaması, OpenWeather isteği ve yanıt dönüştürme. | Geçerli koordinat ile JSON döner. Eksik veya hatalı koordinat `400` döner. Sağlayıcı hatası kontrollü karşılanır. |
| 3 | **React bağlantısı ve şehir araması.** Önce `useWeather`, sonra `/api/cities` ve `useCitySearch`. | Varsayılan kartlar, seçili şehir, favoriden açma, boş arama sonucu, klavye seçimi ve hızlı sorgu değişimi çalışır. |
| 4 | **Önizleme ve canlı geçiş.** Ortam değişkenleri, gerçek OpenWeather isteği ve tarayıcı ağı kontrol edilir. | İki uç nokta çalışır. Tarayıcının istek adreslerinde ve derlenmiş istemci dosyalarında anahtar yoktur. |
| 5 | **Kademeli TypeScript ve bileşen düzeni.** Veri tipleri ve hook’lardan başla. `MainPage` içinde arama ve kalıcı veri sorumlulukları için ayrıştırma ihtiyacını incele. | Build, tip kontrolü ve kritik davranış testleri geçer. Bozuk yerel kayıtlar için güvenli okuma ayrı bir düzeltme olarak doğrulanır. |
| 6 | **CSS, erişilebilirlik ve performans.** Mevcut CSS’te renk ve kart değişkenlerini toparla. Mobil yerleşimi, açık/koyu temayı, kontrastı ve klavye odağını gözden geçir. Başlangıç arka planını sıkıştırma veya format dönüşümü için ölç. | Aynı sayfa ve ölçüm koşullarında önce/sonra Lighthouse sonuçları karşılaştırılır. Mobil ve masaüstünde tema ile hava durumuna bağlı arka planlar denenir. |
| 7 | **Yayın ve dokümantasyon.** İngilizce README’ye mimariyi, yerel kurulumu ve doğrulama komutlarını yaz. | Canlı demo, README ve paylaşmaya hazır LinkedIn metni aynı sürümü anlatır. |

İlk otomatik testler, backend işleyicisini ve React’in temel arama akışını kapsar. Uç nokta testlerinde geçersiz girdi, sağlayıcı hatası ve başarılı yanıt öncelikli. CSS’e geçerken ilk adaylar kart kontrastı, dar ekran yerleşimi ve arka plan görsel boyutu. [Güncel arka plan stilleri](client/src/components/MainPage/styleMainPage.css)
