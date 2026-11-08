import fs from 'node:fs/promises';
import path from 'node:path';

let regularFontData: Buffer | null = null;
let boldFontData: Buffer | null = null;

export async function loadFonts() {
  if (regularFontData && boldFontData) {
    return [
      {
        name: 'Noto Sans',
        data: regularFontData,
        weight: 400 as const,
        style: 'normal' as const,
      },
      {
        name: 'Noto Sans',
        data: boldFontData,
        weight: 700 as const,
        style: 'normal' as const,
      },
    ];
  }

  // Shrift fayllarini qidirish
  const fontDir = path.resolve(process.cwd(), 'fonts');
  const regularPath = path.join(fontDir, 'NotoSans-Regular.ttf');
  const boldPath = path.join(fontDir, 'NotoSans-Bold.ttf');

  try {
    const [reg, bold] = await Promise.all([
      fs.readFile(regularPath),
      fs.readFile(boldPath),
    ]);
    regularFontData = reg;
    boldFontData = bold;
  } catch (err: any) {
    console.error('Noto Sans shriftlarini yuklashda xatolik:', err.message);
    throw new Error('Shrift fayllari fonts/ papkasida topilmadi');
  }

  return [
    {
      name: 'Noto Sans',
      data: regularFontData,
      weight: 400 as const,
      style: 'normal' as const,
    },
    {
      name: 'Noto Sans',
      data: boldFontData,
      weight: 700 as const,
      style: 'normal' as const,
    },
  ];
}
