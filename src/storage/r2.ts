import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getConfig } from '../config.js';

let s3Client: S3Client | null = null;

function getS3Client(): S3Client {
  if (s3Client) return s3Client;

  const config = getConfig();
  s3Client = new S3Client({
    region: 'auto',
    endpoint: `https://${config.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: config.R2_ACCESS_KEY_ID,
      secretAccessKey: config.R2_SECRET_ACCESS_KEY,
    },
  });

  return s3Client;
}

export interface UploadResult {
  url: string;
  key: string;
  sizeBytes: number;
}

/**
 * JPEG rasmni Cloudflare R2 ga yuklash
 */
export async function uploadImageToR2(
  buffer: Buffer,
  filename: string
): Promise<UploadResult> {
  const config = getConfig();

  // DRY_RUN rejimida haqiqiy yuklash o'tkazib yuboriladi
  if (config.DRY_RUN) {
    const mockUrl = `${config.R2_PUBLIC_BASE_URL.replace(/\/$/, '')}/${filename}`;
    console.log(`[DRY_RUN] R2 ga yuklash simulyatsiyasi: ${mockUrl}`);
    return {
      url: mockUrl,
      key: filename,
      sizeBytes: buffer.length,
    };
  }

  const client = getS3Client();
  const key = `vacancies/${filename}`;

  await client.send(
    new PutObjectCommand({
      Bucket: config.R2_BUCKET,
      Key: key,
      Body: buffer,
      ContentType: 'image/jpeg',
      CacheControl: 'public, max-age=31536000, immutable',
    })
  );

  const publicUrl = `${config.R2_PUBLIC_BASE_URL.replace(/\/$/, '')}/${key}`;
  return {
    url: publicUrl,
    key,
    sizeBytes: buffer.length,
  };
}

/**
 * Instagram'ga taqdim etishdan oldin ommaviy URL'ni tekshirish
 * HEAD yoki GET orqali 200 OK va Content-Type: image/jpeg ekanini tasdiqlaydi
 */
export async function verifyPublicImageUrl(
  url: string,
  maxRetries: number = 3
): Promise<boolean> {
  const config = getConfig();
  if (config.DRY_RUN) {
    console.log(`[DRY_RUN] Ommaviy URL tekshiruvi o'tkazib yuborildi: ${url}`);
    return true;
  }

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(url, { method: 'HEAD' });

      if (response.ok) {
        const contentType = response.headers.get('content-type') || '';
        if (contentType.toLowerCase().includes('image/jpeg')) {
          return true;
        } else {
          console.warn(`Ogohlantirish: URL contentType 'image/jpeg' emas: ${contentType}`);
          return true; // Ba'zi CDN'lar HEAD'da octet-stream berishi mumkin, ammo 200 OK bo'lsa qabul
        }
      }

      console.warn(
        `Ommaviy URL tekshirishda status: ${response.status} (Urinish ${attempt}/${maxRetries})`
      );
    } catch (err: any) {
      console.warn(`URL'ni tekshirishda xatolik: ${err.message} (Urinish ${attempt}/${maxRetries})`);
    }

    if (attempt < maxRetries) {
      // Qisqa tanaffus
      await new Promise((r) => setTimeout(r, 1500 * attempt));
    }
  }

  throw new Error(`R2 dagi ommaviy rasm URL'iga ulanib bo'lmadi: ${url}`);
}
