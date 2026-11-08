import { getConfig } from '../config.js';
import { Vacancy } from '../types.js';

export function buildInstagramCaption(vacancy: Vacancy): string {
  const config = getConfig();
  const lines: string[] = [];

  // Sarlavha
  lines.push(`💼 ${vacancy.title}`);
  if (vacancy.company) {
    lines.push(`🏢 Kompaniya: ${vacancy.company}`);
  }
  lines.push('');

  // Asosiy ma'lumotlar
  if (vacancy.salary) {
    lines.push(`💰 Maosh: ${vacancy.salary}`);
  }
  if (vacancy.location) {
    lines.push(`📍 Manzil: ${vacancy.location}`);
  }
  if (vacancy.schedule) {
    lines.push(`⏱ Grafik: ${vacancy.schedule}`);
  }

  // Aloqa ma'lumoti (agar ruxsat berilgan bo'lsa)
  if (config.INCLUDE_CONTACT_IN_CAPTION && vacancy.contact) {
    lines.push(`📞 Aloqa: ${vacancy.contact}`);
  }

  lines.push('');
  lines.push(`📲 Batafsil va boshqa yangi vakansiyalar Telegram kanalimizda:`);
  lines.push(`👉 @${config.CHANNEL_USERNAME}`);

  // Hashtaglar generatsiyasi
  const defaultTags = ['#vakansiya', '#ish', '#ishbor'];
  const dynamicTags: string[] = [];

  // Shahar bo'yicha
  if (vacancy.location) {
    const locLower = vacancy.location.toLowerCase();
    if (locLower.includes('toshkent') || locLower.includes('ташкент')) {
      dynamicTags.push('#toshkent');
    } else if (locLower.includes('samarqand') || locLower.includes('самарканд')) {
      dynamicTags.push('#samarqand');
    } else if (locLower.includes('remote') || locLower.includes('masofaviy')) {
      dynamicTags.push('#remoteish');
    }
  }

  // Lavozim/soha bo'yicha
  const titleLower = vacancy.title.toLowerCase();
  if (titleLower.includes('frontend') || titleLower.includes('backend') || titleLower.includes('developer') || titleLower.includes('dasturchi')) {
    dynamicTags.push('#itvakansiya', '#dasturlash');
  } else if (titleLower.includes('sotuv') || titleLower.includes('menejer') || titleLower.includes('продаж')) {
    dynamicTags.push('#sotuv', '#menejer');
  } else if (titleLower.includes('smm') || titleLower.includes('marketing') || titleLower.includes('target')) {
    dynamicTags.push('#marketing', '#smm');
  }

  // Extra tags
  if (vacancy.extraTags && vacancy.extraTags.length > 0) {
    for (const tag of vacancy.extraTags.slice(0, 3)) {
      const clean = tag.startsWith('#') ? tag : `#${tag}`;
      if (!dynamicTags.includes(clean)) {
        dynamicTags.push(clean);
      }
    }
  }

  const allTags = [...new Set([...defaultTags, ...dynamicTags])].slice(0, 8);
  lines.push('');
  lines.push(allTags.join(' '));

  return lines.join('\n');
}
