import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  // Telegram
  TELEGRAM_BOT_TOKEN: z.string().min(1, 'TELEGRAM_BOT_TOKEN kiritilishi shart'),
  TELEGRAM_WEBHOOK_SECRET: z.string().min(1, 'TELEGRAM_WEBHOOK_SECRET kiritilishi shart'),
  TELEGRAM_CHANNEL_ID: z.string().min(1, 'TELEGRAM_CHANNEL_ID kiritilishi shart'),
  ADMIN_CHAT_ID: z.string().min(1, 'ADMIN_CHAT_ID kiritilishi shart'),
  APPROVAL_MODE: z
    .string()
    .optional()
    .default('false')
    .transform((val) => val === 'true'),
  CHANNEL_USERNAME: z.string().optional().default('vakansiyalar'),

  // Instagram
  IG_USER_ID: z.string().min(1, 'IG_USER_ID kiritilishi shart'),
  IG_ACCESS_TOKEN: z.string().min(1, 'IG_ACCESS_TOKEN kiritilishi shart'),
  IG_API_HOST: z.string().optional().default('graph.instagram.com'),
  IG_API_VERSION: z.string().optional().default('v27.0'),

  // Cloudflare R2
  R2_ACCOUNT_ID: z.string().min(1, 'R2_ACCOUNT_ID kiritilishi shart'),
  R2_ACCESS_KEY_ID: z.string().min(1, 'R2_ACCESS_KEY_ID kiritilishi shart'),
  R2_SECRET_ACCESS_KEY: z.string().min(1, 'R2_SECRET_ACCESS_KEY kiritilishi shart'),
  R2_BUCKET: z.string().min(1, 'R2_BUCKET kiritilishi shart'),
  R2_PUBLIC_BASE_URL: z.string().url('R2_PUBLIC_BASE_URL to\'g\'ri URL bo\'lishi shart'),

  // LLM
  LLM_PROVIDER: z.enum(['gemini', 'openai']).optional().default('gemini'),
  LLM_API_KEY: z.string().min(1, 'LLM_API_KEY kiritilishi shart'),
  LLM_MODEL: z.string().optional().default('gemini-2.5-flash'),

  // Qo'shimcha
  INCLUDE_CONTACT_IN_CAPTION: z
    .string()
    .optional()
    .default('true')
    .transform((val) => val === 'true'),
  DRY_RUN: z
    .string()
    .optional()
    .default('false')
    .transform((val) => val === 'true'),
});

export type Config = z.infer<typeof envSchema>;

let cachedConfig: Config | null = null;

export function getConfig(): Config {
  if (cachedConfig) {
    return cachedConfig;
  }

  const result = envSchema.safeParse(process.env);

  if (!result.success) {
    const errorDetails = result.error.issues
      .map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`)
      .join('\n');
    console.error('Konfiguratsiya xatosi (env o\'zgaruvchilari yetarli emas):\n' + errorDetails);
    throw new Error('Noto\'g\'ri yoki to\'liq bo\'lmagan env konfiguratsiyasi');
  }

  cachedConfig = result.data;
  return cachedConfig;
}

/**
 * Loglarda maxfiy tokenlarni yashirish uchun yordamchi funksiya
 */
export function maskSecret(secret?: string | null): string {
  if (!secret) return '[EMPTY]';
  if (secret.length <= 8) return '****';
  return `${secret.substring(0, 4)}...${secret.substring(secret.length - 4)}`;
}
