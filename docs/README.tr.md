# Trendyol Satıcı Toplayıcı

**Resmi olmayan** pazar araştırması amaçlı Trendyol satıcı verisi toplayıcı.

> ⚠️ **ÖNEMLİ YASAL UYARI**
>
> - Bu araç **RESMİ OLMAYAN** bir araçtır; Trendyol ile herhangi bir bağlantısı yoktur.
> - Kullanım tamamen kendi sorumluluğunuzdadır — Trendyol istekleri hız limitine takarak engelleyebilir.
> - Bu araç yalnızca **eğitim ve araştırma amaçlı** kullanılmalıdır.
> - Kullanıcılar, ilgili yasa ve hizmet şartlarına uyumdan tamamen **kendi sorumludur**.

---

## 📖 İçindekiler

- [Özellikler](#-özellikler)
- [Gereksinimler](#-gereksinimler)
- [Kurulum](#-kurulum)
- [Yapılandırma](#️-yapılandırma)
- [Kullanım](#-kullanım)
- [Proxy Kurulumu](#-proxy-kurulumu-opsiyonel)
- [Sorun Giderme](#-sorun-giderme)
- [Nasıl Çalışır](#-nasıl-çalışır)
- [Yasal Uyarı](#️-yasal-uyarı)

---

## ✨ Özellikler

✅ **İki Aşamalı Tarama Sistemi**
- Aşama 1: MerchantID'leri hızlıca topla
- Aşama 2: Gerçek satıcı bilgilerini çek

✅ **Akıllı Rate Limiting**
- İstekler arası rastgele bekleme
- Opsiyonel proxy desteği
- Otomatik hata yönetimi

✅ **Checkpoint Sistemi**
- Otomatik ilerleme kaydetme
- Çökme durumunda kaldığı yerden devam
- Güvenli kesme yönetimi

✅ **Kolay Yapılandırma**
- JSON veya .env ile ayarlama
- Kod değişikliği gerektirmez

✅ **Excel Çıktısı**
- Temiz formatlanmış çıktı
- Satıcı adı, ID, URL dahil

---

## 🔧 Gereksinimler

- **Node.js** >= 18.0.0 ([İndir](https://nodejs.org/))
- **npm** (Node.js ile gelir)
- **İnternet bağlantısı**
- **~500MB disk alanı**

### Desteklenen İşletim Sistemleri

✅ Windows 10/11  
✅ macOS 10.15+  
✅ Linux (Ubuntu 20.04+, Debian, vb.)

---

## 📦 Kurulum

### Windows

1. Projeyi **indirin ve çıkartın**
2. Proje klasöründe **Komut İstemi** açın
3. Kurulum scriptini çalıştırın:
```cmd
   install.bat
```
4. Kurulumun bitmesini bekleyin (~2-3 dakika)

### Linux/Mac

1. Projeyi **indirin ve çıkartın**
2. Proje klasöründe **Terminal** açın
3. Script'i çalıştırılabilir yapın ve kurun:
```bash
   chmod +x install.sh start.sh
   ./install.sh
```
4. Kurulumun bitmesini bekleyin (~2-3 dakika)

### Manuel Kurulum

Script'ler çalışmazsa:
```bash
# Paketleri kur
npm install

# Config dosyalarını kopyala
cp .env.example .env
cp config.json.example config.json
```

---

## ⚙️ Yapılandırma

### Yöntem 1: config.json (Önerilen)

`config.json` dosyasını düzenleyin:
```json
{
  "scraper": {
    "targetCount": 1000,           // Toplanacak satıcı sayısı
    "searchWords": [               // Arama kelimeleri
      "tişört",
      "ayakkabı",
      "telefon"
    ],
    "maxPagesPerTerm": 10,         // Kelime başına max sayfa
    "delayMin": 5000,              // Min gecikme (milisaniye)
    "delayMax": 8000               // Max gecikme (milisaniye)
  },
  "browser": {
    "headless": true,              // Arka planda çalıştır
    "windowWidth": 1920,
    "windowHeight": 1080
  },
  "output": {
    "excelFile": "trendyol_sellers.xlsx",
    "checkpointFile": "checkpoint.json"
  },
  "proxy": {
    "enabled": false,              // Proxy kullan
    "list": []                     // Proxy listesi
  }
}
```

### Yöntem 2: .env dosyası

`.env` dosyasını düzenleyin:
```bash
TARGET_COUNT=1000
HEADLESS=true
DELAY_MIN=5000
DELAY_MAX=8000
USE_PROXY=false
EXCEL_FILE=trendyol_sellers.xlsx
```

### Yapılandırma İpuçları

**Daha hızlı tarama için:**
- Gecikmeyi azalt: `delayMin: 3000, delayMax: 5000`
- Proxy kullan: `enabled: true`
- Risk: Engellenme ihtimali yüksek

**Daha güvenli tarama için:**
- Gecikmeyi artır: `delayMin: 8000, delayMax: 12000`
- Proxy kullanma
- Hedefi düşür

---

## 🚀 Kullanım

### Hızlı Başlangıç

**Windows:**
```cmd
start.bat
```

**Linux/Mac:**
```bash
./start.sh
```

### Gelişmiş Kullanım

**Özel yapılandırma:**
```bash
# Önce config.json'u düzenle, sonra:
npm start
```

**Test modu (görünür tarayıcı):**
```bash
# config.json'da headless: false yap
npm start
```

**Taramayı durdurma:**
- `Ctrl+C` tuşuna bas (ilerleme otomatik kaydedilir)
- Tekrar çalıştırarak devam et

---

## 🔒 Proxy Kurulumu (Opsiyonel)

Rate limit'ten kaçınmak için proxy kullanabilirsiniz:

### 1. Proxy Temin Etme

**Ücretsiz:**
- [FreeProxyList](https://free-proxy-list.net/)
- [ProxyScrape](https://proxyscrape.com/)

**Ücretli (daha güvenilir):**
- Bright Data
- Oxylabs
- Smartproxy

### 2. Yapılandırma

`config.json` düzenle:
```json
{
  "proxy": {
    "enabled": true,
    "list": [
      "http://proxy1.com:8080",
      "http://proxy2.com:8080"
    ]
  }
}
```

Veya `.env` ile:
```bash
USE_PROXY=true
PROXY_LIST=http://proxy1:8080,http://proxy2:8080
```

---

## 🔍 Sorun Giderme

### CAPTCHA çıkıyor

**Çözüm:**
1. `config.json`'da `headless: false` yap
2. CAPTCHA'yı manuel çöz
3. Script otomatik devam eder

### Hiç veri toplanmıyor

**Olası nedenler:**
- İnternet bağlantısı → Kontrol et
- Trendyol engellemesi → Proxy aktif et
- Yanlış selector → GitHub'dan güncelleme kontrolü

### Kurulum başarısız

**Çözümler:**
```bash
# NPM cache temizle
npm cache clean --force

# Tekrar kur
rm -rf node_modules package-lock.json
npm install

# NPM güncelle
npm install -g npm@latest
```

### Script çöküyor

**Çözüm:**
- Checkpoint otomatik kaydeder
- Tekrar çalıştırarak devam et
- `checkpoint.json` son durumu tutar

### Çok yavaş

**Hızlandırma:**
1. Gecikmeleri azalt
2. Çoklu proxy kullan
3. `maxPagesPerTerm` artır
4. Test için `targetCount` düşür

---

## 📚 Nasıl Çalışır

### İki Aşamalı Sistem

**Aşama 1: MerchantID Toplama** (Hızlı)
```
"tişört" ara → Ürünleri bul → merchantId'leri çıkar
"ayakkabı" ara → Ürünleri bul → merchantId'leri çıkar
...
Sonuç: 1000 benzersiz merchantId
```

**Aşama 2: Satıcı Detayları** (Yavaş)
```
Her merchantId için:
  Mağaza sayfasını ziyaret et → Gerçek satıcı adını al → Kaydet
Sonuç: Tam satıcı bilgisi
```

### Neden İki Aşama?

- **Hız:** 1. aşama ID'leri hızlı toplar
- **Doğruluk:** 2. aşama doğru satıcı isimlerini alır
- **Verimlilik:** Tekrar ziyaret yok

### Örnek Akış
```
Kullanıcı arar: ["tişört", "ayakkabı"]

Aşama 1 keşfeder:
- Ürün A "Mavi" markasından (merchantId: 123)
- Ürün B "Mavi" markasından (merchantId: 456) 
- Ürün C "Nike" markasından (merchantId: 789)

Aşama 2 ortaya çıkarır:
- merchantId 123 → "Clothing Club" (Mavi ürünleri satar)
- merchantId 456 → "Fashion Store" (Mavi ürünleri satar)
- merchantId 789 → "Nike Official" (Nike'ın kendisi)
```

---

## 📊 Çıktı Formatı

### Excel Dosya Yapısı

| Kolon | Açıklama | Örnek                               |
|-------|----------|-------------------------------------|
| **Sıra** | Satır numarası | 1                                   |
| **Satıcı Adı** | Satıcı ismi | Clothing Club                       |
| **Merchant ID** | Benzersiz satıcı ID | 923002                              |
| **Slug** | URL slug'ı | clothing-club                       |
| **Mağaza URL** | Mağaza adresi | https://www.trendyol.com/magaza/... |
| **Son Güncelleme** | Güncellenme zamanı | 2025-12-04 15:30                    |

### Dosya Konumu

Varsayılan: Proje kök dizininde `trendyol_sellers.xlsx`

Değiştirmek için:
```json
{
  "output": {
    "excelFile": "belgeler/saticilar_2025.xlsx"
  }
}
```

---

## ⚖️ Yasal Uyarı

### Önemli Yasal Bilgiler

Bu araç **OLDUĞU GİBİ** sunulmuştur ve **eğitim ve araştırma amaçlıdır**.

**Kullanıcılar sorumludur:**
- ✅ [Trendyol Kullanım Koşulları](https://www.trendyol.com/kullanim-kosullari)'na uyma
- ✅ KVKK (Kişisel Verilerin Korunması Kanunu)'na uyma
- ✅ Web scraping yasalarına uyma
- ✅ Verileri zararlı amaçla kullanmama
- ✅ Sunucuya aşırı yük bindirmeme

**Bu araç UYGUN DEĞİLDİR:**
- ❌ Ticari rakip analizi
- ❌ Satıcıları rahatsız etme
- ❌ Spam veya izinsiz iletişim
- ❌ Gizlilik yasalarını ihlal
- ❌ Herhangi bir yasadışı aktivite

**Sorumluluk Reddi:**
Yazar **HİÇBİR SORUMLULUK** kabul etmez:
- Hesap engellenmesi
- Yasal sorunlar
- Veri kötüye kullanımı
- Sunucu aşırı yüklenmesi
- Kullanımdan kaynaklanan herhangi bir zarar

### En İyi Uygulamalar

1. **Saygılı ol:** Makul gecikmeler kullan
2. **Şeffaf ol:** İletişime geçilirse kimliğini belirt
3. **Yasal ol:** Tüm yasalara uy
4. **Etik ol:** Başkalarına zarar verme


## 📄 License

**MIT License**

Copyright (c) 2025

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

---

## 🙏 Teşekkürler

- [Puppeteer](https://pptr.dev/) - Tarayıcı otomasyonu
- [SheetJS](https://sheetjs.com/) - Excel işlemleri

---

## 📞 Destek

- **Sorunlar:** GitHub Issues
- **Tartışmalar:** GitHub Discussions

---

**⚠️ Unutmayın:** Bu gayri resmi bir araçtır. Sorumlu kullanın.

**Kişisel kullanım için yapıldı. Eğitim amaçlı paylaşıldı.**


