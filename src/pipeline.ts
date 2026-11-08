import { getConfig } from './config.js';
import { buildInstagramCaption } from './instagram/caption.js';
import { InstagramClient } from './instagram/client.js';
import { extractVacancy } from './parser/index.js';
import { renderVacancy } from './render/index.js';
import {
  getProcessingRecord,
  saveProcessingRecord,
  updateRecordStatus,
} from './storage/blobs.js';
import { uploadImageToR2, verifyPublicImageUrl } from './storage/r2.js';
import { TelegramClient } from './telegram/client.js';
import { ProcessingRecord, TelegramUpdate } from './types.js';

export async function processTelegramUpdate(update: TelegramUpdate): Promise<void> {
  const config = getConfig();
  const telegramClient = new TelegramClient();
  const instagramClient = new InstagramClient();

  // 1. ADMIN CALLBACK QUERY (APPROVAL_MODE tugmalari bosilganda)
  if (update.callback_query) {
    const cb = update.callback_query;
    const data = cb.data || '';
    const queryId = cb.id;

    if (data.startsWith('approve_')) {
      const recordId = data.replace('approve_', '');
      await telegramClient.answerCallbackQuery(queryId, 'Instagram\'ga joylash boshlandi...');

      const record = await getProcessingRecord(recordId);
      if (!record || !record.vacancy || !record.mediaUrls || record.mediaUrls.length === 0) {
        await telegramClient.sendMessage(
          cb.from.id,
          `❌ Xatolik: [${recordId}] bo'yicha ma'lumotlar topilmadi.`
        );
        return;
      }

      if (record.status === 'published') {
        await telegramClient.sendMessage(
          cb.from.id,
          `ℹ️ Bu post allaqachon Instagram'ga joylangan (Media ID: ${record.instagramMediaId}).`
        );
        return;
      }

      // Instagram'ga joylash
      try {
        const caption = buildInstagramCaption(record.vacancy);
        const items = record.mediaUrls.map((url) => ({ imageUrl: url }));

        const result = await instagramClient.publishPost({
          items,
          caption,
          existingContainerId: record.containerId,
          onContainerCreated: async (containerId) => {
            await updateRecordStatus(recordId, 'uploaded', { containerId });
          },
        });

        if (result.success && result.mediaId) {
          await updateRecordStatus(recordId, 'published', {
            instagramMediaId: result.mediaId,
          });
          await telegramClient.sendMessage(
            cb.from.id,
            `🎉 <b>Muvaffaqiyatli joylandi!</b>\nInstagram Media ID: <code>${result.mediaId}</code>`
          );
        } else {
          throw new Error(result.error || 'Noma\'lum xatolik');
        }
      } catch (err: any) {
        await updateRecordStatus(recordId, 'failed', { error: err.message });
        await telegramClient.alertAdmin(
          `Tasdiqlangan postni joylashda xatolik: ${err.message}`,
          { chatId: record.chatId, messageId: record.messageId, step: 'publish_approved' }
        );
      }
      return;
    }

    if (data.startsWith('reject_')) {
      const recordId = data.replace('reject_', '');
      await telegramClient.answerCallbackQuery(queryId, 'Post rad etildi');
      await updateRecordStatus(recordId, 'failed', { error: 'Admin tomonidan rad etildi' });
      await telegramClient.sendMessage(cb.from.id, `❌ Post [${recordId}] rad etildi.`);
      return;
    }

    return;
  }

  // 2. KANAL POSTLARI (channel_post)
  const post = update.channel_post;
  if (!post) {
    console.log('Update channel_post emas, e\'tiborsiz qoldirilmoqda.');
    return;
  }

  // Kanal ID tekshiruvi
  const expectedChannelId = config.TELEGRAM_CHANNEL_ID;
  if (String(post.chat.id) !== String(expectedChannelId)) {
    console.log(
      `Post belgilangan kanaldan emas (Kutilgan: ${expectedChannelId}, Kelgan: ${post.chat.id}). O'tkazib yuborildi.`
    );
    return;
  }

  // Matn tekshiruvi
  const rawText = post.text || post.caption;
  if (!rawText || rawText.trim().length === 0) {
    console.log('Postda matn mavjud emas. O\'tkazib yuborildi.');
    return;
  }

  const chatId = post.chat.id;
  const messageId = post.message_id;
  const recordId = `${chatId}_${messageId}`;

  // DEDUP: Avval qayta ishlanganmi?
  const existingRecord = await getProcessingRecord(recordId);
  if (existingRecord) {
    console.log(`[DEDUP] Post [${recordId}] allaqachon mavjud (Holat: ${existingRecord.status}). O'tkazib yuborildi.`);
    return;
  }

  // Boshlang'ich holatni yozish
  await updateRecordStatus(recordId, 'received');

  try {
    // 1-qadam: Matnni tuzilmaga ajratish (Parser)
    console.log(`[${recordId}] 1. Matn tahlil qilinmoqda...`);
    const vacancy = await extractVacancy(rawText);
    await updateRecordStatus(recordId, 'parsed', { vacancy });

    // 2-qadam: Rasm(lar) render qilish
    console.log(`[${recordId}] 2. Rasm generatsiyasi boshlandi...`);
    const slides = await renderVacancy(vacancy, {
      chatId,
      messageId,
      channelUsername: config.CHANNEL_USERNAME,
    });
    await updateRecordStatus(recordId, 'rendered');

    // 3-qadam: R2 ga yuklash va ommaviy URL'larni tekshirish
    console.log(`[${recordId}] 3. R2 ga ${slides.length} ta rasm yuklanmoqda...`);
    const mediaUrls: string[] = [];
    const publishItems: { imageUrl: string; altText: string }[] = [];

    for (const slide of slides) {
      const uploadRes = await uploadImageToR2(slide.buffer, slide.filename);
      await verifyPublicImageUrl(uploadRes.url);
      mediaUrls.push(uploadRes.url);
      publishItems.push({
        imageUrl: uploadRes.url,
        altText: slide.altText,
      });
    }

    await updateRecordStatus(recordId, 'uploaded', { mediaUrls });

    // Caption tayyorlash
    const caption = buildInstagramCaption(vacancy);

    // 4-qadam: APPROVAL_MODE tekshiruvi
    if (config.APPROVAL_MODE) {
      console.log(`[${recordId}] APPROVAL_MODE faol: Adminga rasm tasdiqlash uchun yuborilmoqda...`);
      await telegramClient.sendApprovalRequest(
        config.ADMIN_CHAT_ID,
        mediaUrls[0],
        caption,
        recordId
      );
      await updateRecordStatus(recordId, 'pending_approval');
      return;
    }

    // 5-qadam: Instagram'ga avtomatik joylash (eksponensial qayta urinish bilan)
    console.log(`[${recordId}] 4. Instagram'ga joylash boshlandi...`);
    await executePublishWithRetry(
      instagramClient,
      publishItems,
      caption,
      recordId
    );
  } catch (err: any) {
    console.error(`[${recordId}] Pipeline jarayonida xatolik:`, err.message);
    await updateRecordStatus(recordId, 'failed', { error: err.message });
    await telegramClient.alertAdmin(err.message, {
      chatId,
      messageId,
      step: 'pipeline_execution',
    });
  }
}

