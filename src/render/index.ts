import { RenderedSlide, Vacancy } from '../types.js';
import { renderVNodeToJpeg } from './engine.js';
import {
  renderCarouselClosingSlide,
  renderCarouselDetailsSlide,
  renderCarouselOverviewSlide,
  renderSingleSlide,
} from './templates.js';

export interface RenderVacancyOptions {
  chatId: string | number;
  messageId: number;
  channelUsername?: string;
}

export async function renderVacancy(
  vacancy: Vacancy,
  options: RenderVacancyOptions
): Promise<RenderedSlide[]> {
  const { chatId, messageId } = options;
  const channelUsername = options.channelUsername || 'vakansiyalar';

  const isCompact =
    vacancy.requirements.length <= 4 &&
    vacancy.responsibilities.length <= 2 &&
    vacancy.title.length < 60;

  const slides: RenderedSlide[] = [];

  // Alt text tayyorlash (Instagram talabi)
  const baseAltText = [
    vacancy.title,
    vacancy.company ? `kompaniyasi: ${vacancy.company}` : '',
    vacancy.salary ? `maosh: ${vacancy.salary}` : '',
    vacancy.location ? `joylashuv: ${vacancy.location}` : '',
  ]
    .filter(Boolean)
    .join(', ');

  if (isCompact) {
    // 1 ta to'liq slayd
    const vnode = renderSingleSlide({
      vacancy,
      slideIndex: 0,
      totalSlides: 1,
      channelUsername,
    });

    const buffer = await renderVNodeToJpeg(vnode);
    slides.push({
      index: 0,
      buffer,
      filename: `vacancy_${chatId}_${messageId}.jpg`,
      altText: baseAltText || 'Vakansiya e\'loni',
    });
  } else {
    // Karusel: 3 ta slayd (Bosh sahifa, Talablar/vazifalar, Aloqa)
    const totalSlides = 3;

    // 1-slayd: Overview
    const slide1VNode = renderCarouselOverviewSlide({
      vacancy,
      slideIndex: 0,
      totalSlides,
      channelUsername,
    });
    const slide1Buffer = await renderVNodeToJpeg(slide1VNode);
    slides.push({
      index: 0,
      buffer: slide1Buffer,
      filename: `vacancy_${chatId}_${messageId}_1.jpg`,
      altText: `${baseAltText} (1/${totalSlides} - Umumiy ma'lumot)`,
    });

    // 2-slayd: Talablar va vazifalar
    const slide2VNode = renderCarouselDetailsSlide({
      vacancy,
      slideIndex: 1,
      totalSlides,
      channelUsername,
    });
    const slide2Buffer = await renderVNodeToJpeg(slide2VNode);
    slides.push({
      index: 1,
      buffer: slide2Buffer,
      filename: `vacancy_${chatId}_${messageId}_2.jpg`,
      altText: `${vacancy.title} - Talablar va vazifalar (2/${totalSlides})`,
    });

    // 3-slayd: Bog'lanish
    const slide3VNode = renderCarouselClosingSlide({
      vacancy,
      slideIndex: 2,
      totalSlides,
      channelUsername,
    });
    const slide3Buffer = await renderVNodeToJpeg(slide3VNode);
    slides.push({
      index: 2,
      buffer: slide3Buffer,
      filename: `vacancy_${chatId}_${messageId}_3.jpg`,
      altText: `${vacancy.title} - Bog'lanish va ariza topshirish (3/${totalSlides})`,
    });
  }

  return slides;
}
