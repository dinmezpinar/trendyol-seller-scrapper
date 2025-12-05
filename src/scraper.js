import puppeteer from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';
import xlsx from 'xlsx';
import fs from 'fs';
import config from './config.js';

puppeteer.use(StealthPlugin());

const MERCHANTS_FILE = 'merchants_temp.json';
let merchantIds = new Set();
let sellerDetails = new Map();

// ============ PROGRESS BAR UTILS ============
function clearLine() {
    process.stdout.clearLine(0);
    process.stdout.cursorTo(0);
}

function drawProgressBar(current, total, label = '', extraInfo = '') {
    const percentage = Math.round((current / total) * 100);
    const barLength = 30;
    const filledLength = Math.round((barLength * current) / total);
    const bar = '█'.repeat(filledLength) + '░'.repeat(barLength - filledLength);

    clearLine();
    process.stdout.write(`${label} [${bar}] ${percentage}% (${current}/${total}) ${extraInfo}`);
}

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

    console.log('🔍 Arama yapılıyor...\n');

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

        // Progress bar
        drawProgressBar(
            merchantIds.size,
            config.targetCount,
            '📊',
            `"${searchTerm}" (Sayfa ${pageNumber})`
        );
    }

    console.log('\n');
    saveMerchantIds();
    console.log(`✅ Faz 1 tamamlandı! ${merchantIds.size} merchantId\n`);
}

async function scrapeMerchantIds(searchTerm, pageNumber) {
    const url = `https://www.trendyol.com/sr?q=${encodeURIComponent(searchTerm)}&pi=${pageNumber}`;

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

        const proxy = config.getRandomProxy();
        if (proxy) {
            launchOptions.args.push(`--proxy-server=${proxy}`);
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

        return newMerchantIds.length;

    } catch (error) {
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
    } catch (e) {
        console.error('\n❌ Kayıt hatası');
    }
}

// ============ PHASE 2 ============
async function fetchSellerDetails() {
    console.log('\n╔═══════════════════════════════════════════╗');
    console.log('║   FAZ 2: SATICI BİLGİLERİNİ ÇEK           ║');
    console.log('╚═══════════════════════════════════════════╝\n');

    loadExistingSellers();

    const allMerchantIds = Array.from(merchantIds);
    const processedIds = new Set(sellerDetails.keys());
    const remainingIds = allMerchantIds.filter(id => !processedIds.has(id));

    if (remainingIds.length === 0) {
        console.log('✅ Tüm satıcılar zaten işlenmiş!\n');
        return;
    }

    console.log(`📋 Toplam: ${allMerchantIds.length} merchantId`);
    console.log(`✅ İşlenmiş: ${processedIds.size}`);
    console.log(`⏳ Kalan: ${remainingIds.length}\n`);

    let successCount = 0;
    let errorCount = 0;
    let lastSellerNames = [];
    const maxNamesDisplay = 3;

    for (let i = 0; i < remainingIds.length; i++) {
        const merchantId = remainingIds[i];
        const currentTotal = processedIds.size + i + 1;

        const details = await fetchSingleSeller(merchantId);

        if (details) {
            sellerDetails.set(merchantId, details);
            successCount++;

            // Son eklenen isimleri tut
            lastSellerNames.unshift(details.name);
            if (lastSellerNames.length > maxNamesDisplay) {
                lastSellerNames.pop();
            }
        } else {
            errorCount++;
        }

        // Progress bar
        drawProgressBar(
            currentTotal,
            allMerchantIds.length,
            '👤',
            `✓ ${successCount} ✗ ${errorCount}`
        );

        // Son eklenen isimleri göster
        if (lastSellerNames.length > 0) {
            console.log('');
            lastSellerNames.forEach((name, idx) => {
                const opacity = idx === 0 ? '✨' : idx === 1 ? '  ' : '  ';
                console.log(`${opacity} ${name}`);
            });
            // İmleci yukarı taşı
            process.stdout.moveCursor(0, -(lastSellerNames.length));
        }

        // Her 10 kayıtta checkpoint (sessiz)
        if ((i + 1) % 10 === 0) {
            saveToExcel(true); // true = sessiz kayıt
        }

        await new Promise(r => setTimeout(r, config.getRandomDelay()));
    }

    // Son satırları temizle
    console.log('\n'.repeat(maxNamesDisplay + 1));

    saveToExcel();
    console.log(`✅ Faz 2 tamamlandı!`);
    console.log(`   ✓ Başarılı: ${successCount}`);
    console.log(`   ✗ Hata: ${errorCount}`);
    console.log(`   📊 Toplam: ${sellerDetails.size}/${allMerchantIds.length}\n`);
}

function loadExistingSellers() {
    if (!fs.existsSync(config.excelFile)) {
        console.log('ℹ️  Yeni başlanıyor (Excel bulunamadı)\n');
        return;
    }

    try {
        const wb = xlsx.readFile(config.excelFile);
        const ws = wb.Sheets[wb.SheetNames[0]];
        const data = xlsx.utils.sheet_to_json(ws);

        data.forEach(row => {
            if (row['Merchant ID']) {
                const merchantId = row['Merchant ID'].toString();
                sellerDetails.set(merchantId, {
                    merchantId: merchantId,
                    name: row['Satıcı Adı'] || 'Bilinmeyen',
                    slug: row['Slug'] || '',
                    url: row['Mağaza URL'] || ''
                });
            }
        });

        console.log(`✅ ${sellerDetails.size} mevcut satıcı Excel'den yüklendi\n`);
    } catch (e) {
        console.log('⚠️ Excel okunamadı, yeni başlanıyor\n');
    }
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
function saveToExcel(silent = false) {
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

        if (!silent) {
            console.log(`\n💾 Excel kaydedildi: ${config.excelFile} (${data.length} kayıt)\n`);
        }
    } catch (e) {
        if (!silent) {
            console.error('\n❌ Excel hatası\n');
        }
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
    console.log(`   Proxy: ${config.useProxy ? 'Aktif (' + config.proxyList.length + ' proxy)' : 'Pasif'}`);
    console.log(`   Çıktı: ${config.excelFile}\n`);

    const startTime = Date.now();

    try {
        await collectMerchantIds();
        await fetchSellerDetails();

        const elapsed = Math.round((Date.now() - startTime) / 1000 / 60);

        console.log('╔═══════════════════════════════════════════╗');
        console.log('║            TAMAMLANDI! 🎉                ║');
        console.log('╚═══════════════════════════════════════════╝');
        console.log(`\n📊 ${sellerDetails.size} satıcı toplandı`);
        console.log(`📁 ${config.excelFile}`);
        console.log(`⏱️ Süre: ${elapsed} dakika\n`);

        // İlk 5 satıcıyı göster
        if (sellerDetails.size > 0) {
            console.log('🏆 ÖRNEK SATIRCILAR:\n');
            Array.from(sellerDetails.values())
                .slice(0, 5)
                .forEach((s, i) => {
                    console.log(`   ${i + 1}. ${s.name}`);
                    console.log(`      ID: ${s.merchantId} | Slug: ${s.slug}`);
                });
            console.log('');
        }

        // Temizlik
        if (fs.existsSync(MERCHANTS_FILE)) {
            fs.unlinkSync(MERCHANTS_FILE);
            console.log('🗑️ Geçici dosya silindi\n');
        }

    } catch (err) {
        console.error('\n💥 Hata:', err.message);
        console.log('\n📝 İlerleme kaydedildi, tekrar çalıştırarak devam edebilirsiniz.\n');
        process.exit(1);
    }
}

main();