# V14 Guard Bot Altyapısı

Bu proje, **Discord.js v14** ile geliştirilmiş güçlü ve özelleştirilebilir bir **Sunucu Güvenlik (Guard) Botu Altyapısıdır**. Yetkili rollere sahip olmayan kullanıcıların tehlikeli aksiyonlarını tespit eder, loglar ve gerekirse otomatik müdahalede bulunur.

## 🛡️ Özellikler

- **Rol koruma**
- **Kanal koruma**
- **Sunucu ayar koruma**
- **Bot eklenme koruması**
- **Webhook ve ban koruması**
- **Gelişmiş log sistemi**
- Tamamen **Discord.js v14** ile uyumlu
- Türkçe destekli ve sade yapı

## 🚀 Kurulum

> Node.js v16.9+ veya v18+ önerilir.


git clone https://github.com/LorieL06/V14-Guard.git

cd V14-Guard

npm install

**config.json dosyasını düzenleyin:**

Botu başlatmak için:


node index.js

## 📂 Dosya Yapısı

events/ – Koruma olaylarını yöneten dosyalar (guildUpdate, channelDelete, roleUpdate vs.)

config.json – Botun yapılandırma ayarları

index.js – Ana giriş dosyası

## 👮 Güvenlik Mantığı

Bu bot, sunucuda yapılan potansiyel tehlikeli işlemleri (örneğin: rol silme, kanal silme, ban atma) algılar. İşlem bir güvenli kullanıcıdan gelmiyorsa:

İşlemi iptal eder,

Gerekirse kullanıcıyı cezalandırır (rol alma / sunucudan atma),

İlgili log kanalına bilgi gönderir.

## 🤝 Katkıda Bulun
Projeyi fork’layarak veya pull request göndererek katkıda bulunabilirsiniz. Her türlü öneri, geliştirme veya hata bildirimi için teşekkür ederim.

## Geliştirici: boraadogan
Discord: @lorieL06
Lisans: MIT
