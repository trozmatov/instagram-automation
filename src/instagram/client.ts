import { getConfig, maskSecret } from '../config.js';
import { getInstagramToken } from '../storage/blobs.js';
import { InstagramPublishResult } from '../types.js';

export interface PublishItemInput {
  imageUrl: string;
  altText?: string;
}

export interface PublishPostOptions {
  items: PublishItemInput[];
  caption: string;
  onContainerCreated?: (containerId: string) => Promise<void>;
  existingContainerId?: string;
}

export class InstagramClient {
  private baseUrl: string;
  private apiVersion: string;
  private userId: string;

  constructor() {
    const config = getConfig();
    this.baseUrl = `https://${config.IG_API_HOST || 'graph.instagram.com'}`;
    this.apiVersion = config.IG_API_VERSION || 'v27.0';
    this.userId = config.IG_USER_ID;
  }

  /**
   * Amaldagi Instagram Access Tokenini olish (avval Blobs, so'ng env)
   */
  private async getValidToken(): Promise<string> {
    const blobsToken = await getInstagramToken();
    if (blobsToken && blobsToken.trim().length > 0) {
      return blobsToken.trim();
    }
    return getConfig().IG_ACCESS_TOKEN;
  }

  /**
   * Instagram Graph API ga so'rov yuboruvchi asosiy metod
   * Authorization: Bearer <token> header bilan yuboriladi
   */
  private async request<T = any>(
    path: string,
    options: {
      method?: 'GET' | 'POST';
      body?: Record<string, any>;
      token?: string;
    } = {}
  ): Promise<T> {
    const method = options.method || 'GET';
    const token = options.token || (await this.getValidToken());
    const url = `${this.baseUrl}/${this.apiVersion}/${path.replace(/^\//, '')}`;

    const headers: Record<string, string> = {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    };

    const fetchOptions: RequestInit = {
      method,
      headers,
    };

    if (bodyHasData(options.body)) {
      fetchOptions.body = JSON.stringify(options.body);
    }

    const response = await fetch(url, fetchOptions);
    const data = (await response.json()) as any;

    if (!response.ok || data.error) {
      const errorMsg = data?.error?.message || `Instagram API HTTP xatosi (${response.status})`;
      const errorType = data?.error?.type || 'ApiError';
      const errorCode = data?.error?.code || response.status;
      console.error(
        `Instagram API xatosi [${errorCode} - ${errorType}]: ${errorMsg}`
      );
      throw new Error(`[Instagram ${errorCode}] ${errorMsg}`);
    }

    return data as T;
  }

  /**
   * 24 soatlik nashr qilish limitini tekshirish
   * GET /<IG_ID>/content_publishing_limit
   */
  public async checkPublishingLimit(): Promise<{
    quotaUsage: number;
    quotaTotal: number;
    canPublish: boolean;
  }> {
    const config = getConfig();
    if (config.DRY_RUN) {
      console.log('[DRY_RUN] Limit tekshiruvi: 0/100 (simulyatsiya)');
      return { quotaUsage: 0, quotaTotal: 100, canPublish: true };
    }

    try {
      const res = await this.request<any>(`${this.userId}/content_publishing_limit`);
      const limitInfo = res?.data?.[0];
      const quotaUsage = limitInfo?.quota_usage ?? 0;
      const quotaTotal = limitInfo?.config?.quota_total ?? 100;

      const canPublish = quotaUsage < quotaTotal;
      return { quotaUsage, quotaTotal, canPublish };
    } catch (err: any) {
      console.warn(`Limitni tekshirishda xatolik: ${err.message}. Joylash jarayoni davom ettiriladi.`);
      return { quotaUsage: 0, quotaTotal: 100, canPublish: true };
    }
  }

