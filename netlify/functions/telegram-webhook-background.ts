import { Config, Context } from '@netlify/functions';
import { getConfig } from '../../src/config.js';
import { processTelegramUpdate } from '../../src/pipeline.js';
import { TelegramUpdate } from '../../src/types.js';

export default async (req: Request, context: Context) => {
  // Faqat POST so'rovlarni qabul qilamiz
  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 });
  }

  const config = getConfig();

  // 1. Webhook Secret tekshiruvi
  const secretHeader = req.headers.get('x-telegram-bot-api-secret-token');
  if (secretHeader !== config.TELEGRAM_WEBHOOK_SECRET) {
    console.warn('Webhook secret mos kelmadi. So\'rov rad etildi.');
    return new Response('Unauthorized', { status: 403 });
  }

  // 2. Telegram Update obyektini o'qish
  let update: TelegramUpdate;
  try {
    const rawBody = await req.text();
    update = JSON.parse(rawBody);
  } catch (err: any) {
    console.error('Telegram so\'rovini parse qilishda xatolik:', err.message);
    return new Response('Bad Request', { status: 400 });
  }

  // Background function fonda ishni bajaradi
  try {
    console.log(`Telegram webhook update qabul qilindi (Update ID: ${update.update_id})`);
    await processTelegramUpdate(update);
  } catch (err: any) {
    console.error('Fonda xatolik yuz berdi:', err.message);
  }

  // Netlify background funksiyasi 202 Accepted qaytaradi
  return new Response('OK', { status: 202 });
};
