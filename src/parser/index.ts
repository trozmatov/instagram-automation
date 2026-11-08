import { Vacancy } from '../types.js';
import { parseVacancyHeuristically } from './heuristic.js';
import { parseVacancyWithGemini, parseVacancyWithOpenAI } from './llm.js';

export interface ParserOptions {
  provider?: 'gemini' | 'openai';
  apiKey?: string;
  model?: string;
}

export async function extractVacancy(
  text: string,
  options?: ParserOptions
): Promise<Vacancy> {
  const provider = options?.provider || process.env.LLM_PROVIDER || 'gemini';
  const apiKey = options?.apiKey || process.env.LLM_API_KEY;
  const model = options?.model || process.env.LLM_MODEL;

  // Agar API kalit mavjud bo'lsa, LLM orqali tahlil qilamiz
  if (apiKey && apiKey.trim().length > 0) {
    try {
      if (provider === 'openai') {
        return await parseVacancyWithOpenAI(text, apiKey, model || 'gpt-4o-mini');
      } else {
        return await parseVacancyWithGemini(text, apiKey, model || 'gemini-2.5-flash');
      }
    } catch (err: any) {
      console.warn(
        `LLM parserida xatolik yuz berdi (${err.message}). Evristik (heuristic) zaxira parserga o'tilmoqda...`
      );
    }
  } else {
    console.info('LLM_API_KEY aniqlanmadi. Evristik (heuristic) zaxira parser ishlatilmoqda.');
  }

  // Zaxira: evristik parser
  return parseVacancyHeuristically(text);
}
