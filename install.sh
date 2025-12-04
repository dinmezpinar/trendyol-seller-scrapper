#!/bin/bash

echo "╔═══════════════════════════════════════════╗"
echo "║  Trendyol Seller Scraper Kurulum         ║"
echo "║  Linux/Mac Installation                   ║"
echo "╚═══════════════════════════════════════════╝"
echo ""

# Node.js kontrolü
if ! command -v node &> /dev/null; then
    echo "❌ Node.js bulunamadı!"
    echo "   Lütfen önce Node.js kurun: https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js bulundu: $(node -v)"
echo ""

# NPM paketlerini kur
echo "📦 Paketler kuruluyor..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Paket kurulumu başarısız!"
    exit 1
fi

echo ""
echo "✅ Paketler kuruldu!"
echo ""

# Config dosyalarını oluştur
if [ ! -f ".env" ]; then
    echo "📝 .env dosyası oluşturuluyor..."
    cp .env.example .env
    echo "✅ .env oluşturuldu"
fi

if [ ! -f "config.json" ]; then
    echo "📝 config.json oluşturuluyor..."
    cp config.json.example config.json
    echo "✅ config.json oluşturuldu"
fi

echo ""
echo "╔═══════════════════════════════════════════╗"
echo "║         KURULUM TAMAMLANDI! 🎉           ║"
echo "╚═══════════════════════════════════════════╝"
echo ""
echo "📋 Sonraki adımlar:"
echo "   1. config.json dosyasını düzenleyin"
echo "   2. ./start.sh ile başlatın"
echo ""
echo "Dökümanlar için: docs/ klasörüne bakın"
echo ""