@echo off
chcp 65001 >nul
echo ╔═══════════════════════════════════════════╗
echo ║  Trendyol Seller Scraper Kurulum         ║
echo ║  Windows Installation                     ║
echo ╚═══════════════════════════════════════════╝
echo.

REM Node.js kontrolü
where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js bulunamadı!
    echo    Lütfen önce Node.js kurun: https://nodejs.org/
    pause
    exit /b 1
)

echo ✅ Node.js bulundu
node -v
echo.

REM NPM paketlerini kur
echo 📦 Paketler kuruluyor...
call npm install

if %ERRORLEVEL% NEQ 0 (
    echo ❌ Paket kurulumu başarısız!
    pause
    exit /b 1
)

echo.
echo ✅ Paketler kuruldu!
echo.

REM Config dosyalarını oluştur
if not exist .env (
    echo 📝 .env dosyası oluşturuluyor...
    copy .env.example .env >nul
    echo ✅ .env oluşturuldu
)

if not exist config.json (
    echo 📝 config.json oluşturuluyor...
    copy config.json.example config.json >nul
    echo ✅ config.json oluşturuldu
)

echo.
echo ╔═══════════════════════════════════════════╗
echo ║         KURULUM TAMAMLANDI! 🎉           ║
echo ╚═══════════════════════════════════════════╝
echo.
echo 📋 Sonraki adımlar:
echo    1. config.json dosyasını düzenleyin
echo    2. start.bat ile başlatın
echo.
echo Dökümanlar için: docs\ klasörüne bakın
echo.
pause