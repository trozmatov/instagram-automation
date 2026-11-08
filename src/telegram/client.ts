import { getConfig } from '../config.js';

export class TelegramClient {
  private botToken: string;
  private apiBase: string;

  constructor() {
    const config = getConfig();
    this.botToken = config.TELEGRAM_BOT_TOKEN;
    this.apiBase = `https://api.telegram.org/bot${this.botToken}`;
  }

  /**
   * Telegram API so'rov yuborish
   */
  private async request<T = any>(endpoint: string, payload: Record<string, any>): Promise<T> {
    const response = await fetch(`${this.apiBase}/${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = (await response.json()) as any;
    if (!response.ok || !data.ok) {
      const desc = data?.description || `Telegram API HTTP ${response.status}`;
      console.error(`Telegram API xatosi [${endpoint}]: ${desc}`);
      throw new Error(`Telegram API xatosi: ${desc}`);
    }

    return data.result as T;
  }

  /**
   * Oddiy matnli xabar yuborish
   */
  public async sendMessage(
    chatId: string | number,
    text: string,
    options?: {
      parseMode?: 'HTML' | 'Markdown' | 'MarkdownV2';
      replyMarkup?: any;
    }
  ): Promise<any> {
    return this.request('sendMessage', {
      chat_id: chatId,
      text,
      parse_mode: options?.parseMode || 'HTML',
      reply_markup: options?.replyMarkup,
    });
  }

  /**
   * Adminga xatolik haqida xabar berish
   */
  public async alertAdmin(
    errorMessage: string,
    context?: {
      chatId?: string | number;
      messageId?: number;
      step?: string;
    }
  ): Promise<void> {
    const config = getConfig();
    const adminChatId = config.ADMIN_CHAT_ID;
    if (!adminChatId) return;

    const ctxInfo = context
      ? `\n<b>Bosqich:</b> ${context.step || 'Noma\'lum'}\n<b>Xabar ID:</b> ${context.chatId}_${context.messageId}`
      : '';

    const text = `⚠️ <b>Instagram Avto-post xatoligi:</b>\n${errorMessage}${ctxInfo}`;

    try {
      await this.sendMessage(adminChatId, text);
    } catch (err: any) {
      console.error(`Adminga xato xabarini yuborishda muammo: ${err.message}`);
    }
  }

  /**
   * Adminga rasm va tasdiqlash inline tugmalarini yuborish (APPROVAL_MODE)
   */
  public async sendApprovalRequest(
    adminChatId: string | number,
    photoUrl: string,
    caption: string,
    recordId: string
  ): Promise<void> {
    const inlineKeyboard = {
      inline_keyboard: [
        [
          { text: '✅ Instagram\'ga joylash', callback_data: `approve_${recordId}` },
          { text: '❌ Rad etish', callback_data: `reject_${recordId}` },
        ],
      ],
    };

    await this.request('sendPhoto', {
      chat_id: adminChatId,
      photo: photoUrl,
      caption: `📸 <b>Instagram uchun post tayyor!</b>\n\n${caption.substring(0, 800)}...`,
      parse_mode: 'HTML',
      reply_markup: inlineKeyboard,
    });
  }

  /**
   * Callback query tugmasiga javob qaytarish
   */
  public async answerCallbackQuery(
    callbackQueryId: string,
    text?: string,
    showAlert: boolean = false
  ): Promise<void> {
    await this.request('answerCallbackQuery', {
      callback_query_id: callbackQueryId,
      text,
      show_alert: showAlert,
    });
  }

  /**
   * Webhook o'rnatish
   */
  public async setWebhook(
    url: string,
    secretToken: string,
    allowedUpdates: string[] = ['channel_post', 'callback_query']
  ): Promise<any> {
    return this.request('setWebhook', {
      url,
      secret_token: secretToken,
      allowed_updates: allowedUpdates,
    });
  }
}
