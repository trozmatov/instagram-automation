import { getConfig } from '../src/config.js';
import { TelegramClient } from '../src/telegram/client.js';

async function main() {
  const webhookUrl = process.argv[2];
  if (!webhookUrl) {
    console.error('Xatolik: Webhook URL ko\'rsatilmadi!');
    console.log('Foydalanish: npx tsx scripts/set-webhook.ts https://your-site.netlify.app/.netlify/functions/telegram-webhook-background');
    process.exit(1);
  }

  const config = getConfig();
  const telegram = new TelegramClient();

  console.log(`Telegram webhook o'rnatilmoqda...`);
  console.log(`URL: ${webhookUrl}`);
  console.log(`Allowed updates: ["channel_post", "callback_query"]`);

  const result = await telegram.setWebhook(
    webhookUrl,
    config.TELEGRAM_WEBHOOK_SECRET,
    ['channel_post', 'callback_query']
  );

  console.log('✓ Webhook muvaffaqiyatli o\'rnatildi!');
  console.log('Natija:', result);
}

main().catch((err) => {
  console.error('Webhook o\'rnatishda xatolik:', err);
  process.exit(1);
});