  /**
   * Bitta rasm yoki Karusel uchun container yaratish
   */
  public async createMediaContainer(
    items: PublishItemInput[],
    caption: string
  ): Promise<string> {
    const config = getConfig();
    if (config.DRY_RUN) {
      const mockContainerId = `mock_container_${Date.now()}`;
      console.log(`[DRY_RUN] Container yaratildi (simulyatsiya): ${mockContainerId}`);
      return mockContainerId;
    }

    if (items.length === 0) {
      throw new Error('Container yaratish uchun kamida 1 ta rasm berilishi shart');
    }

    if (items.length === 1) {
      // Bitta rasm posti
      const item = items[0];
      const payload: Record<string, any> = {
        image_url: item.imageUrl,
        caption,
      };
      if (item.altText) {
        payload.alt_text = item.altText;
      }

      const res = await this.request<{ id: string }>(`${this.userId}/media`, {
        method: 'POST',
        body: payload,
      });

      return res.id;
    } else {
      // Karusel posti (2 - 20 ta rasm)
      console.log(`Karusel bolalari uchun ${items.length} ta item-container yaratilmoqda...`);
      const childrenIds: string[] = [];

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const childRes = await this.request<{ id: string }>(`${this.userId}/media`, {
          method: 'POST',
          body: {
            image_url: item.imageUrl,
            is_carousel_item: true,
          },
        });
        childrenIds.push(childRes.id);
      }

      // Karusel asosiy containerini yaratish
      console.log(`Karusel asosiy containerni yaratish (children: ${childrenIds.join(',')})...`);
      const carouselRes = await this.request<{ id: string }>(`${this.userId}/media`, {
        method: 'POST',
        body: {
          media_type: 'CAROUSEL',
          children: childrenIds.join(','),
          caption,
        },
      });

      return carouselRes.id;
    }
  }

  /**
   * Container holatini tekshirish (Polling: FINISHED bo'lguncha)
   * GET /<IG_CONTAINER_ID>?fields=status_code
   */
  public async waitForContainerReady(
    containerId: string,
    timeoutMs: number = 300000 // 5 daqiqa
  ): Promise<void> {
    const config = getConfig();
    if (config.DRY_RUN) {
      console.log(`[DRY_RUN] Container tayyorligi tekshiruvi: FINISHED (simulyatsiya)`);
      return;
    }

    const startTime = Date.now();
    let pollInterval = 3000; // 3 soniyadan boshlanadi

    while (Date.now() - startTime < timeoutMs) {
      const res = await this.request<{ status_code: string; id: string }>(
        `${containerId}?fields=status_code`
      );

      const status = res.status_code;
      console.log(`Container [${containerId}] holati: ${status}`);

      if (status === 'FINISHED') {
        return;
      }

      if (status === 'ERROR') {
        throw new Error(`Container [${containerId}] qayta ishlashda xatolik yuz berdi (ERROR)`);
      }

      if (status === 'EXPIRED') {
        throw new Error(`Container [${containerId}] muddati o'tib ketgan (EXPIRED)`);
      }

      if (status === 'PUBLISHED') {
        console.log(`Container [${containerId}] allaqachon chop etilgan (PUBLISHED)`);
        return;
      }

      // Kutilmoqda (IN_PROGRESS)
      await new Promise((r) => setTimeout(r, pollInterval));
      if (pollInterval < 15000) {
        pollInterval += 2000; // Intervalni asta-sekin oshirish (3s -> 5s -> 7s ... max 15s)
      }
    }

    throw new Error(`Container [${containerId}] belgilangan vaqt ichida tayyor bo'lmadi (Timeout)`);
  }

  /**
   * Containerni nashr qilish
   * POST /<IG_ID>/media_publish
   */
  public async publishContainer(containerId: string): Promise<string> {
    const config = getConfig();
    if (config.DRY_RUN) {
      const mockMediaId = `mock_media_${Date.now()}`;
      console.log(`[DRY_RUN] Post chop etildi (simulyatsiya): ${mockMediaId}`);
      return mockMediaId;
    }

    const res = await this.request<{ id: string }>(`${this.userId}/media_publish`, {
      method: 'POST',
      body: {
        creation_id: containerId,
      },
    });

    return res.id;
  }

  /**
   * To'liq nashr oqimi:
   * 1. Limit tekshirish
   * 2. Container yaratish (yoki mavjud container ID)
   * 3. Callback orqali Blobs'ga container ID ni saqlash
   * 4. FINISHED bo'lguncha kutish
   * 5. media_publish
   */
  public async publishPost(options: PublishPostOptions): Promise<InstagramPublishResult> {
    const { items, caption, onContainerCreated, existingContainerId } = options;

    try {
      // 1. Limit
      const limit = await this.checkPublishingLimit();
      if (!limit.canPublish) {
        throw new Error(
          `Instagram 24 soatlik nashr qilish kvotasi tugagan (${limit.quotaUsage}/${limit.quotaTotal})`
        );
      }

      // 2. Container yaratish
      let containerId = existingContainerId;
      if (!containerId) {
        containerId = await this.createMediaContainer(items, caption);
        if (onContainerCreated) {
          await onContainerCreated(containerId);
        }
      } else {
        console.log(`Mavjud container ID ishlatilmoqda: ${containerId}`);
      }

      // 3. Tayyor bo'lishini kutish
      await this.waitForContainerReady(containerId);

      // 4. Chop etish
      const mediaId = await this.publishContainer(containerId);

      return {
        success: true,
        containerId,
        mediaId,
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message,
      };
    }
  }

  /**
   * Long-lived Instagram tokenni yangilash
   * GET https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=<TOKEN>
   */
  public async refreshAccessToken(): Promise<{
    accessToken: string;
    expiresIn: number;
  }> {
    const currentToken = await this.getValidToken();
    const url = `${this.baseUrl}/refresh_access_token?grant_type=ig_refresh_token&access_token=${currentToken}`;

    const response = await fetch(url);
    const data = (await response.json()) as any;

    if (!response.ok || data.error) {
      const msg = data?.error?.message || `Tokenni yangilashda xatolik (${response.status})`;
      throw new Error(msg);
    }

    return {
      accessToken: data.access_token,
      expiresIn: data.expires_in,
    };
  }
}

function bodyHasData(body?: Record<string, any>): boolean {
  return !!body && Object.keys(body).length > 0;
}
