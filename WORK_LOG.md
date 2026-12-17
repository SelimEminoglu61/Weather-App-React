# Weather App V2 — Çalışma günlüğü

## 8 Aralık 2026 — Proje talimatları ve başlangıç incelemesi

Ana dalın `3cf9834` revizyonu incelendi. Proje amacı, çalışma kuralları ve geliştirme hedefleri [AGENTS.md](AGENTS.md) dosyasına kaydedildi.

### Doğrulanan bulgular

| Öncelik | Bulgu | Kaynak |
| --- | --- | --- |
| Yüksek | OpenWeather anahtarı `VITE_WEATHER_API_KEY` olarak istemci koduna giriyor ve tarayıcıdaki API isteklerinde kullanılıyor. README’deki `VITE_API_KEY` adı kaynak kodla uyuşmuyor. | [useWeather.js:18](client/src/hooks/useWeather.js#L18), [useCitySearch.js:27](client/src/hooks/useCitySearch.js#L27), [README.md:94](README.md#L94) |
| Yüksek | Git geçmişindeki `6cbac40` revizyonunun kök `.env` dosyasında `REACT_APP_API_KEY` için bir değer bulunuyor. Değerin geçerliliği doğrulanmadı. | `6cbac40`, `.env` |
| Yüksek | Favori ekleme, favori silme ve son arama filtreleri tek bir koordinatı eşleşen farklı kayıtları da çıkarıyor. Her filtre için sentetik dört kayıttan seçili kayıt çıkarıldığında mevcut koşul kalan üç kaydın birini, `||` koşulu üçünü de korudu. | [MainPage.jsx:93](client/src/components/MainPage/MainPage.jsx#L93), [MainPage.jsx:103](client/src/components/MainPage/MainPage.jsx#L103), [MainPage.jsx:112](client/src/components/MainPage/MainPage.jsx#L112) |
| Yüksek | Hava durumu istekleri iptal edilmediği için eski bir yanıt yeni seçimi ezebilir. Seçili şehirde kart yalnızca veri varken görünüyor. Varsayılan kartlar veri yoksa hata durumunda da yükleniyor yazısı gösteriyor. | [useWeather.js:8](client/src/hooks/useWeather.js#L8), [MainPage.jsx:310](client/src/components/MainPage/MainPage.jsx#L310), [MainPage.jsx:338](client/src/components/MainPage/MainPage.jsx#L338) |
| Orta | Şehir aramasında 400 ms ve 300 ms gecikme birikiyor. Başarısız HTTP yanıtının gövdesi öneri listesine atanabiliyor. Enter ile seçim son aramalara yazılmıyor ve güncelliğini yitiren seçim indeksi sınır dışına çıkabiliyor. | [MainPage.jsx:28](client/src/components/MainPage/MainPage.jsx#L28), [useCitySearch.js:26](client/src/hooks/useCitySearch.js#L26), [useCitySearch.js:39](client/src/hooks/useCitySearch.js#L39), [MainPage.jsx:198](client/src/components/MainPage/MainPage.jsx#L198) |
| Orta | `MainPage` 363 satır. Tema ve `localStorage`, favoriler ve son aramalar, arama etkileşimi, beş varsayılan şehir için veri yükleme ve sayfa düzeni aynı bileşende. Arama metni `city` ve `inputValue` ile iki ayrı state’te tutuluyor. | [MainPage.jsx:14](client/src/components/MainPage/MainPage.jsx#L14), [MainPage.jsx:175](client/src/components/MainPage/MainPage.jsx#L175) |
| Orta | Başlangıç arka planı `bg.jpeg` diskte 4.527.293 bayt. Git ayrıca `client/.vite` altında 16 önbellek dosyası izliyor. | [styleMainPage.css:2](client/src/components/MainPage/styleMainPage.css#L2), `client/public/images/bg.jpeg`, `client/.vite` |

### Doğrulama durumu

- Kaynak kodu ve Git geçmişi incelendi. Filtre koşulları Node.js ile kaynak dosyadan alınarak çalıştırıldı.
- `npm ci`, `registry.npmjs.org` çözümlenemediği için `ENOTFOUND` hatasıyla tamamlanamadı. Build, lint ve Lighthouse başlangıç ölçümleri alınamadı.

### Önerilen ilk geliştirme adımı

Favoriler ve son aramalarda şehir kimliğini iki koordinatın birlikte eşleşmesine dayandır. Aynı enlem veya boylamı paylaşan farklı şehirleri kapsayan bir regresyon testiyle davranışı sabitle. API çalışmasında canlı anahtarın durumunu doğrula ve tarayıcının yalnızca uygulamanın kendi uç noktalarına istek attığı bir sunucu tarafı çözümünü değerlendir.

## 9 Aralık 2026 — Şehir seçimi ve istek yönetimi düzeltmeleri

### Tamamlananlar

- Favori ekleme, favori silme ve son arama filtrelerinde bir koordinatı ortak olan şehirler korundu. İki koordinatı da eşleşen kayıt listeden çıkarılıyor. [MainPage.jsx](client/src/components/MainPage/MainPage.jsx)
- Öneriden şehir seçme akışı fare ve klavye için ortak fonksiyona taşındı. Son Aramalar paneli görünür hale getirildi ve iki listedeki şehir düğmeleri `click` olayıyla çalışacak şekilde güncellendi. Arama metni değiştiğinde klavye vurgusu sıfırlanıyor. [MainPage.jsx](client/src/components/MainPage/MainPage.jsx)
- Seçilen şehir kartında yüklenme ve hata durumları gösteriliyor. Varsayılan şehir istekleri başarısız olunca hata mesajı görünüyor. Kartın ikon ve favori işlemleri veri hazır olduğunda çalışıyor. [MainPage.jsx](client/src/components/MainPage/MainPage.jsx), [WeatherCard.jsx](client/src/components/WeatherCard/WeatherCard.jsx)
- `useWeather`, koordinatlar değiştiğinde önceki isteği iptal ediyor. İptal edilen istek, yeni seçimin veri, hata veya yüklenme durumunu değiştiremiyor. [useWeather.js](client/src/hooks/useWeather.js)
- Şehir aramasında 400 ms ve 300 ms art arda bekleme yerine hook içinde tek bir 400 ms bekleme kullanılıyor. Zamanlayıcı ve istek aynı effect içinde temizleniyor. Başarısız HTTP yanıtları ve dizi dışındaki yanıt gövdeleri hata durumuna yönlendiriliyor. `q` değeri URL’ye eklenmeden önce kodlanıyor. [useCitySearch.js](client/src/hooks/useCitySearch.js)
- Kullanılmayan `REACT_APP_API_KEY` tanımı Vite yapılandırmasından kaldırıldı. [vite.config.js](client/vite.config.js)

### Doğrulama

- Node.js ile çalıştırılan sentetik kontroller üç şehir filtresini, eski hava durumu isteğinin başarı ve hata senaryolarını, arama zamanlayıcısını, sorgu değişince iptali ve aramadaki `401` yanıtını kapsadı. URL doğrulamasında `Brighton & Hove` ve `İzmir + Çeşme #1` değerleri `q` parametresinde eksiksiz okundu.
- Vite üretim derlemesi örnek bir anahtarla başarıyla çalıştı. Bu sonuç derlemeyi doğruluyor. Canlı OpenWeather bağlantısı bu kontrolde sınanmadı.
- ESLint başlangıçta 30 hata ve 4 uyarı veriyordu. Eski Vite tanımı kaldırıldıktan sonra 29 hata ve 4 uyarı kaldı. `vite.config.js` için bildirim sayısı sıfır. Kalan bildirimler `WeatherCard` ve `FavoritesCities` bileşenlerindeki prop doğrulama ve Fast Refresh kurallarından geliyor.

### Sıradaki aşama

Önerilen ilk sunucu uç noktası `/api/weather`. React, seçilen koordinatları uygulamanın kendi uç noktasına gönderir. Vercel Function, sunucudaki `OPENWEATHER_API_KEY` ile OpenWeather’a istekte bulunur. Hava durumu uç noktası doğrulandıktan sonra şehir önerileri için `/api/cities` ile aynı akış değerlendirilir. Canlı geçişte tarayıcı paketinin anahtar içermediği doğrulanmalı ve daha önce yayımlanan anahtarın yenilenmesi ele alınmalı.

### Mimari karar hazırlığı

Vercel Functions ve Express 5 seçenekleri, mevcut React kodundan taşınacak sorumluluklar, kademeli TypeScript geçişi ve CSS çalışmasının sırası [V2 mimari yol haritasında](V2_ROADMAP.md) belgelendi. Backend tercihi uygulama öncesinde birlikte netleştirilecek.

## 10 Aralık 2026 — Hava durumu API yanıtının doğrulanması

- Vercel Functions ve TypeScript ile hazırlanan `GET /api/weather`, OpenWeather yanıtını çalışma anında doğrulayıp kartın kullandığı alanlara dönüştürüyor. [weather.ts](client/api/weather.ts)
- `tsc --noEmit` geçti. Sahte OpenWeather yanıtlarıyla geçerli veri ve bozuk yanıt senaryoları doğrulandı. Yerel HTTP sunucusu yanıt vermediği için gerçek OpenWeather çağrısının ve React bağlantısının doğrulaması bekliyor.
- `useWeather`, hava durumu isteklerini `/api/weather` üzerinden göndermeye başladı. Vercel CLI’ın Windows sembolik bağlantı hatasından sonra Selim, yerel uygulamanın çalıştığını bildirdi. Asistanın yerel HTTP denemesi zaman aşımına uğradı.
- `GET /api/cities` eklendi ve `tsc --noEmit` geçti. Önerilen React bağlantısı mevcut rota ve sahte sağlayıcıyla sınandı. Özel karakterli sorgu, boş sonuç, sağlayıcı hatası ve üç karakterin altındaki sorgu kontrolleri geçti.
- `useCitySearch`, şehir önerilerini `/api/cities` üzerinden almaya başladı. TypeScript kontrolü ve Vite üretim derlemesi geçti. Örnek anahtarla oluşturulan tarayıcı paketinde iki yerel API yolu bulundu. Örnek anahtar ve doğrudan OpenWeather veri adresleri pakette bulunmadı. Yerel Vercel istekleri bu denemede zaman aşımına uğradı.

## 10 Aralık 2026 — Responsive hava durumu ekranı

- Arama üst çubuğa alındı. Tam ekran yüksekliğini dolduran düzen, hava koşuluna göre fotoğraf gösteren geniş bir ana kart, favoriler ve popüler şehir kartlarından oluşuyor. Açılışta ana kart mevcut İstanbul verisini, aramadan sonra seçilen şehri gösteriyor. [MainPage.jsx](client/src/components/MainPage/MainPage.jsx)
- Kartlarda sıcaklık ve hava durumu öne alındı. Hissedilen sıcaklık, en düşük ve en yüksek sıcaklık, nem ve rüzgâr ayrı alanlarda gösteriliyor. Açık ve koyu tema için ortak stil değişkenleri, dar ekran yerleşimi ve klavye odağı stilleri eklendi. [styleWeatherCard.css](client/src/components/WeatherCard/styleWeatherCard.css)
- Vite derlemesi ve TypeScript kontrolü başarılı oldu. Üretim CSS dosyası önceki 81,91 kB ölçümünden yaklaşık 11,90 kB'a düştü. Kullanılmayan animasyon stilinin kaldırılması bu sonuca katkı sağladı. Görsel değerlendirmeyi Selim kendi tarayıcısında yapacak.

## 15 Aralık 2026 — Tahmin şeridi için arayüz hazırlığı

- Açık ve koyu temayla uyumlu, dar ekranda yatay kaydırılabilen tahmin şeridi stilleri eklendi. İlk veri kaynağı olarak OpenWeather'ın üç saatlik tahmin uç noktası önerildi. [Sayfa stilleri](client/src/components/MainPage/styleMainPage.css#L315) · [OpenWeather tahmin dokümanı](https://openweathermap.org/api/forecast5)
- Vite üretim derlemesi ve TypeScript kontrolü geçti. Tahmin şeridinin CSS seçicileri derlenmiş pakette doğrulandı. Görsel kontrol, React bileşeni ve veri akışı bağlandığında yapılacak.
- Hava durumu kartlarındaki `502` için doğrudan OpenWeather isteği denendi ve `401` alındı. Selim, etkin olmayan anahtarı kullandığını tespit etti ve yerel anahtarı düzeltti.
- İlk `GET /api/forecast` rotası eklendi. `tsc --noEmit` ve sahte OpenWeather yanıtlarıyla sekiz senaryo geçti. Yerel HTTP denemesi zaman aşımına uğradığı için gerçek tahmin yanıtı henüz doğrulanmadı. [forecast.ts](client/api/forecast.ts)
- Selim, İstanbul koordinatlarıyla yerel tahmin uç noktasından gerçek OpenWeather yanıtının geldiğini doğruladı.

## 17 Aralık 2026 - Tahmin API yanıtının normalleştirilmesi

- Selim, `GET /api/forecast` yanıtını `{ timezoneOffset, items }` biçimine dönüştürdü. Her tahmin kaydı `timestamp`, `temp`, `icon` ve `description` alanlarını içeriyor. [forecast.ts](client/api/forecast.ts)
- `tsc --noEmit` geçti. Sahte OpenWeather yanıtlarıyla dokuz senaryo doğrulandı. İki geçerli yanıt beklenen JSON ile `200`, yedi bozuk veri senaryosu `502` döndürdü. Normalleştirilmiş yanıt henüz canlı OpenWeather isteğiyle denenmedi.

## 17 Aralık 2026 - Tahmin verisinin React'e bağlanması

- Selim, `useForecast` hook'unu `MainPage` bileşenine bağladı. Açılışta İstanbul'un koordinatları kullanılıyor. Seçim değiştiğinde önceki istek iptal ediliyor. [useforecast.js](client/src/hooks/useforecast.js) · [MainPage.jsx](client/src/components/MainPage/MainPage.jsx)
- Vite üretim derlemesi dosya çıktısı oluşturmadan geçti. Dört sahte istek senaryosu başarı, HTTP `502` ve şehir değişiminden sonra gelen eski başarı ve hata yanıtlarını kapsadı. ESLint, JSX'te henüz kullanılmayan üç tahmin değişkenini bildirdi. Tahmin şeridinin ekranda gösterimi bekliyor.

## 17 Aralık 2026 - Tahmin şeridinin yerelde doğrulanması

- Tahmin şeridi ana gösterge alanına eklendi. Kartlar üç saatlik aralıkları şehrin yerel saati, hava durumu ikonu ve sıcaklıkla gösteriyor. Yüklenme, hata ve boş veri durumları için ayrı mesajlar var. [MainPage.jsx](client/src/components/MainPage/MainPage.jsx#L341)
- Vercel'in geliştirme komutu `npm run dev` olarak tanımlandı ve Vite, Vercel'in verdiği portu kullanıyor. Vite, testte verilen porttan HTTP `200` döndürdü. Üretim derlemesi, TypeScript kontrolü ve değişen React dosyalarına yönelik ESLint kontrolü geçti. Selim, `npx vercel dev --local --listen 3000` ile uygulamanın açıldığını ve tahminlerin ekranda beklendiği gibi göründüğünü doğruladı.

- Selim, GitHub Desktop üzerinden gönderilen değişikliklerin bağlı Vercel dağıtımına yansıdığını ve tahmin panelinin Vercel'de de beklendiği gibi çalıştığını doğruladı. Yerel `main` dalında tahmin güncellemesi `9972ad9` commit'inde bulunuyor.

## 17 Aralık 2026 - İlk otomatik tahmin API testi

- Selim, Node.js test çalıştırıcısıyla ilk kalıcı testi yazdı. Boylam eksik olduğunda `GET /api/forecast` çağrısının HTTP `400` döndürdüğünü ve OpenWeather'a istek göndermediğini doğruluyor. `node --test tests/forecast.test.js` sonucu bir başarılı test ve sıfır hata. [forecast.test.js](client/tests/forecast.test.js)
- Başarılı yanıt testi eklendi. Örnek OpenWeather yanıtından `200` ile beklenen `timezoneOffset` ve `items` nesnesinin döndüğü doğrulandı. İki test ve test dosyasının ESLint kontrolü geçti.
- Üçüncü test, OpenWeather `200` döndürdüğünde bile boş `weather` dizisi için uç noktanın `502` döndürdüğünü doğruluyor. `node --test` üç testi otomatik buldu ve tamamı geçti. Test dosyası ESLint kontrolünden geçti.

## 17 Aralık 2026 - Tahmin panelinin bileşene ayrılması

- Selim, tahmin panelinin JSX'ini ve saat biçimlendiricisini `ForecastPanel.tsx` bileşenine taşıdı. `MainPage` şehir koordinatlarını ve `useForecast` çağrısını yönetiyor. TypeScript yapılandırması TSX dosyalarını kontrole dahil ediyor. [ForecastPanel.tsx](client/src/components/ForecastPanel/ForecastPanel.tsx)
- `npm test` ile üç test, `tsc --noEmit` ve Vite üretim derlemesi geçti. Üretim derlemesi dosya çıktısı oluşturmadan doğrulandı. Bu yapıdaki görsel kontrol sonraki adımda yapılacak.

## 17 Aralık 2026 - Tahmin şeridinin mobil yerleşimi ve klavye odağı

- Dar ekranda tahmin kartlarının genişliği şerit alanına göre ayarlandı. Yatay kaydırma şerit içinde kalacak şekilde ana grid genişliği sınırlandı. Açık ve koyu temanın renkleri kaydırma çubuğuna uygulandı, klavye odağı çizgisi kalınlaştırıldı ve popüler şehirler başlığından önce boşluk eklendi. [styleMainPage.css](client/src/components/MainPage/styleMainPage.css#L346)
- Vite üretim derlemesi, derlenmiş CSS üzerinde altı kural kontrolü ve üç API testi geçti. Mobil görünüm ve klavye ile gerçek tarayıcı kontrolünü Selim yapacak.

## 17 Aralık 2026 - İlk mobil Lighthouse ölçümü

- Selim’in paylaştığı Chrome DevTools Lighthouse 13.6.0 raporu, `http://localhost:3000/` adresindeki Vite geliştirme sürümünde mobil profil ve simüle edilmiş ağ ve işlemci yavaşlatmasıyla saat 13.54’te alındı. Performans 74, Erişilebilirlik 100, En İyi Uygulamalar 100, SEO 91. FCP 0,67 sn, LCP 17,43 sn (tarayıcı izinde 2,34 sn), Speed Index 2,79 sn, TBT 2 ms, CLS 0,054.
- LCP öğesi ana hava durumu kartıydı. Ağ kaydında İstanbul isteği sayfa açıldıktan 2,20 sn sonra tamamlandı. CSS’te hava durumuna bağlı seçilen `clear.jpg` isteği hemen ardından başladı. Görsel 1,56 MiB ile 2,88 MiB toplam aktarımın yaklaşık %54’ünü oluşturdu. SEO’da puan kaybettiren tek kontrol eksik `meta description` etiketi. [Ana kart](client/src/components/MainPage/MainPage.jsx#L301) · [Arka plan görseli](client/src/components/MainPage/styleMainPage.css#L300) · [HTML](client/index.html#L6)
- JSON’daki skorlar, tarayıcı ağı ve güncel kaynak kod karşılaştırıldı. Canlı Vercel sürümünün karşılaştırma ölçümü alınacak. Performans iyileştirmesi için önce üretim ölçümüyle LCP ve ana görselin aktarım boyutu doğrulanacak.

## 17 Aralık 2026 - Ana hava durumu kartının görselleri ve meta açıklama

- Dört hava durumu fotoğrafı 768 ve 1440 piksel genişliğinde WebP olarak üretildi. Tarayıcı ekran ve piksel yoğunluğuna göre tek bir sürüm seçiyor. Yalnızca ana kartın hava durumuna karşılık gelen fotoğraf yüksek öncelikle isteniyor. Fotoğraf bulunmadığında kartın renk geçişi görünür kalıyor. Sayfaya İngilizce `meta description` eklendi. [Ana kart](client/src/components/MainPage/MainPage.jsx#L296) · [Kart stilleri](client/src/components/MainPage/styleMainPage.css#L283) · [HTML](client/index.html#L8)
- Önceki ve güncel Vite üretim derlemeleri ayrı ayrı üçer kez Headless Chrome 159.0.8154.60 ile ölçüldü. Mobil görünüm 412 × 823, piksel oranı 1,75, önbellek kapalı, ağ gecikmesi 150 ms, indirme hızı yaklaşık 1,6 Mbit/sn, işlemci yavaşlatması 4×. İki derlemede de aynı 200 ms gecikmeli yerel API test yanıtları ve yerel ikon kullanıldı. Açık hava fotoğrafı 1.632.378 bayttan 17.178 bayta, ortanca LCP 9,06 sn’den 1,33 sn’ye düştü. Lighthouse paketine erişim sağlanamadı. Yeni Lighthouse skoru için canlı Vercel ölçümü bekliyor.
- Mobil ve masaüstü genişliklerinde doğru WebP boyutunun seçildiği, bir açılışta yalnızca bir ana fotoğrafın istendiği ve şehir değişince bulutlu, yağmurlu, karlı ve fotoğrafsız sisli koşulların doğru işlendiği Chrome’da görüldü. Üretim derlemesi, TypeScript kontrolü, `MainPage` için ESLint ve üç mevcut tahmin API testi geçti.

## 17 Aralık 2026 - WebP sonrasında mobil Lighthouse ölçümü

- Selim’in saat 16.45’te paylaştığı Lighthouse 13.6.0 raporu `localhost:3000` adresindeki Vite geliştirme sürümünü, önceki raporla aynı mobil ve simüle edilmiş yavaşlatma ayarlarında ölçtü. Önceki ve yeni sonuçlar sırasıyla Performans 74 → 75, Erişilebilirlik 100 → 100, En İyi Uygulamalar 100 → 96 ve SEO 91 → 100. En İyi Uygulamalar farkına OpenWeather ikonlarıyla ilişkili bir çerez bildirimi neden oldu.
- Simüle LCP 17,43 sn’den 9,11 sn’ye, tarayıcı izindeki LCP 2,34 sn’den 2,10 sn’ye, toplam aktarım 2,88 MiB’den 1,34 MiB’ye indi. LCP puanı 100 üzerinden 1 ve performans skorundaki ağırlığı %25. Yeni LCP öğesi yüksek öncelikli `clear-768.webp`. Dosya 16,8 KiB. Tarayıcı, İstanbul hava durumu isteği sayfa açıldıktan yaklaşık 2,07 sn sonra tamamlandığında görseli istedi. Görsel yaklaşık 12 ms’de indi. [Ana kart](client/src/components/MainPage/MainPage.jsx#L296) · [Hava durumu isteği](client/src/hooks/useWeather.js#L23)
- Güncel Vite üretim derlemesinde önceki kontrollü Chrome ölçümünün mobil, ağ, işlemci ve önbellek ayarları tekrar kullanıldı. Test API gecikmesi başına üçer ölçüm alındı. 1,85 sn gecikmede ortanca LCP 2,99 sn, 0,20 sn gecikmede 1,32 sn oldu. DevTools Lighthouse otomasyon denemesi `NO_FCP` hatası verdi. Canlı Vercel sürümünün güncel Lighthouse skoru bekliyor.

## 17 Aralık 2026 - Ana görselin ilk HTML’den keşfedilmesi

- Dört hava koşulu fotoğrafını tek ön yüklemede birleştiren deneme, resmi erken istemesine rağmen kontrollü mobil LCP’yi iyileştirmedi. Selim ilk açılışta nötr fotoğrafı seçti. Mevcut gökyüzü fotoğrafının 768 ve 1440 piksel WebP sürümleri HTML’de ön yükleniyor. Varsayılan İstanbul kartı bu fotoğrafı hemen gösteriyor. Şehir seçilince kart seçilen şehrin hava koşuluna göre fotoğraf gösteriyor. [HTML](client/index.html#L7) · [Ana kart](client/src/components/MainPage/MainPage.jsx#L141)
- Önceki ve güncel üretim derlemeleri, aynı 412 × 823 mobil Chrome profili, 1,75 piksel oranı, kapalı önbellek, 150 ms ağ gecikmesi, yaklaşık 1,6 Mbit/sn indirme ve 4× işlemci yavaşlatmasıyla karşılaştırıldı. API gecikmesi başına üçer ölçümde ortanca LCP, 0,20 sn test gecikmesinde 1,32 sn’den 0,94 sn’ye ve 1,85 sn test gecikmesinde 2,98 sn’den 0,93 sn’ye indi. İkinci senaryoda görsel isteği 2,71 sn yerine yaklaşık 0,19 sn’de başladı. Chrome ağ kaydı isteği ilk HTML’den gelen yüksek öncelikli `link` ön yüklemesi olarak doğruladı. Yeni Lighthouse raporu alınmadı.
- Chrome’da mobil ve masaüstü için tek görsel isteği görüldü. Şehir aramasıyla açık, bulutlu, yağmurlu, karlı ve fotoğrafsız sisli durumlar doğrulandı. Vite üretim derlemesi, TypeScript, `MainPage` lint kontrolü ve üç mevcut API testi geçti.

## 17 Aralık 2026 - İlk açılıştaki ağ istekleri

- Son paylaşılan Lighthouse raporunda en uzun zincir, geliştirme modül zincirinden sonra Paris hava durumu isteğinde 2,12 sn’de sona eriyordu. Varsayılan İstanbul isteği ilk HTML’den ön yükleniyor. Dört ek popüler şehrin istekleri kart ızgarası görünür olduğunda bir kez ve düşük öncelikle başlıyor. Tahmin isteği de düşük öncelikli. React Strict Mode’un iptal ettiği ilk efekt artık ağa çıkmıyor. [HTML](client/index.html#L15) · [MainPage.jsx](client/src/components/MainPage/MainPage.jsx#L72) · [useWeather.js](client/src/hooks/useWeather.js#L50) · [useforecast.js](client/src/hooks/useforecast.js#L27)
- 412 × 823 mobil profilde, öncekiyle aynı Chrome ağ ve işlemci ayarlarında, önbellek kapalı ve API yanıtı 1,85 sn gecikmeli iken üretim derlemeleri üçer kez karşılaştırıldı. İlk görünümdeki API isteği sayısı 6’dan 2’ye indi. İstanbul isteğinin ortanca başlangıcı 0,94 sn’den 0,19 sn’ye, yanıtın bitişi 2,82 sn’den 2,05 sn’ye geldi. Ortanca LCP 0,95 sn ve 0,94 sn ile benzer kaldı.
- Chrome ağ kaydında İstanbul yanıtının yeniden kullanılabildiği ve popüler şehirler tekrar görünür olduğunda ek istek gönderilmediği doğrulandı. Masaüstünde ilk ekrana sığan popüler şehir kartları sayfa açılırken yüklendi. Vite geliştirme sürümünde açılışta API’ye bir İstanbul ve bir tahmin isteği ulaştı. Vite üretim derlemesi, TypeScript, değişen JS dosyalarının ESLint kontrolü ve üç API testi geçti. Yeni Lighthouse raporu alınmadı.

## 17 Aralık 2026 - Kart stillerinin önce yüklenmesi ve spinner paketi

- Selim’in yeni Lighthouse ekran görüntüsünde Vite geliştirme sürümünün kritik yolu 151 ms ve en uzun dallar hava durumu ile favori kartlarının stillerinde bitiyor. Dört stil dosyası mevcut sıralarıyla tek CSS girişinden birleştirildi ve bu giriş ilk HTML’den bağlandı. `react-spinners` paketi, mevcut yüklenme metinleriyle kullanılan küçük bir CSS göstergesiyle değiştirildi. Hareket azaltma tercihi açıksa animasyon duruyor. [HTML](client/index.html#L25) · [Stil girişi](client/src/assets/css/style.css)
- Yerel Vite ve test API’siyle Chrome ağ kaydı, JavaScript’ten keşfedilen dört stil isteğinin ilk HTML’den başlayan tek stil isteğine indiğini ve 67,5 KiB’lik geliştirme spinner modülünün istenmediğini doğruladı. Üretimde sıkıştırılmış JavaScript 51.665 bayttan 50.617 bayta indi. Aynı mobil profil ve 1,85 sn test API gecikmesiyle alınan üçer ölçümde ortanca LCP 944 ms ve 936 ms ile benzer kaldı.
- Yapı, hava durumu ve arama yüklenme göstergeleri, hareket azaltma davranışı ve kart stilleri Chrome’da kontrol edildi. Vite üretim derlemesi, TypeScript ve üç API testi geçti. Ana sayfa ile uygulama girişinde ESLint geçti. Hava durumu ve favori kartlarında değişiklik öncesindeki mevcut lint bulguları aynı kaldı. Yeni Lighthouse raporu alınmadı.

## 17 Aralık 2026 - Ana kartın React öncesi gösterimi

- Selim’in 17.17’de paylaştığı Lighthouse 13.6.0 raporu mobil ve simüle ağ profilinde `localhost:3000` adresindeki Vite geliştirme sürümünü ölçtü. Performans 76, simüle LCP 8,16 sn ve tarayıcı izindeki LCP 0,21 sn. Ana görselin ilk HTML’den keşfedilmesi kontrolü geçti. Simülasyonda ölçülen sayfa ağacında yaklaşık 905 KiB’lik geliştirme React DOM modülü bulunuyor.
- İlk HTML, başlık ve ana kartın yüklenme görünümünü içeriyor. Duyarlı ana fotoğraf HTML’de yüksek öncelikli bir `img` olarak başlıyor. React açıldığında aynı görsel kullanılıyor. Başlangıç kartı farklı ekran genişliklerinde normal kartla aynı alanı kaplıyor. Masaüstünde kaydırma çubuğu için yer ayrılıyor. Açılış WebP dosyaları mobilde 23.798 → 18.498, masaüstünde 129.702 → 83.856 bayta düştü. [İlk HTML](client/index.html) · [Kart stilleri](client/src/components/MainPage/styleMainPage.css#L283)
- Önceki ve güncel üretim derlemeleri aynı 412 × 823 mobil Chrome profili, 1,75 piksel oranı, kapalı önbellek, 150 ms ağ gecikmesi, yaklaşık 1,6 Mbit/sn indirme, işlemci yavaşlatması 4× ve 1,85 sn test API gecikmesiyle üçer kez ölçüldü. Ortanca FCP 0,93 sn’den 0,48 sn’ye, LCP 0,93 sn’den 0,58 sn’ye indi. JavaScript yanıtına ayrıca 1,75 sn gecikme eklendiğinde ortanca LCP 2,40 sn’den 0,48 sn’ye düştü. Mobil ölçümlerde ilk görsel istek sayısı bir ve kaydedilen yerleşim kayması sıfırdı. Başlangıç ve etkileşimli kart ölçüleri 320–1440 piksel arasındaki 14 ekran genişliğinde eşleşti.
- Şehir aramasından sonra açık, bulutlu, yağmurlu ve karlı fotoğrafların seçimi ve fotoğrafsız sisli durum doğrulandı. Vite derlemesi, TypeScript, giriş bileşenleri ve ilgili hook’lar için ESLint ile üç API testi geçti.
- Chrome DevTools Lighthouse 13.6.0 ile eski ve yeni yerel üretim derlemelerinde üçer mobil navigasyon denetimi alındı. Her koşuda aynı 350 ms gecikmeli API test yanıtları ve yerel test ikonları kullanıldı. Her iki derlemede performans 100/100, ortanca simüle LCP 1,21 ve 1,22 sn, ortanca CLS 0,054 ve 0,000. Toplam aktarım 84.685 bayttan 79.887 bayta düştü. Güncel Vite geliştirme derlemesinde aynı test kurulumu performans 76/100 ve simüle LCP 7,97 sn verdi. Canlı Vercel denetimi yapılmadı.

## 17 Aralık 2026 - Weather App V2 kapanışı

- Selim, canlı Vercel sürümünde Performans, Erişilebilirlik, En İyi Uygulamalar ve SEO kategorilerinin dördünde de Lighthouse skorunun 100 olduğunu doğruladı. İngilizce README’ye canlı sonuç, güncel özellikler, yerel kurulum, API uç noktaları ve dağıtım adımları eklendi. LinkedIn için yayınlanmaya hazır Türkçe paylaşım metni hazırlandı. [README.md](README.md)
- 16 eski Vite önbellek dosyası, kullanılmayan `useDebounce` hook’u, saat ikonu ve WebP sürümleriyle değiştirilmiş eski arka plan JPEG’i kaldırıldı. Toplam 19 dosya ve 7.566.671 bayt temizlendi. `.vite/` yok sayma listesine alındı. Kaynakta kullanılmayan altı doğrudan bağımlılık ve bunların gereksiz bağımlılıkları çıkarıldı. Kalan paketlerin sürümleri aynı. [client/.gitignore](client/.gitignore) · [client/package.json](client/package.json)
- Temizlik sonrası üretim derlemesi, TypeScript kontrolü, üç API testi ve `npm ci --dry-run` geçti. Derlenen HTML, CSS ve JavaScript dosyalarının özetleri önceki üretim derlemesiyle aynı. Tam temiz `npm ci`, npm kayıt sunucusuna erişim olmadığı için bu ortamda tamamlanamadı. Kart bileşenlerindeki mevcut prop doğrulama ve Fast Refresh lint bulguları sürüyor.
