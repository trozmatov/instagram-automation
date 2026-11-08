# To'liq O'rnatish va Sozlash Qo'llanmasi (SETUP.md)

Ushbu qo'llanmada Telegram kanalidagi vakansiyalarni avtomatik tarzda rasmga aylantirib, Instagram professional akkauntiga joylaydigan serverless tizimni sozlash va ishga tushirish qadam-baqadam tushuntiriladi.

---

## 1. META DEVELOPER (INSTAGRAM GRAPH API) SOZLASH

Tizim rasmiy **"Instagram API with Instagram Login"** (Facebook sahifasi talab etilmaydigan) usulidan foydalanadi.

### 1.1. Professional Instagram akkaunt
1. Instagram ilovasida profilingizga kiring.
2. **Settings (Sozlamalar) -> Account type and tools -> Switch to professional account** (Creator yoki Business) ni tanlang. Shaxsiy (personal) akkauntlarda API ishlamaydi.

### 1.2. Meta for Developers ilovasini yaratish
1. [Meta for Developers](https://developers.facebook.com/) portaliga kiring va tizimga kiring.
2. **My Apps -> Create App** tugmasini bosing.
3. Ilova turi sifatida **Other** yoki **Business** ni tanlang.
4. Ilovaga nom bering (masalan: `Vakansiya Publisher`) va ilovani yarating.

### 1.3. Instagram Login mahsulotini qo'shish
1. App Dashboard'da **Add product** bo'limidan **Instagram** (yoki *Instagram API with Instagram Login*) ni toping va **Set Up** ni bosing.
2. Chap menyuda: **Instagram -> API Setup with Instagram Login** bo'limiga o'ting.
3. Kerakli ruxsatlar (Permissions):
   - `instagram_business_basic`
   - `instagram_business_content_publish`
4. Test qilish uchun **User Token Generator** orqali o'z Instagram akkauntingizni qo'shing va birinchi qisqa muddatli tokenni oling.

### 1.4. Uzoq muddatli (60 kunlik) token olish
Qisqa muddatli tokenni 60 kunlik Long-Lived tokenga almashtirish uchun brauzerda quyidagi manzilni oching:
```
https://graph.instagram.com/access_token?grant_type=ig_exchange_token&client_secret={YOUR_APP_SECRET}&access_token={SHORT_LIVED_TOKEN}
```
Javobdagi `access_token` qiymatini `.env` dagi `IG_ACCESS_TOKEN` ga qo'ying.

### 1.5. Instagram User ID ni aniqlash
Token bilan quyidagi manzilga so'rov yuboring:
```bash
curl "https://graph.instagram.com/v27.0/me?fields=id,username&access_token={IG_ACCESS_TOKEN}"
```
Javobdagi `id` bu sizning `IG_USER_ID` ingiz.

> [!IMPORTANT]
> **PPA (Page Publishing Authorization) ogohlantirishi:**  
> Agar akkauntingiz Facebook sahifasi orqali boshqarilsa va Meta tomonidan sahifada PPA talab qilinsa, sahifa egasi PPA tasdiqidan o'tmaguncha API post qo'yishga ruxsat bermaydi. Shuning uchun mustaqil Instagram Login variantini ishlatish tavsiya etiladi.

---

## 2. TELEGRAM BOT VA KANALNI SOZLASH

### 2.1. Bot yaratish
1. Telegram'da [@BotFather](https://t.me/BotFather) ga kiring.
2. `/newbot` buyrug'ini yuboring va ko'rsatmalarga amal qilib yangi bot yarating.
3. Olingan `HTTP API Token` ni `.env` dagi `TELEGRAM_BOT_TOKEN` maydoniga yozing.

### 2.2. Botni kanalga Admin qilish
1. E'lonlar chiqadigan Telegram kanalingizga kiring.
2. **Channel Settings -> Administrators -> Add Administrator** orqali yangi botingizni qidiring va qo'shing.
3. Botga kamida **Post Messages** huquqini bering.

### 2.3. Kanal ID va Admin ID ni aniqlash
- **ADMIN_CHAT_ID:** [@userinfobot](https://t.me/userinfobot) ga `/start` yozib, o'zingizning shaxsiy Telegram ID raqamingizni oling.
- **TELEGRAM_CHANNEL_ID:** Kanaldan bitta xabarni [@userinfobot](https://t.me/userinfobot) ga forward qiling yoki kanal ID sini oling (masalan, `-1001234567890`).

### 2.4. Maxfiy token (Secret)
`TELEGRAM_WEBHOOK_SECRET` uchun ixtiyoriy 32-64 belgili tasodifiy satr o'ylab toping (A-Z, a-z, 0-9, _, -).

---

## 3. CLOUDFLARE R2 SAQLASH XIZMATINI SOZLASH

Instagram API rasmni ommaviy URL orqali Meta serverlariga yuklab oladi. Buning uchun S3 mos keluvchi Cloudflare R2 ishlatiladi.

1. [Cloudflare Dashboard](https://dash.cloudflare.com/) ga kiring.
2. **R2 Object Storage -> Overview -> Create bucket** ni bosing.
   - Bucket nomi: `vakansiya-images` (yoki ixtiyoriy nom).
   - Joylashuvi: Automatic.
3. Bucket yaratilgach, uning **Settings** bo'limiga o'ting:
   - **Public Access** bo'limini toping.
   - **R2.dev Subdomain** ni yoqing (yoki o'zingizning Custom Domeningizni bog'lang).
   - Ommaviy manzil ko'rinishi: `https://pub-xxxxxxxxxx.r2.dev`. Bu sizning `R2_PUBLIC_BASE_URL` ingiz.
4. R2 API Token olish:
   - R2 bosh sahifasiga qaytib, o'ng tomonda **Manage R2 API Tokens** ni bosing.
   - **Create API Token** -> Ruxsat: **Object Read & Write**.
   - Yaratilganidan so'ng quyidagilarni nusxalang:
     - `Account ID` -> `R2_ACCOUNT_ID`
     - `Access Key ID` -> `R2_ACCESS_KEY_ID`
     - `Secret Access Key` -> `R2_SECRET_ACCESS_KEY`

---

## 4. GEMINI API KALITI (PARSER UCHUN)

Vakansiya matnlarini qat'iy JSON sxema bo'yicha ajratish uchun Google Gemini 2.5 Flash ishlatiladi:
1. [Google AI Studio](https://aistudio.google.com/) sahifasiga kiring.
2. **Get API Key** tugmasini bosing va yangi kalit yarating.
3. Kalitni `LLM_API_KEY` ga kiriting (`LLM_PROVIDER="gemini"`).

---

## 5. NETLIFY'GA DEPLOY QILISH

Loyiha serverless Netlify Functions v2 arxitekturasida ishlaydi.

### 5.1. GitHub Repozitoriy
```bash
git init
git add .
git commit -m "feat: initial commit"
git branch -M main
git remote add origin https://github.com/{username}/{repo}.git
git push -u origin main
```

### 5.2. Netlify loyihasini ulash
1. [Netlify](https://app.netlify.com/) ga kiring -> **Add new site -> Import an existing project -> GitHub**.
2. Repozitoriyingizni tanlang.
3. Build sozlamalari (`netlify.toml` dan avtomatik olinadi):
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Functions directory: `netlify/functions`
4. **Site configuration -> Environment variables** bo'limiga o'ting va quyidagi barcha o'zgaruvchilarni kiriting:
   - `TELEGRAM_BOT_TOKEN`
   - `TELEGRAM_WEBHOOK_SECRET`
   - `TELEGRAM_CHANNEL_ID`
   - `ADMIN_CHAT_ID`
   - `APPROVAL_MODE` (`false` yoki `true`)
   - `CHANNEL_USERNAME`
   - `IG_USER_ID`
   - `IG_ACCESS_TOKEN`
   - `IG_API_HOST` (`graph.instagram.com`)
   - `IG_API_VERSION` (`v27.0`)
   - `R2_ACCOUNT_ID`
   - `R2_ACCESS_KEY_ID`
   - `R2_SECRET_ACCESS_KEY`
   - `R2_BUCKET`
   - `R2_PUBLIC_BASE_URL`
   - `LLM_PROVIDER` (`gemini`)
   - `LLM_API_KEY`
   - `LLM_MODEL` (`gemini-2.5-flash`)
   - `INCLUDE_CONTACT_IN_CAPTION` (`true`)
   - `DRY_RUN` (`false`)
5. **Deploy Site** tugmasini bosing.

Deploy muvaffaqiyatli yakunlangach, saytingiz URL manzilini olasiz (masalan: `https://vakansiya-publisher.netlify.app`).

---

## 6. TELEGRAM WEBHOOK'NI O'RNATISH

Deploy tugagach, Telegram botingizga webhook URL manzilini bir marta bog'lashingiz kerak:

Lokal terminalda quyidagi buyruqni bajaring:
```bash
npx tsx scripts/set-webhook.ts https://vakansiya-publisher.netlify.app/.netlify/functions/telegram-webhook-background
```

Webhook holatini tekshirish:
```bash
curl "https://api.telegram.org/bot<TELEGRAM_BOT_TOKEN>/getWebhookInfo"
```

Endi har safar kanalingizga vakansiya e'loni joylanganda, tizim avtomatik ravishda uni rasmga aylantirib, Instagram'ga chop etadi!

---

## 7. LOKAL SINOV VA ISHLAB CHIQISH

### 7.1. Test Render (Lokal JPEG generatsiyasi)
Telegram yoki Instagram akkauntisiz rasmlarni lokal tekshirish:
```bash
npm run test:render
```
Generatsiya qilingan 1080x1350 JPEG rasmlar `output/` papkasiga saqlanadi.

### 7.2. Dry-Run Simulyatsiyasi
Butun pipeline oqimini xavfsiz simulyatsiya qilish:
```bash
npm run test:webhook
```

### 7.3. Lokal Webhook Tunnel (ngrok yoki cloudflared)
Lokalda `netlify dev` orqali Telegram webhookni sinash:
1. Netlify dev ni ishga tushiring:
   ```bash
   npx netlify dev
   ```
2. Yangi terminalda tunnellarni oching (masalan, ngrok):
   ```bash
   ngrok http 8888
   ```
3. Olingan ngrok URL ni webhook qilib o'rnating:
   ```bash
   npx tsx scripts/set-webhook.ts https://xxxx.ngrok-free.app/.netlify/functions/telegram-webhook-background
   ```
