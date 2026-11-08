import { processTelegramUpdate } from '../src/pipeline.js';
import { TelegramUpdate } from '../src/types.js';
import { sampleVacancies } from '../tests/fixtures/vacancies.js';

// Majburiy ravishda DRY_RUN rejimini yoqamiz
process.env.DRY_RUN = 'true';

// Agar ba'zi dummy env'lar bo'lmasa, test uchun default dummy'lar beramiz
process.env.TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '123456:dummy_bot_token';
process.env.TELEGRAM_WEBHOOK_SECRET = process.env.TELEGRAM_WEBHOOK_SECRET || 'dummy_secret';
process.env.TELEGRAM_CHANNEL_ID = process.env.TELEGRAM_CHANNEL_ID || '-100999999999';
process.env.ADMIN_CHAT_ID = process.env.ADMIN_CHAT_ID || '12345678';
process.env.IG_USER_ID = process.env.IG_USER_ID || '17841400000000000';
process.env.IG_ACCESS_TOKEN = process.env.IG_ACCESS_TOKEN || 'IGAA_dummy_token';
process.env.R2_ACCOUNT_ID = process.env.R2_ACCOUNT_ID || 'dummy_account_id';
process.env.R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID || 'dummy_key_id';
process.env.R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY || 'dummy_secret';
process.env.R2_BUCKET = process.env.R2_BUCKET || 'dummy_bucket';
process.env.R2_PUBLIC_BASE_URL = process.env.R2_PUBLIC_BASE_URL || 'https://pub-dummy.r2.dev';
process.env.LLM_API_KEY = process.env.LLM_API_KEY || 'dummy_key';

async function main() {
  console.log('=== DRY-RUN PIPELINE TEST (Simulyatsiya) ===\n');

  const chosenSample = sampleVacancies[0];
  console.log(`Sinov matni: "${chosenSample.name}"\n`);

  const mockUpdate: TelegramUpdate = {
    update_id: Math.floor(Math.random() * 1000000),
    channel_post: {
      message_id: Math.floor(Math.random() * 10000) + 1,
      chat: {
        id: Number(process.env.TELEGRAM_CHANNEL_ID),
        title: 'Test Vakansiya Kanali',
        type: 'channel',
      },
      date: Math.floor(Date.now() / 1000),
      text: chosenSample.text,
    },
  };

  console.log('1. Telegram update uzatilmoqda...');
  await processTelegramUpdate(mockUpdate);

  console.log('\n=== DRY-RUN SINOVI MUVAFFAQIYATLI YAKUNLANDI! ===');
}

main().catch((err) => {
  console.error('DRY-RUN da xatolik:', err);
  process.exit(1);
});
