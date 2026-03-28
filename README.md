# WhatsApp Asistan

`venom-bot` tabanlı bu proje, gelen bireysel WhatsApp mesajlarını dinleyip tanımlı soru kalıplarına göre otomatik yanıt veren basit bir destek botudur. Mesajlar loglanır, istenirse Telegram'a iletilir ve belirli kullanıcılar için otomatik cevap kapatılabilir.

## Özellikler

- Bireysel mesajları dinler
- İlk kez yazan kullanıcıya karşılama mesajı gönderir
- `src/message.json` içindeki soru kalıplarına göre en yakın eşleşmeyi bulur
- Eşleşen kayıt için rastgele bir yanıt seçer
- `!kapat` komutuyla kullanıcı bazlı otomatik cevap kapatma desteği sunar
- Gelen ve giden mesajları `logs/` klasörüne kaydeder
- Log satırlarını Telegram'a gönderir

## Proje Yapısı

```text
.
├── logs/
├── src/
│   ├── bucksh0t.js
│   ├── config.js
│   └── message.json
├── package.json
└── README.md
```

## Gereksinimler

- Node.js 18 veya üzeri
- npm
- Aktif bir WhatsApp hesabı
- QR kod ile oturum açılabilecek bir ortam

## Kurulum

```bash
npm install
```

## Yapılandırma

### 1. Telegram ayarları

Telegram bildirimleri için [`src/config.js`](./src/config.js) dosyasını düzenleyin:

```js
module.exports = {
  distance: 65,
  config: "90Number",
  telegram: "https://api.telegram.org/TOKEN/sendMessage?chat_id=CHAT"
}
```

- `distance`: Cevap üretmek için gereken benzerlik eşiği
- `telegram`: Telegram bot mesaj endpoint'i
- `config`: Mevcut kodda aktif kullanılmayan ek bir alan

`telegram` alanına kendi bot token ve `chat_id` bilginizi girmeniz gerekir.

### 2. Soru-cevap verisini düzenleyin

[`src/message.json`](./src/message.json) dosyasında her kayıt şu yapıyı kullanır:

```json
{
  "question": ["merhaba", "selam", "iyi gunler"],
  "answer": ["Merhaba, size nasil yardimci olabilirim?"]
}
```

- `question`: Aynı niyeti temsil eden farklı kullanıcı mesajları
- `answer`: Eşleşme bulunduğunda rastgele seçilecek yanıtlar

## Çalıştırma

Projede `npm start` script'i tanımlı olmadığı için uygulamayı doğrudan başlatın:

```bash
node src/bucksh0t.js
```

İlk çalıştırmada QR kod ile WhatsApp oturumu açmanız istenir.

## Nasıl Çalışır?

1. Bot `venom-bot` ile WhatsApp oturumu açar.
2. Grup mesajları ve botun kendi mesajları filtrelenir.
3. Yeni kullanıcılar yerel veritabanına kaydedilir.
4. İlk mesajda karşılama ve bilgilendirme mesajı gönderilir.
5. Sonraki mesajlar `message.json` içindeki kalıplarla karşılaştırılır.
6. Benzerlik oranı `distance` eşiğini geçerse uygun yanıt verilir.
7. Eşleşme bulunamazsa varsayılan bir geri dönüş mesajı gönderilir.
8. Kullanıcı `!kapat` yazarsa otomatik cevaplar o kişi için devre dışı bırakılır.

## Loglama

- Log dosyaları çalışma sırasında `logs/` klasöründe oluşturulur
- Gelen ve giden mesajlar ayrı ayrı kaydedilir
- Aynı log satırları Telegram'a da gönderilir

## Dikkat Edilmesi Gerekenler

- Telegram URL'si örnek yer tutucu ile geliyor; gerçek kullanım için değiştirilmeli
- Uygulama bağlantı durumu `CONNECTED` dışına çıkarsa süreci sonlandırır
- Süreç 5 saat sonunda otomatik kapanacak şekilde ayarlanmıştır
- `package.json` içinde `whatsapp-web.js` bağımlılığı tanımlı olsa da mevcut akışta kullanılmamaktadır

## Geliştirme Fikirleri

- `.env` desteği eklemek
- `npm start` script'i tanımlamak
- Daha güçlü metin eşleştirme algoritması kullanmak
- Yönetim paneli veya web arayüzü eklemek
- Test ve hata yönetimini iyileştirmek

## Lisans

Bu proje [`package.json`](./package.json) dosyasına göre `ISC` lisansı ile işaretlenmiştir.
