# Telegram to Instagram Vacancy Auto-Publisher

Telegram kanalidagi vakansiya e'lonlarini avtomatik tarzda tahlil qilib, professional dizayndagi JPEG rasm(lar)ga aylantiradigan va Instagram professional akkauntiga joylaydigan to'liq **Serverless** tizim.

---

## ⚡ Asosiy Xususiyatlar

- **100% Serverless:** Netlify Functions v2 (Background Functions), server talab qilinmaydi.
- **Aqlli Tahlil (Parser):** Google Gemini 2.5 Flash (Structured JSON output) orqali vakansiya matnini aniq ajratish + Heuristic Regex fallback.
- **Tez va Sifatli Rasm Generatsiyasi:** `Satori` (JSX -> SVG) + `@resvg/resvg-js` (SVG -> PNG) + `sharp` (PNG -> JPEG q=90). Brauzer (Puppeteer/Playwright) talab qilinmaydi.
- **Slayd va Karusel:** Qisqa vakansiyalar uchun 1 ta to'liq slayd, uzun vakansiyalar uchun 3 ta slaydli Instagram Karuseli (1080x1350, 4:5 nisbat).
- **O'zbek Tili Qo'llab-quvvatlovi:** `fonts/` papkasidagi Noto Sans TTF shriftlari orqali Oʻ, Gʻ, tutuq belgilari (ʼ) va Kirill yozuvlari toza aks etadi.
- **Cloudflare R2 Saqlash:** S3-mos yuqori tezlikdagi ommaviy CDN ombori.
- **Dublikatdan Himoya (DEDUP):** Netlify Blobs orqali `chatId_messageId` bo'yicha qayta post qo'yishning oldi olinadi.
- **Instagram API with Instagram Login:** Facebook sahifasisiz, to'g'ridan-to'g'ri Instagram Graph API (v27.0).
- **Xavfsiz Token Boshqaruvi:** Long-lived tokenni har hafta yangilab turuvchi Scheduled funksiya (`refresh-token.ts`) va Blobs kesh.
- **Ixtiyoriy Tasdiqlash Rejimi (APPROVAL_MODE):** Adminga rasm va inline tugmalar ("Joylash" / "Rad etish") yuborish imkoniyati.
- **Xatolar Boshqaruvi:** Vaqtinchalik muammolarda 3 martagacha eksponensial backoff qayta urinish, kritik xatolarda Telegram orqali adminga ogohlantirish.

---

## 📁 Papka Tuzilmasi

```
instagram_vakansiya/
├── netlify/
│   └── functions/
│       ├── telegram-webhook-background.ts   # Telegram webhook (202 Accepted, 15 min bg)
│       └── refresh-token.ts                 # Scheduled funksiya (har hafta Instagram token yangilash)
├── src/
│   ├── config.ts                            # Zod bilan qat'iy env tekshiruvi va xavfsizlik
│   ├── types.ts                             # Barcha interfeys va modellar
│   ├── pipeline.ts                          # Asosiy boshqaruv oqimi
│   ├── parser/                              # Gemini LLM + Heuristic parser
│   ├── render/                              # Satori shablonlari, shriftlar, JPEG render
│   ├── storage/                             # Cloudflare R2 va Netlify Blobs
│   ├── instagram/                           # Instagram Graph API mijoz va caption generator
│   └── telegram/                            # Webhook xavfsizligi va admin xabarlari
├── scripts/
│   ├── test-render.ts                       # Lokal JPEG generatsiyasini sinash
│   ├── dry-run.ts                           # Butun pipeline simulyatsiyasi
│   ├── set-webhook.ts                       # Telegram webhook o'rnatish
│   └── check-token.ts                       # Instagram profil va tokenni tekshirish
├── tests/
│   └── fixtures/vacancies.ts                # 4 xil turdagi namunaviy vakansiyalar
├── fonts/                                   # Standart TTF shriftlar
├── docs/
│   └── instagram_content_publishing.md      # Instagram rasmiy qo'llanmasi
├── .env.example
├── netlify.toml
├── tsconfig.json
├── SETUP.md                                 # Bosqichma-bosqich o'rnatish qo'llanmasi
└── README.md
```

---

## 🚀 Ishga Tushirish va Skriptlar

### 1. Bog'liqliklarni o'rnatish
```bash
npm install
```

### 2. Lokal rasmlarni sinash
Telegram va Instagram hisoblari kerak emas:
```bash
npm run test:render
```
Generatsiya qilingan namunalar `output/` papkasiga JPEG shaklida saqlanadi.

### 3. To'liq pipeline simulyatsiyasi (DRY_RUN)
```bash
npm run test:webhook
```

### 4. TypeScript loyihani yig'ish (Build)
```bash
npm run build
```

---

## ⚙️ Sozlash va Deploy

To'liq sozlash bosqichlari uchun [SETUP.md](SETUP.md) fayliga qarang.
Unda quyidagilar batafsil keltirilgan:
1. Meta Developers ilovasi va 60 kunlik Instagram token olish
2. Telegram bot yaratish va kanalga admin qilish
3. Cloudflare R2 bucket va ommaviy URL sozlash
4. Netlify muhit o'zgaruvchilari
5. Webhookni bog'lash

---

## 📜 Litsenziya

MIT
