import puppeteer from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';
import xlsx from 'xlsx';
import fs from 'fs';
import config from './config.js';

puppeteer.use(StealthPlugin());

const MERCHANTS_FILE = 'merchants_temp.json';
let merchantIds = new Set();
let sellerDetails = new Map();

// ============ PHASE 1 ============
async function collectMerchantIds() {
    console.log('╔═══════════════════════════════════════════╗');
    console.log('║   FAZ 1: MERCHANT_ID TOPLAMA              ║');
    console.log('╚═══════════════════════════════════════════╝\n');

    if (fs.existsSync(MERCHANTS_FILE)) {
        try {
            const data = JSON.parse(fs.readFileSync(MERCHANTS_FILE, 'utf-8'));
            merchantIds = new Set(data.merchantIds || []);
            console.log(`✅ ${merchantIds.size} mevcut merchantId yüklendi\n`);
        } catch (e) {
            console.log('⚠️ Yeni başlanıyor\n');
        }
    }

    let wordIndex = 0;
    let pageNumber = 1;
    let consecutiveEmptyPages = 0;
    let requestCount = 0;

    while (merchantIds.size < config.targetCount) {
        const searchTerm = config.searchWords[wordIndex % config.searchWords.length];

        const foundCount = await scrapeMerchantIds(searchTerm, pageNumber);
        requestCount++;

        if (foundCount === 0) {
            consecutiveEmptyPages++;
            if (consecutiveEmptyPages >= 2) {
                wordIndex++;
                pageNumber = 1;
                consecutiveEmptyPages = 0;
                continue;
            }
        } else {
            consecutiveEmptyPages = 0;
        }

        if (requestCount % 5 === 0) {
            saveMerchantIds();
        }

        if (pageNumber >= config.maxPagesPerTerm) {
            wordIndex++;
            pageNumber = 1;
        } else {
            pageNumber++;
        }

        console.log(`   📊 Toplam: ${merchantIds.size}/${config.targetCount}\n`);
    }

    saveMerchantIds();
    console.log(`\n✅ Faz 1 tamamlandı! ${merchantIds.size} merchantId\n`);
}

async function scrapeMerchantIds(searchTerm, pageNumber) {
    const url = `https://www.trendyol.com/sr?q=${encodeURIComponent(searchTerm)}&pi=${pageNumber}`;
    console.log(`🔍 "${searchTerm}" | Sayfa: ${pageNumber}`);

    let browser;
    try {
        const launchOptions = {
            headless: config.headless ? "new" : false,
            args: [
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-dev-shm-usage',
                '--disable-gpu',
                `--window-size=${config.windowWidth},${config.windowHeight}`
            ]
        };

        // Proxy varsa ekle
        const proxy = config.getRandomProxy();
        if (proxy) {
            launchOptions.args.push(`--proxy-server=${proxy}`);
            console.log(`   🔒 Proxy: ${proxy}`);
        }

        browser = await puppeteer.launch(launchOptions);

        const page = await browser.newPage();
        await page.setUserAgent(
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        );
        await page.setViewport({
            width: config.windowWidth,
            height: config.windowHeight
        });

        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
        await page.waitForTimeout(3000);

        // Scroll
        await page.evaluate(async () => {
            await new Promise((resolve) => {
                let totalHeight = 0;
                const timer = setInterval(() => {
                    window.scrollBy(0, 300);
                    totalHeight += 300;
                    if (totalHeight >= 3000) {
                        clearInterval(timer);
                        resolve();
                    }
                }, 200);
            });
        });

        await page.waitForTimeout(2000);

        const newMerchantIds = await page.evaluate(() => {
            const ids = new Set();
            document.querySelectorAll('a.product-card').forEach(el => {
                const href = el.getAttribute('href');
                if (href) {
                    const match = href.match(/merchantId=(\d+)/);
                    if (match) ids.add(match[1]);
                }
            });
            return Array.from(ids);
        });

        let newCount = 0;
        newMerchantIds.forEach(id => {
            if (!merchantIds.has(id)) {
                merchantIds.add(id);
                newCount++;
            }
        });

        console.log(`   ✅ Bulunan: ${newMerchantIds.length} | Yeni: ${newCount}`);
        return newMerchantIds.length;

    } catch (error) {
        console.error(`   ❌ Hata: ${error.message}`);
        return 0;
    } finally {
        if (browser) await browser.close();
        await new Promise(r => setTimeout(r, config.getRandomDelay()));
    }
}

function saveMerchantIds() {
    try {
        fs.writeFileSync(MERCHANTS_FILE, JSON.stringify({
            merchantIds: Array.from(merchantIds),
            lastUpdate: new Date().toISOString()
        }, null, 2));
        console.log(`   💾 Kaydedildi: ${merchantIds.size} adet`);
    } catch (e) {
        console.error('   ❌ Kayıt hatası');
    }
}