/**
 * Vaqtinchalik xatolarda eksponensial backoff bilan 3 martagacha qayta urinish
 */
async function executePublishWithRetry(
  instagramClient: InstagramClient,
  items: { imageUrl: string; altText: string }[],
  caption: string,
  recordId: string,
  maxRetries: number = 3
): Promise<void> {
  let attempt = 0;

  while (attempt < maxRetries) {
    attempt++;
    const record = await getProcessingRecord(recordId);

    const result = await instagramClient.publishPost({
      items,
      caption,
      existingContainerId: record?.containerId,
      onContainerCreated: async (containerId) => {
        await updateRecordStatus(recordId, 'uploaded', { containerId });
      },
    });

    if (result.success && result.mediaId) {
      console.log(`[${recordId}] Post Instagram'ga muvaffaqiyatli chop etildi (Media ID: ${result.mediaId})`);
      await updateRecordStatus(recordId, 'published', {
        instagramMediaId: result.mediaId,
      });
      return;
    }

    const errorMsg = result.error || 'Noma\'lum xatolik';
    console.warn(`[${recordId}] Joylashda xatolik (Urinish ${attempt}/${maxRetries}): ${errorMsg}`);

    // Agar xatolik doimiy bo'lsa (ruxsat, token, noto'g'ri parametr), qayta urinmaymiz
    if (
      errorMsg.includes('OAuthException') ||
      errorMsg.includes('Permissions error') ||
      errorMsg.includes('Invalid parameter') ||
      errorMsg.includes('kvotasi tugagan')
    ) {
      throw new Error(`Doimiy xatolik (qayta urinilmadi): ${errorMsg}`);
    }

    if (attempt < maxRetries) {
      const waitTime = Math.pow(2, attempt) * 2000; // 4s, 8s
      console.log(`[${recordId}] ${waitTime} ms dan so'ng qayta uriniladi...`);
      await new Promise((r) => setTimeout(r, waitTime));
    } else {
      throw new Error(`Instagram'ga joylash barcha ${maxRetries} urinishdan so'ng amalga oshmadi: ${errorMsg}`);
    }
  }
}
