import fs from 'node:fs/promises';
import path from 'node:path';
import { extractVacancy } from '../src/parser/index.js';
import { renderVacancy } from '../src/render/index.js';
import { sampleVacancies } from '../tests/fixtures/vacancies.js';

async function main() {
  console.log('--- TEST RENDER: Vakansiyalarni tahlil qilish va JPEG rasm generatsiyasi ---\n');

  const outputDir = path.resolve(process.cwd(), 'output');
  await fs.mkdir(outputDir, { recursive: true });

  for (let i = 0; i < sampleVacancies.length; i++) {
    const sample = sampleVacancies[i];
    console.log(`\n======================================================`);
    console.log(`[${i + 1}/${sampleVacancies.length}] Qayta ishlanmoqda: ${sample.name}`);
    console.log(`======================================================`);

    const startTime = Date.now();

    // 1. Matnni tahlil qilish (Parser)
    console.log('1. Matn tuzilmaga ajratilmoqda...');
    const vacancy = await extractVacancy(sample.text);
    console.log('   Natija:', JSON.stringify(vacancy, null, 2));

    // 2. Rasm generatsiyasi
    console.log('2. Rasm(lar) render qilinmoqda (1080x1350 JPEG)...');
    const slides = await renderVacancy(vacancy, {
      chatId: 'test_chat',
      messageId: i + 1,
      channelUsername: 'vakansiya_namuna',
    });

    console.log(`   Generatsiya qilingan slaydlar soni: ${slides.length}`);

    // 3. Diskka saqlash
    for (const slide of slides) {
      const filePath = path.join(outputDir, slide.filename);
      await fs.writeFile(filePath, slide.buffer);
      const sizeKb = (slide.buffer.length / 1024).toFixed(1);
      console.log(`   ✓ Saqlandi: output/${slide.filename} (${sizeKb} KB) | Alt: "${slide.altText}"`);
    }

    const elapsed = Date.now() - startTime;
    console.log(`   Tugatildi: ${elapsed} ms`);
  }

  console.log(`\nBarcha namunaviy rasmlar "output/" papkasiga muvaffaqiyatli saqlandi!`);
}

main().catch((err) => {
  console.error('Xatolik:', err);
  process.exit(1);
});
