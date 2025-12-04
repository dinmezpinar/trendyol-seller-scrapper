# Trendyol Seller Scraper

**Unofficial** web scraper for collecting Trendyol seller/merchant data for market research purposes.

> ⚠️ **IMPORTANT DISCLAIMER**
>
> - This is an **UNOFFICIAL** tool, not affiliated with Trendyol
> - Use at your own risk - Trendyol may block requests via rate limiting
> - For **educational and research purposes only**
> - Users are responsible for compliance with applicable laws and terms of service

---

## 📋 Table of Contents

- [Features](#-features)
- [Requirements](#-requirements)
- [Installation](#-installation)
- [Configuration](#️-configuration)
- [Usage](#-usage)
- [Proxy Setup (Optional)](#-proxy-setup-optional)
- [Troubleshooting](#-troubleshooting)
- [How It Works](#-how-it-works)
- [Output Format](#-output-format)
- [Legal Notice](#️-legal-notice)
- [Contributing](#-contributing)
- [License](#-license)

---

## ✨ Features

✅ **Two-Phase Scraping System**
- Phase 1: Fast collection of MerchantIDs
- Phase 2: Detailed seller information extraction

✅ **Smart Rate Limiting**
- Random delays between requests
- Optional proxy support
- Automatic retry on errors

✅ **Checkpoint System**
- Automatic progress saving
- Resume from last checkpoint on crash
- Safe interrupt handling

✅ **Easy Configuration**
- Simple JSON configuration
- Environment variable support
- No code changes needed

✅ **Excel Export**
- Clean, formatted output
- Seller name, ID, URL included
- Ready for analysis

---

## 🔧 Requirements

- **Node.js** >= 18.0.0 ([Download](https://nodejs.org/))
- **npm** (comes with Node.js)
- **Internet connection**
- **~500MB disk space** (for dependencies)

### Operating System Support

✅ Windows 10/11  
✅ macOS 10.15+  
✅ Linux (Ubuntu 20.04+, Debian, etc.)

---

## 📦 Installation

### Windows

1. **Download and extract** the project
2. **Open Command Prompt** in project folder
3. **Run installation script:**
```cmd
   install.bat
```
4. **Wait for completion** (~2-3 minutes)

### Linux/Mac

1. **Download and extract** the project
2. **Open Terminal** in project folder
3. **Make script executable and run:**
```bash
   chmod +x install.sh start.sh
   ./install.sh
```
4. **Wait for completion** (~2-3 minutes)

### Manual Installation

If scripts don't work:
```bash
# Install dependencies
npm install

# Copy config files
cp .env.example .env
cp config.json.example config.json
```

---

## ⚙️ Configuration

### Option 1: config.json (Recommended)

Edit `config.json` file:
```json
{
  "scraper": {
    "targetCount": 1000,           // Number of sellers to collect
    "searchWords": [               // Search terms
      "tişört",
      "ayakkabı",
      "telefon"
    ],
    "maxPagesPerTerm": 10,         // Max pages per search term
    "delayMin": 5000,              // Min delay (milliseconds)
    "delayMax": 8000               // Max delay (milliseconds)
  },
  "browser": {
    "headless": true,              // Run browser in background
    "windowWidth": 1920,
    "windowHeight": 1080
  },
  "output": {
    "excelFile": "trendyol_sellers.xlsx",
    "checkpointFile": "checkpoint.json"
  },
  "proxy": {
    "enabled": false,              // Enable proxy rotation
    "list": []                     // Proxy list (see below)
  }
}
```

### Option 2: .env file

Edit `.env` file:
```bash
TARGET_COUNT=1000
HEADLESS=true
DELAY_MIN=5000
DELAY_MAX=8000
USE_PROXY=false
EXCEL_FILE=trendyol_sellers.xlsx
```

### Configuration Tips

**For faster scraping:**
- Decrease delays: `delayMin: 3000, delayMax: 5000`
- Use proxies: `enabled: true`
- Risk: Higher chance of getting blocked

**For safer scraping:**
- Increase delays: `delayMin: 8000, delayMax: 12000`
- Disable proxies
- Lower target count

---

## 🚀 Usage

### Quick Start

**Windows:**
```cmd
start.bat
```

**Linux/Mac:**
```bash
./start.sh
```

### Advanced Usage

**Custom config:**
```bash
# Edit config.json first, then:
npm start
```

**Test mode (visible browser):**
```bash
# Set headless: false in config.json
npm start
```

**Stop scraping:**
- Press `Ctrl+C` (will save progress automatically)
- Resume later by running again

---

## 🔒 Proxy Setup (Optional)

To avoid rate limiting, you can use proxies:

### 1. Get Proxies

**Free options:**
- [FreeProxyList](https://free-proxy-list.net/)
- [ProxyScrape](https://proxyscrape.com/)
- [GeoNode](https://geonode.com/free-proxy-list)

**Paid options (more reliable):**
- Bright Data
- Oxylabs
- Smartproxy

### 2. Configure

Edit `config.json`:
```json
{
  "proxy": {
    "enabled": true,
    "list": [
      "http://proxy1.example.com:8080",
      "http://proxy2.example.com:8080",
      "http://proxy3.example.com:8080"
    ]
  }
}
```

Or via `.env`:
```bash
USE_PROXY=true
PROXY_LIST=http://proxy1:8080,http://proxy2:8080
```

### 3. Test Proxies

Run with `headless: false` to verify proxies work.

---

## 🔍 Troubleshooting

### Problem: CAPTCHA appears

**Solution:**
1. Set `headless: false` in config.json
2. Solve CAPTCHA manually
3. Script will continue automatically

### Problem: No data collected

**Possible causes:**
- Internet connection issues → Check connectivity
- Trendyol blocking → Enable proxies
- Wrong selectors → Check GitHub for updates

### Problem: Installation fails

**Solutions:**
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Update npm
npm install -g npm@latest
```

### Problem: Script crashes

**Solution:**
- Checkpoint file saves progress automatically
- Just run script again to resume
- Check `checkpoint.json` for last state

### Problem: Too slow

**Speed up options:**
1. Reduce delays in config
2. Use multiple proxies
3. Increase `maxPagesPerTerm`
4. Lower `targetCount` for testing

---

## 📚 How It Works

### Two-Phase System

**Phase 1: MerchantID Collection** (Fast)
```
Search "tişört" → Find products → Extract merchantIds
Search "ayakkabı" → Find products → Extract merchantIds
...
Result: 1000 unique merchantIds
```

**Phase 2: Seller Details** (Slow)
```
For each merchantId:
  Visit store page → Get real seller name → Extract data
Result: Complete seller information
```

### Why Two Phases?

- **Speed:** Phase 1 collects IDs quickly
- **Accuracy:** Phase 2 gets correct seller names
- **Efficiency:** No duplicate visits

### Example Flow
```
User searches: ["tişört", "ayakkabı"]

Phase 1 discovers:
- Product A by "Mavi" (merchantId: 123)
- Product B by "Mavi" (merchantId: 456) 
- Product C by "Nike" (merchantId: 789)

Phase 2 reveals:
- merchantId 123 → "Clothing Club" (sells Mavi products)
- merchantId 456 → "Fashion Store" (sells Mavi products)
- merchantId 789 → "Nike Official" (Nike itself)
```

---

## 📊 Output Format

### Excel File Structure

| Column | Description | Example                             |
|--------|-------------|-------------------------------------|
| **Sıra** | Row number | 1                                   |
| **Satıcı Adı** | Seller name | Clothing Club                       |
| **Merchant ID** | Unique seller ID | 923002                              |
| **Slug** | URL slug | clothing-club                       |
| **Mağaza URL** | Store URL | https://www.trendyol.com/magaza/... |
| **Son Güncelleme** | Last update | 2025-12-04 15:30                    |

### File Location

Default: `trendyol_sellers.xlsx` in project root

Change location in config:
```json
{
  "output": {
    "excelFile": "output/sellers_2025.xlsx"
  }
}
```

---

## ⚖️ Legal Notice

### Important Legal Information

This tool is provided **AS-IS** for **educational and research purposes only**.

**Users are responsible for:**
- ✅ Complying with [Trendyol Terms of Service](https://www.trendyol.com/kullanim-kosullari)
- ✅ Respecting Turkish Personal Data Protection Law (KVKK)
- ✅ Following applicable web scraping laws
- ✅ Not using data for harmful purposes
- ✅ Rate limiting to avoid server overload

**This tool is NOT for:**
- ❌ Commercial competitor analysis
- ❌ Harassment of sellers
- ❌ Spam or unauthorized contact
- ❌ Violation of privacy laws
- ❌ Any illegal activities

**Disclaimer:**
The author assumes **NO LIABILITY** for:
- Blocked accounts
- Legal issues
- Data misuse
- Server overload
- Any damages resulting from use

### Best Practices

1. **Be respectful:** Use reasonable delays
2. **Be transparent:** Identify yourself if contacted
3. **Be legal:** Follow all applicable laws
4. **Be ethical:** Don't harm others

---


---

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

## 🙏 Acknowledgments

- [Puppeteer](https://pptr.dev/) - Browser automation
- [SheetJS](https://sheetjs.com/) - Excel export
- Community contributors

---

## 📞 Support

- **Issues:** [GitHub Issues](https://github.com/yourusername/trendyol-seller-scraper/issues)
- **Discussions:** [GitHub Discussions](https://github.com/yourusername/trendyol-seller-scraper/discussions)

---

**⚠️ Remember:** This is an unofficial tool. Use responsibly and at your own risk.

**Made for personal use. Shared for educational purposes.**