import { getStore } from '@netlify/blobs';
import { ProcessingRecord, ProcessingStatus } from '../types.js';

// Lokal testlar va fallback uchun in-memory kesh
const localMemoryRecords = new Map<string, ProcessingRecord>();
let localCachedToken: string | null = null;

function getVacanciesStore() {
  try {
    return getStore('vacancies');
  } catch {
    return null;
  }
}

function getTokensStore() {
  try {
    return getStore('tokens');
  } catch {
    return null;
  }
}

/**
 * ID bo'yicha yozuvni olish (DEDUP uchun)
 */
export async function getProcessingRecord(id: string): Promise<ProcessingRecord | null> {
  const store = getVacanciesStore();
  if (store) {
    try {
      const data = await store.get(id, { type: 'json' });
      return (data as ProcessingRecord) || null;
    } catch (err: any) {
      console.warn(`Blobs o'qishda xatolik: ${err.message}. Lokal xotiradan qidirilmoqda.`);
    }
  }

  return localMemoryRecords.get(id) || null;
}

/**
 * Yozuvni saqlash yoki yangilash
 */
export async function saveProcessingRecord(record: ProcessingRecord): Promise<void> {
  record.updatedAt = new Date().toISOString();
  localMemoryRecords.set(record.id, record);

  const store = getVacanciesStore();
  if (store) {
    try {
      await store.setJSON(record.id, record);
    } catch (err: any) {
      console.warn(`Blobs ga yozishda xatolik: ${err.message}. Ma'lumot faqat xotirada qoldi.`);
    }
  }
}

/**
 * Yozuv holatini (status) va qo'shimcha maydonlarini yangilash
 */
export async function updateRecordStatus(
  id: string,
  status: ProcessingStatus,
  extra?: Partial<ProcessingRecord>
): Promise<ProcessingRecord> {
  let record = await getProcessingRecord(id);

  if (!record) {
    const [chatId, messageId] = id.split('_');
    record = {
      id,
      chatId: chatId || '0',
      messageId: Number(messageId) || 0,
      status,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...extra,
    };
  } else {
    record.status = status;
    if (extra) {
      Object.assign(record, extra);
    }
    record.updatedAt = new Date().toISOString();
  }

  await saveProcessingRecord(record);
  return record;
}

/**
 * Yangilangan Instagram tokenni Blobs'da saqlash
 */
export async function saveInstagramToken(token: string): Promise<void> {
  localCachedToken = token;
  const store = getTokensStore();
  if (store) {
    try {
      await store.set('ig_access_token', token);
    } catch (err: any) {
      console.warn(`Tokenni Blobs'ga saqlashda xatolik: ${err.message}`);
    }
  }
}

/**
 * Blobs'dan yangilangan Instagram tokenni olish
 */
export async function getInstagramToken(): Promise<string | null> {
  const store = getTokensStore();
  if (store) {
    try {
      const token = await store.get('ig_access_token', { type: 'text' });
      if (token && token.trim().length > 0) {
        return token.trim();
      }
    } catch (err: any) {
      console.warn(`Tokenni Blobs'dan olishda xatolik: ${err.message}`);
    }
  }

  return localCachedToken;
}
