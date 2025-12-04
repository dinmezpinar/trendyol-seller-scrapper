import fs from 'fs';

/**
 * Utility fonksiyonlar
 */

export class Logger {
    static info(message) {
        console.log(`ℹ️  ${message}`);
    }

    static success(message) {
        console.log(`✅ ${message}`);
    }

    static error(message) {
        console.error(`❌ ${message}`);
    }

    static warning(message) {
        console.warn(`⚠️  ${message}`);
    }

    static progress(current, total, message = '') {
        const percentage = Math.round((current / total) * 100);
        console.log(`[${current}/${total}] ${percentage}% ${message}`);
    }

    static box(title, lines = []) {
        const width = 45;
        console.log('╔' + '═'.repeat(width - 2) + '╗');
        console.log('║' + title.padEnd(width - 2) + '║');
        if (lines.length > 0) {
            console.log('╟' + '─'.repeat(width - 2) + '╢');
            lines.forEach(line => {
                console.log('║ ' + line.padEnd(width - 3) + '║');
            });
        }
        console.log('╚' + '═'.repeat(width - 2) + '╝');
    }
}

export class FileManager {
    /**
     * JSON dosyasını yükle
     */
    static loadJSON(filePath, defaultValue = null) {
        try {
            if (fs.existsSync(filePath)) {
                const data = fs.readFileSync(filePath, 'utf-8');
                return JSON.parse(data);
            }
        } catch (error) {
            Logger.error(`JSON yükleme hatası: ${filePath}`);
        }
        return defaultValue;
    }

    /**
     * JSON dosyasına kaydet
     */
    static saveJSON(filePath, data) {
        try {
            fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
            return true;
        } catch (error) {
            Logger.error(`JSON kaydetme hatası: ${filePath}`);
            return false;
        }
    }

    /**
     * Dosya varsa sil
     */
    static deleteIfExists(filePath) {
        try {
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
                return true;
            }
        } catch (error) {
            Logger.error(`Dosya silme hatası: ${filePath}`);
        }
        return false;
    }

    /**
     * Klasör oluştur (yoksa)
     */
    static ensureDir(dirPath) {
        try {
            if (!fs.existsSync(dirPath)) {
                fs.mkdirSync(dirPath, { recursive: true });
                return true;
            }
        } catch (error) {
            Logger.error(`Klasör oluşturma hatası: ${dirPath}`);
        }
        return false;
    }
}

export class TimeManager {
    /**
     * Rastgele gecikme (ms)
     */
    static async randomDelay(min, max) {
        const delay = Math.floor(Math.random() * (max - min)) + min;
        await new Promise(resolve => setTimeout(resolve, delay));
        return delay;
    }

    /**
     * Süre formatla (milisaniye -> dakika)
     */
    static formatDuration(milliseconds) {
        const seconds = Math.floor(milliseconds / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);

        if (hours > 0) {
            return `${hours}s ${minutes % 60}dk`;
        } else if (minutes > 0) {
            return `${minutes}dk ${seconds % 60}sn`;
        } else {
            return `${seconds}sn`;
        }
    }

    /**
     * Timestamp oluştur (dosya adı için)
     */
    static getTimestamp() {
        const now = new Date();
        return now.toISOString().replace(/[:.]/g, '-').slice(0, -5);
    }
}

export class DataCleaner {
    /**
     * Metin temizle
     */
    static cleanText(text) {
        if (!text || typeof text !== 'string') return null;

        // Trim ve gereksiz boşlukları temizle
        let cleaned = text.trim().replace(/\s+/g, ' ');

        // Gereksiz kelimeleri çıkar
        const unwanted = [
            'Satıcı:', 'Mağaza:', 'rozeti', 'verilir',
            'Onaylanmış', 'Yetkili', 'Başarılı',
            'TL', 'Sepete', 'Favorilere', 'Nedir'
        ];

        unwanted.forEach(word => {
            cleaned = cleaned.replace(new RegExp(word, 'gi'), '');
        });

        cleaned = cleaned.trim();

        // Geçersiz kontrolü
        if (cleaned.length < 2 || cleaned.length > 100) return null;
        if (/^\d+$/.test(cleaned)) return null; // Sadece rakam
        if (cleaned.includes('http')) return null; // URL

        return cleaned;
    }

    /**
     * Merchant ID doğrula
     */
    static isValidMerchantId(id) {
        return id && /^\d+$/.test(id.toString()) && id.toString().length >= 3;
    }

    /**
     * URL'den slug çıkar
     */
    static extractSlug(url) {
        try {
            const match = url.match(/\/magaza\/([^-]+)-m-/);
            return match ? match[1] : null;
        } catch {
            return null;
        }
    }
}

export class ProxyManager {
    constructor(proxyList = []) {
        this.proxyList = proxyList.filter(p => this.isValidProxy(p));
        this.currentIndex = 0;
    }

    /**
     * Proxy geçerli mi kontrol et
     */
    isValidProxy(proxy) {
        const regex = /^https?:\/\/[\w\d\.\-]+:\d+$/;
        return regex.test(proxy);
    }

    /**
     * Rastgele proxy al
     */
    getRandomProxy() {
        if (this.proxyList.length === 0) return null;
        return this.proxyList[Math.floor(Math.random() * this.proxyList.length)];
    }

    /**
     * Sıradaki proxy'yi al (round-robin)
     */
    getNextProxy() {
        if (this.proxyList.length === 0) return null;
        const proxy = this.proxyList[this.currentIndex];
        this.currentIndex = (this.currentIndex + 1) % this.proxyList.length;
        return proxy;
    }

    /**
     * Toplam proxy sayısı
     */
    count() {
        return this.proxyList.length;
    }
}

export class Stats {
    constructor() {
        this.startTime = Date.now();
        this.requests = 0;
        this.successes = 0;
        this.errors = 0;
    }

    incrementRequests() {
        this.requests++;
    }

    incrementSuccesses() {
        this.successes++;
    }

    incrementErrors() {
        this.errors++;
    }

    getElapsedTime() {
        return Date.now() - this.startTime;
    }

    getSuccessRate() {
        if (this.requests === 0) return 0;
        return Math.round((this.successes / this.requests) * 100);
    }

    print() {
        Logger.box('İSTATİSTİKLER', [
            `Toplam İstek: ${this.requests}`,
            `Başarılı: ${this.successes}`,
            `Hata: ${this.errors}`,
            `Başarı Oranı: ${this.getSuccessRate()}%`,
            `Geçen Süre: ${TimeManager.formatDuration(this.getElapsedTime())}`
        ]);
    }
}

export default {
    Logger,
    FileManager,
    TimeManager,
    DataCleaner,
    ProxyManager,
    Stats
};