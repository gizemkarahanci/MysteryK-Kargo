# MysteryKargo

Kargoların nerede olduğunu, hangisinin geciktiğini ve gün gün kaç kargonun teslim edildiğini gösteren takip paneli.

![Özet ekranı](docs/ozet.png)

| Kargo listesi | Kargo detayı | Kargom nerede? |
|---|---|---|
| ![Kargo listesi](docs/liste.png) | ![Kargo detayı](docs/detay.png) | ![Takip sayfası](docs/takip.png) |

## Neler var?

- **Özet:** Yoldaki kargoları şehirler arasında gösteren Türkiye haritası, duruma göre sayılar, son 7 günün grafiği
- **Kargo listesi:** Arama, duruma ve şehre göre filtre, sadece gecikenleri gösterme
- **Kargo etiketi:** Her kargonun gerçekten okunan bir Code 39 barkodu var
- **Durum takibi:** Hazırlanıyor, Yolda, Dağıtımda, Teslim edildi. Adımlar atlanamaz, her hareket konumu ve saatiyle saklanır
- **Kargom nerede?:** Müşteri takip numarasıyla sorgular. Bu sayfada ad ve soyad gösterilmez
- **Koyu tema ve telefon görünümü**

Bütün kayıtlar uydurmadır.

## Çalıştırma

[Docker](https://www.docker.com/products/docker-desktop/) gerekir.

1. `.env.example` dosyasını `.env` adıyla kopyala ve içine bir parola yaz.
2. Şu komutu çalıştır:

   ```bash
   docker compose up -d --build
   ```

3. http://localhost:8090 adresini aç.

Tablolar ve örnek kayıtlar ilk açılışta kendiliğinden oluşur.

## Nasıl yapıldı?

| Klasör | İçinde ne var |
|---|---|
| `api` | C#, .NET 10 minimal API, Entity Framework Core, SQL Server |
| `api.tests` | xUnit testleri |
| `web` | React, TypeScript, Vite |
| `ornek-veri` | API ve deneme sürümünün ortak kullandığı uydurma kayıtlar |

Öne çıkan kararlar:

- Aynı kargoyu iki kişi aynı anda ilerletirse yalnızca ilki kabul edilir, ikincisi uyarı alır.
- Gün hesapları Türkiye saatine göre yapılır. Gece yarısından sonra eklenen kargo doğru güne yazılır.
- Veritabanı Türkçe sıralama kullanır, aramada `IŞIL` ile `ışıl` eşleşir.
- Deneme sürümü sunucusuz çalışır: aynı ekranlar, API yerine tarayıcıdaki kayıtları kullanır.

## Geliştirme

.NET 10 SDK ve Node.js 22 veya üstü gerekir.

| Komut | Ne yapar |
|---|---|
| `dotnet test` | API testlerini çalıştırır |
| `npm run demo` (`web` klasöründe) | Arayüzü sunucusuz, örnek kayıtlarla açar |
| `npm run build` (`web` klasöründe) | Arayüzü derler |

## Sınırlar

Bu bir öğrenme projesidir. Kullanıcı girişi yoktur, bu yüzden gerçek müşteri verisiyle veya internete açık bir sunucuda kullanılmamalıdır.
