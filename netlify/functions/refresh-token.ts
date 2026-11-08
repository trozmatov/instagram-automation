import { Config } from '@netlify/functions';
import { InstagramClient } from '../../src/instagram/client.js';
import { saveInstagramToken } from '../../src/storage/blobs.js';
import { TelegramClient } from '../../src/telegram/client.js';

export default async (req: Request) => {
  console.log('--- Scheduled Task: Instagram Access Token yangilanmoqda ---');

  const instagramClient = new InstagramClient();
  const telegramClient = new TelegramClient();

  try {
    const { accessToken, expiresIn } = await instagramClient.refreshAccessToken();

    // Yangi tokenni Netlify Blobs'da saqlash
    await saveInstagramToken(accessToken);

    const daysLeft = Math.floor(expiresIn / 86400);
    const msg = `✅ Instagram tokeni muvaffaqiyatli yangilandi! Yangi amal qilish muddati: ${daysLeft} kun.`;
    console.log(msg);

    return new Response(JSON.stringify({ success: true, expiresIn }), {
      headers: { 'Content-Type': 'application/json' },
      status: 200,
    });
  } catch (err: any) {
    const errorMsg = `Instagram tokenini avtomatik yangilashda xatolik: ${err.message}`;
    console.error(errorMsg);

    // Adminga xabar berish
    await telegramClient.alertAdmin(errorMsg, { step: 'refresh_token' });

    return new Response(JSON.stringify({ success: false, error: err.message }), {
      headers: { 'Content-Type': 'application/json' },
      status: 500,
    });
  }
};

export const config: Config = {
  // Har hafta dushanba kuni soat 03:00 da ishga tushadi
  schedule: '0 3 * * 1',
};
