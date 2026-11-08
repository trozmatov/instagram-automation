import { Vacancy } from '../types.js';

export function parseVacancyHeuristically(rawText: string): Vacancy {
  const lines = rawText
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return {
      title: 'Vakansiya',
      company: null,
      salary: null,
      location: null,
      schedule: null,
      requirements: [],
      responsibilities: [],
      contact: null,
      deadline: null,
      extraTags: [],
    };
  }

  let title = '';
  let company: string | null = null;
  let salary: string | null = null;
  let location: string | null = null;
  let schedule: string | null = null;
  const requirements: string[] = [];
  const responsibilities: string[] = [];
  let contact: string | null = null;
  let deadline: string | null = null;
  const extraTags: string[] = [];

  // Qidiruv holatlari (section parser)
  type Section = 'none' | 'req' | 'resp';
  let currentSection: Section = 'none';

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lower = line.toLowerCase();

    // Sarlavhani topish (birinchi mos kelgan ma'noli qator)
    if (!title) {
      if (
        !lower.startsWith('#') &&
        !lower.includes('vakansiya') &&
        !lower.includes('ish e\'loni') &&
        !lower.includes('diqqat')
      ) {
        title = line.replace(/^[•\-\*#\s]+/, '').substring(0, 80);
        continue;
      } else if (lower.includes(':')) {
        const parts = line.split(':');
        if (parts[1]?.trim()) {
          title = parts[1].trim().substring(0, 80);
          continue;
        }
      }
    }

    // Lavozim maxsus ko'rsatilgan bo'lsa (Lavozim:, Ish o'rni:)
    if (lower.startsWith('lavozim:') || lower.startsWith('ish o\'rni:') || lower.startsWith('должность:')) {
      title = line.split(':')[1]?.trim().substring(0, 80) || title;
      continue;
    }

    // Kompaniya
    if (!company && (lower.startsWith('kompaniya:') || lower.startsWith('korxona:') || lower.startsWith('компания:'))) {
      company = line.split(':')[1]?.trim() || null;
      continue;
    }

    // Maosh
    if (!salary && (
      lower.startsWith('maosh:') ||
      lower.startsWith('oylik:') ||
      lower.startsWith('ish haqi:') ||
      lower.startsWith('zarplata:') ||
      lower.startsWith('зарплата:') ||
      lower.startsWith('з/п:')
    )) {
      salary = line.split(':')[1]?.trim() || null;
      continue;
    }

    // Manzil
    if (!location && (
      lower.startsWith('manzil:') ||
      lower.startsWith('joylashuv:') ||
      lower.startsWith('shahar:') ||
      lower.startsWith('локация:') ||
      lower.startsWith('адрес:')
    )) {
      location = line.split(':')[1]?.trim() || null;
      continue;
    }

    // Ish grafigi
    if (!schedule && (
      lower.startsWith('grafik:') ||
      lower.startsWith('ish grafigi:') ||
      lower.startsWith('ish vaqti:') ||
      lower.startsWith('график:')
    )) {
      schedule = line.split(':')[1]?.trim() || null;
      continue;
    }

    // Aloqa
    if (!contact && (
      lower.startsWith('aloqa:') ||
      lower.startsWith('murojaat:') ||
      lower.startsWith('telefon:') ||
      lower.startsWith('tel:') ||
      lower.startsWith('контакты:')
    )) {
      contact = line.substring(line.indexOf(':') + 1).trim();
      continue;
    }

    // Aloqa telefon yoki username bilan bo'lsa
    if (!contact && (line.includes('+998') || (line.includes('@') && !line.includes('http')))) {
      contact = line;
      continue;
    }

    // Muddat
    if (!deadline && (lower.startsWith('muddat:') || lower.startsWith('oxirgi muddat:') || lower.startsWith('дедлайн:'))) {
      deadline = line.split(':')[1]?.trim() || null;
      continue;
    }

    // Bo'limlar
    if (lower.includes('talab') || lower.includes('trebovaniya') || lower.includes('требования')) {
      currentSection = 'req';
      continue;
    }
    if (lower.includes('vazifa') || lower.includes('majburiyat') || lower.includes('obyazannosti') || lower.includes('обязанности')) {
      currentSection = 'resp';
      continue;
    }

    // Agar bo'lim ichida bullet bo'lsa
    const isBullet = /^[-•*–\d\.)]\s*/.test(line);
    const cleanedItem = line.replace(/^[-•*–\d\.)]\s*/, '').trim();

    if (currentSection === 'req' && (isBullet || cleanedItem.length > 3)) {
      if (requirements.length < 10) requirements.push(cleanedItem);
      continue;
    }

    if (currentSection === 'resp' && (isBullet || cleanedItem.length > 3)) {
      if (responsibilities.length < 10) responsibilities.push(cleanedItem);
      continue;
    }

    // Hashtaglar
    if (line.includes('#')) {
      const tags = line.match(/#[a-zA-Z0-9_a-zA-Zʻʼ]+/g);
      if (tags) {
        extraTags.push(...tags);
      }
    }
  }

  // Agar sarlavha hali ham topilmagan bo'lsa
  if (!title) {
    title = lines[0].replace(/^[•\-\*#\s]+/, '').substring(0, 80);
  }

  return {
    title: title || 'Bo\'sh ish o\'rni',
    company,
    salary,
    location,
    schedule,
    requirements,
    responsibilities,
    contact,
    deadline,
    extraTags: [...new Set(extraTags)],
  };
}
