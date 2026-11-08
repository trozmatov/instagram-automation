import { GoogleGenAI, Type, Schema } from '@google/genai';
import { Vacancy } from '../types.js';

const vacancyJsonSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description: 'Vakansiya / lavozim nomi (masalan: Senior Frontend Developer, Sotuv bo\'yicha menejer)',
    },
    company: {
      type: Type.STRING,
      description: 'Kompaniya yoki korxona nomi, agar e\'londa bo\'lmasa null',
      nullable: true,
    },
    salary: {
      type: Type.STRING,
      description: 'Maosh miqdori (masalan: 10 000 000 so\'m, $1000 - $1500, Suhbat asosida), agar ko\'rsatilmagan bo\'lsa null',
      nullable: true,
    },
    location: {
      type: Type.STRING,
      description: 'Ish joyi yoki manzil (masalan: Toshkent, Chilonzor tumani, Remote / Masofaviy), agar yo\'q bo\'lsa null',
      nullable: true,
    },
    schedule: {
      type: Type.STRING,
      description: 'Ish grafigi yoki tartibi (masalan: To\'liq stavka, 09:00 - 18:00, Erkin grafik), agar yo\'q bo\'lsa null',
      nullable: true,
    },
    requirements: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Nomzodga qo\'yilgan talablar va malakalar ro\'yxati (qisqa, lo\'nda satrlar)',
    },
    responsibilities: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Vazifalar va majburiyatlar ro\'yxati',
    },
    contact: {
      type: Type.STRING,
      description: 'Ariza topshirish yoki bog\'lanish uchun aloqa (telefon raqami, telegram username, bot yoki havola)',
      nullable: true,
    },
    deadline: {
      type: Type.STRING,
      description: 'Arizalarni qabul qilishning oxirgi muddati, agar yo\'q bo\'lsa null',
      nullable: true,
    },
    extraTags: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Vakansiya sohasiga oid 3-5 ta kalit so\'z yoki hashtag (masalan: it, dasturlash, marketing)',
    },
  },
  required: ['title', 'requirements', 'responsibilities', 'extraTags'],
};

const SYSTEM_INSTRUCTION = `Siz professional HR va matn tahlilchisisiz.
Vazifangiz: Berilgan Telegram e'loni matnidan bo'sh ish o'rni (vakansiya) ma'lumotlarini ajratib olish va belgilangan JSON sxemaga mos ravishda qaytarish.
Qoidalar:
1. Matnda YO'Q bo'lgan ma'lumotni HECH QACHON o'zingizdan to'qimang. Agar biror maydon (masalan, maosh yoki kompaniya) matnda yo'q bo'lsa, uni qat'iy null qilib qoldiring.
2. O'zbek tilidagi lotin, kirill yoki ruscha aralash so'zlarni to'g'ri tushuning. Oʻ va Gʻ harflarini to'g'ri saqlang.
3. Talablar va vazifalar juda uzun bo'lsa, ularni ma'nosini buzmagan holda lo'nda punktlarga ajrating.`;

export async function parseVacancyWithGemini(
  rawText: string,
  apiKey: string,
  modelName: string = 'gemini-2.5-flash'
): Promise<Vacancy> {
  const ai = new GoogleGenAI({ apiKey });

  const response = await ai.models.generateContent({
    model: modelName,
    contents: [
      {
        role: 'user',
        parts: [{ text: `Quyidagi vakansiya e'lonini tahlil qiling va JSON formatida qaytaring:\n\n${rawText}` }],
      },
    ],
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: 'application/json',
      responseSchema: vacancyJsonSchema,
      temperature: 0.1,
    },
  });

  const responseText = response.text;
  if (!responseText) {
    throw new Error('Gemini modelidan bo\'sh javob qaytdi');
  }

  const parsed = JSON.parse(responseText) as Vacancy;
  return {
    title: parsed.title || 'Vakansiya',
    company: parsed.company || null,
    salary: parsed.salary || null,
    location: parsed.location || null,
    schedule: parsed.schedule || null,
    requirements: Array.isArray(parsed.requirements) ? parsed.requirements : [],
    responsibilities: Array.isArray(parsed.responsibilities) ? parsed.responsibilities : [],
    contact: parsed.contact || null,
    deadline: parsed.deadline || null,
    extraTags: Array.isArray(parsed.extraTags) ? parsed.extraTags : [],
  };
}

export async function parseVacancyWithOpenAI(
  rawText: string,
  apiKey: string,
  modelName: string = 'gpt-4o-mini'
): Promise<Vacancy> {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: modelName,
      messages: [
        { role: 'system', content: SYSTEM_INSTRUCTION },
        {
          role: 'user',
          content: `Vakansiya matnini quyidagi kalitlar bilan toza JSON shaklida qaytaring: title, company, salary, location, schedule, requirements[], responsibilities[], contact, deadline, extraTags[]. Matnda yo'q maydonlarga null qo'ying:\n\n${rawText}`,
        },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.1,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenAI API xatosi (${response.status}): ${errorText}`);
  }

  const data = (await response.json()) as any;
  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error('OpenAI modelidan bo\'sh javob qaytdi');
  }

  const parsed = JSON.parse(content) as Vacancy;
  return {
    title: parsed.title || 'Vakansiya',
    company: parsed.company || null,
    salary: parsed.salary || null,
    location: parsed.location || null,
    schedule: parsed.schedule || null,
    requirements: Array.isArray(parsed.requirements) ? parsed.requirements : [],
    responsibilities: Array.isArray(parsed.responsibilities) ? parsed.responsibilities : [],
    contact: parsed.contact || null,
    deadline: parsed.deadline || null,
    extraTags: Array.isArray(parsed.extraTags) ? parsed.extraTags : [],
  };
}