// ============ PHASE 2 ============
async function fetchSellerDetails() {
    console.log('\n╔═══════════════════════════════════════════╗');
    console.log('║   FAZ 2: SATICI BİLGİLERİNİ ÇEK             ║');
    console.log('╚═════════════════════════════════════════════╝\n');

    const merchantIdArray = Array.from(merchantIds);
    console.log(`📋 ${merchantIdArray.length} satıcı detayı çekilecek...\n`);

    let successCount = 0;
    let errorCount = 0;

    for (let i = 0; i < merchantIdArray.length; i++) {
        const merchantId = merchantIdArray[i];
        const progress = `[${i + 1}/${merchantIdArray.length}]`;

        console.log(`${progress} MerchantId: ${merchantId}`);

        const details = await fetchSingleSeller(merchantId);

        if (details) {
            sellerDetails.set(merchantId, details);
            successCount++;
            console.log(`   ✅ ${details.name}`);
        } else {
            errorCount++;
            console.log(`   ❌ Bilgi alınamadı`);
        }

        if ((i + 1) % 10 === 0) {
            saveToExcel();
            console.log(`   💾 Checkpoint: ${successCount} başarılı, ${errorCount} hata\n`);
        }

        await new Promise(r => setTimeout(r, config.getRandomDelay()));
    }

    saveToExcel();
    console.log(`\n✅ Faz 2 tamamlandı!`);
    console.log(`   Başarılı: ${successCount} | Hata: ${errorCount}\n`);
}

async function fetchSingleSeller(merchantId) {
    const url = `https://www.trendyol.com/magaza/s-m-${merchantId}?channelId=1`;

    let browser;
    try {
        const launchOptions = {
            headless: config.headless ? "new" : false,
            args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu']
        };

        const proxy = config.getRandomProxy();
        if (proxy) {
            launchOptions.args.push(`--proxy-server=${proxy}`);
        }

        browser = await puppeteer.launch(launchOptions);
        const page = await browser.newPage();
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36');

        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
        await page.waitForTimeout(2000);

        const finalUrl = page.url();

        const sellerInfo = await page.evaluate(() => {
            const selectors = [
                'h1.merchant-name',
                '.merchant-detail-name',
                'h1[class*="merchant"]',
                'h1'
            ];

            for (const selector of selectors) {
                const element = document.querySelector(selector);
                if (element && element.textContent.trim()) {
                    return element.textContent.trim();
                }
            }

            const title = document.title;
            if (title && !title.includes('Trendyol')) {
                return title.split('-')[0].trim();
            }

            return null;
        });

        if (sellerInfo) {
            const slugMatch = finalUrl.match(/\/magaza\/([^-]+)-m-/);
            const slug = slugMatch ? slugMatch[1] : 's';

            return {
                merchantId: merchantId,
                name: sellerInfo,
                slug: slug,
                url: finalUrl
            };
        }

        return null;

    } catch (error) {
        return null;
    } finally {
        if (browser) await browser.close();
    }
}

// ============ EXCEL ============
function saveToExcel() {
    try {
        const data = Array.from(sellerDetails.values()).map((seller, index) => ({
            'Sıra': index + 1,
            'Satıcı Adı': seller.name,
            'Merchant ID': seller.merchantId,
            'Slug': seller.slug,
            'Mağaza URL': seller.url,
            'Son Güncelleme': new Date().toLocaleString('tr-TR')
        }));

        if (data.length === 0) return;

        const ws = xlsx.utils.json_to_sheet(data);
        const wb = xlsx.utils.book_new();

        ws['!cols'] = [
            { wch: 8 }, { wch: 40 }, { wch: 12 },
            { wch: 25 }, { wch: 70 }, { wch: 20 }
        ];

        xlsx.utils.book_append_sheet(wb, ws, 'Satıcılar');
        xlsx.writeFile(wb, config.excelFile);

        console.log(`   📊 Excel: ${config.excelFile} (${data.length} kayıt)`);
    } catch (e) {
        console.error('   ❌ Excel hatası');
    }
}

// ============ MAIN ============
async function main() {
    console.log('╔═══════════════════════════════════════════╗');
    console.log('║   TRENDYOL SELLER SCRAPER v1.0           ║');
    console.log('║   Unofficial - Educational Use Only      ║');
    console.log('╚═══════════════════════════════════════════╝\n');

    console.log('📋 Ayarlar:');
    console.log(`   Hedef: ${config.targetCount} satıcı`);
    console.log(`   Headless: ${config.headless}`);
    console.log(`   Proxy: ${config.useProxy ? 'Aktif' : 'Pasif'}`);
    console.log(`   Çıktı: ${config.excelFile}\n`);

    const startTime = Date.now();

    await collectMerchantIds();
    await fetchSellerDetails();

    const elapsed = Math.round((Date.now() - startTime) / 1000 / 60);

    console.log('╔═══════════════════════════════════════════╗');
    console.log('║            TAMAMLANDI! 🎉                ║');
    console.log('╚═══════════════════════════════════════════╝');
    console.log(`\n📊 ${sellerDetails.size} satıcı toplandı`);
    console.log(`📁 ${config.excelFile}`);
    console.log(`⏱️ Süre: ${elapsed} dakika\n`);

    if (fs.existsSync(MERCHANTS_FILE)) {
        fs.unlinkSync(MERCHANTS_FILE);
        console.log('🗑️ Geçici dosya silindi\n');
    }
}

main().catch(err => {
    console.error('💥 Hata:', err);
    process.exit(1);
});