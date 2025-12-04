import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

class Config {
    constructor() {
        this.loadConfig();
    }

    loadConfig() {
        // .env'den oku
        this.targetCount = parseInt(process.env.TARGET_COUNT) || 1000;
        this.headless = process.env.HEADLESS === 'true';
        this.delayMin = parseInt(process.env.DELAY_MIN) || 5000;
        this.delayMax = parseInt(process.env.DELAY_MAX) || 8000;
        this.useProxy = process.env.USE_PROXY === 'true';
        this.excelFile = process.env.EXCEL_FILE || 'trendyol_sellers.xlsx';

        // config.json varsa onu da yükle (öncelikli)
        if (fs.existsSync('config.json')) {
            try {
                const configFile = JSON.parse(fs.readFileSync('config.json', 'utf-8'));
                Object.assign(this, {
                    targetCount: configFile.scraper?.targetCount || this.targetCount,
                    searchWords: configFile.scraper?.searchWords || this.getDefaultSearchWords(),
                    maxPagesPerTerm: configFile.scraper?.maxPagesPerTerm || 10,
                    delayMin: configFile.scraper?.delayMin || this.delayMin,
                    delayMax: configFile.scraper?.delayMax || this.delayMax,
                    headless: configFile.browser?.headless ?? this.headless,
                    windowWidth: configFile.browser?.windowWidth || 1920,
                    windowHeight: configFile.browser?.windowHeight || 1080,
                    excelFile: configFile.output?.excelFile || this.excelFile,
                    checkpointFile: configFile.output?.checkpointFile || 'checkpoint.json',
                    useProxy: configFile.proxy?.enabled ?? this.useProxy,
                    proxyList: configFile.proxy?.list || []
                });
            } catch (e) {
                console.warn('⚠️ config.json okunamadı, varsayılan ayarlar kullanılıyor');
            }
        } else {
            this.searchWords = this.getDefaultSearchWords();
            this.maxPagesPerTerm = 10;
            this.windowWidth = 1920;
            this.windowHeight = 1080;
            this.checkpointFile = 'checkpoint.json';
            this.proxyList = [];
        }
    }

    getDefaultSearchWords() {
        return [
            "tişört", "ayakkabı", "telefon", "çanta", "pantolon", "elbise",
            "saat", "mont", "kazak", "bot", "ceket", "gömlek", "sneaker"
        ];
    }

    getRandomDelay() {
        return Math.floor(Math.random() * (this.delayMax - this.delayMin)) + this.delayMin;
    }

    getRandomProxy() {
        if (!this.useProxy || this.proxyList.length === 0) return null;
        return this.proxyList[Math.floor(Math.random() * this.proxyList.length)];
    }
}

export default new Config();