import { Vacancy } from '../types.js';

export interface SlideTemplateData {
  vacancy: Vacancy;
  slideIndex: number;
  totalSlides: number;
  channelUsername: string;
}

// Yordamchi element yaratuvchi (VNode builder)
export function h(type: string, props: Record<string, any> = {}, ...children: any[]): any {
  const finalStyle = {
    ...(type === 'div' ? { display: 'flex' } : {}),
    ...(props.style || {}),
  };

  return {
    type,
    props: {
      ...props,
      style: finalStyle,
      children: children.flat().filter((c) => c !== null && c !== undefined && c !== false),
    },
  };
}

/**
 * 1. Bitta to'liq slayd (Single Post - qisqa vakansiyalar uchun)
 */
export function renderSingleSlide(data: SlideTemplateData) {
  const { vacancy, channelUsername } = data;

  return h(
    'div',
    {
      style: {
        width: '1080px',
        height: '1350px',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#0F172A',
        color: '#F8FAFC',
        fontFamily: 'Noto Sans',
        padding: '60px',
        boxSizing: 'border-box',
        justifyContent: 'space-between',
        position: 'relative',
      },
    },
    // Yuqori qism (Header & Badge)
    h(
      'div',
      { style: { display: 'flex', flexDirection: 'column', width: '100%' } },
      h(
        'div',
        {
          style: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '32px',
          },
        },
        h(
          'div',
          {
            style: {
              display: 'flex',
              alignItems: 'center',
              backgroundColor: '#38BDF8',
              color: '#0F172A',
              padding: '8px 20px',
              borderRadius: '9999px',
              fontSize: '22px',
              fontWeight: 700,
            },
          },
          'BO\'SH ISH O\'RNI'
        ),
        h(
          'div',
          {
            style: {
              display: 'flex',
              color: '#94A3B8',
              fontSize: '24px',
              fontWeight: 700,
            },
          },
          `@${channelUsername}`
        )
      ),

      // Lavozim va kompaniya
      h(
        'div',
        {
          style: {
            display: 'flex',
            flexDirection: 'column',
            marginBottom: '32px',
          },
        },
        h(
          'div',
          {
            style: {
              fontSize: '52px',
              fontWeight: 700,
              lineHeight: 1.15,
              color: '#FFFFFF',
              marginBottom: vacancy.company ? '12px' : '0px',
            },
          },
          vacancy.title
        ),
        vacancy.company
          ? h(
              'div',
              {
                style: {
                  fontSize: '32px',
                  fontWeight: 400,
                  color: '#38BDF8',
                },
              },
              vacancy.company
            )
          : null
      ),

      // Maosh va asosiy shartlar (Kartochkalar)
      h(
        'div',
        {
          style: {
            display: 'flex',
            flexWrap: 'wrap',
            gap: '16px',
            marginBottom: '36px',
          },
        },
        vacancy.salary
          ? h(
              'div',
              {
                style: {
                  display: 'flex',
                  backgroundColor: '#1E293B',
                  border: '2px solid #10B981',
                  borderRadius: '16px',
                  padding: '16px 24px',
                  alignItems: 'center',
                },
              },
              h(
                'span',
                { style: { color: '#10B981', fontSize: '26px', fontWeight: 700 } },
                `Maosh: ${vacancy.salary}`
              )
            )
          : null,
        vacancy.location
          ? h(
              'div',
              {
                style: {
                  display: 'flex',
                  backgroundColor: '#1E293B',
                  border: '1px solid #334155',
                  borderRadius: '16px',
                  padding: '16px 24px',
                  alignItems: 'center',
                },
              },
              h(
                'span',
                { style: { color: '#E2E8F0', fontSize: '24px' } },
                `Manzil: ${vacancy.location}`
              )
            )
          : null,
        vacancy.schedule
          ? h(
              'div',
              {
                style: {
                  display: 'flex',
                  backgroundColor: '#1E293B',
                  border: '1px solid #334155',
                  borderRadius: '16px',
                  padding: '16px 24px',
                  alignItems: 'center',
                },
              },
              h(
                'span',
                { style: { color: '#E2E8F0', fontSize: '24px' } },
                `Grafik: ${vacancy.schedule}`
              )
            )
          : null
      )
    ),

    // O'rta qism: Talablar yoki Vazifalar
    h(
      'div',
      {
        style: {
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: '#1E293B',
          borderRadius: '24px',
          padding: '36px',
          border: '1px solid #334155',
          flex: 1,
          marginBottom: '36px',
          overflow: 'hidden',
        },
      },
      vacancy.requirements.length > 0
        ? h(
            'div',
            { style: { display: 'flex', flexDirection: 'column', width: '100%' } },
            h(
              'div',
              {
                style: {
                  fontSize: '26px',
                  fontWeight: 700,
                  color: '#38BDF8',
                  marginBottom: '16px',
                },
              },
              'TALABLAR:'
            ),
            h(
              'div',
              { style: { display: 'flex', flexDirection: 'column', gap: '12px' } },
              ...vacancy.requirements.slice(0, 5).map((req) =>
                h(
                  'div',
                  {
                    style: {
                      display: 'flex',
                      fontSize: '22px',
                      color: '#F1F5F9',
                      lineHeight: 1.35,
                    },
                  },
                  `• ${req}`
                )
              )
            )
          )
        : null,

      vacancy.responsibilities.length > 0 && vacancy.requirements.length <= 3
        ? h(
            'div',
            {
              style: {
                display: 'flex',
                flexDirection: 'column',
                width: '100%',
                marginTop: '24px',
              },
            },
            h(
              'div',
              {
                style: {
                  fontSize: '26px',
                  fontWeight: 700,
                  color: '#818CF8',
                  marginBottom: '16px',
                },
              },
              'VAZIFALAR:'
            ),
            h(
              'div',
              { style: { display: 'flex', flexDirection: 'column', gap: '12px' } },
              ...vacancy.responsibilities.slice(0, 3).map((resp) =>
                h(
                  'div',
                  {
                    style: {
                      display: 'flex',
                      fontSize: '22px',
                      color: '#F1F5F9',
                      lineHeight: 1.35,
                    },
                  },
                  `• ${resp}`
                )
              )
            )
          )
        : null
    ),

    // Pastki qism: Aloqa va Footer
    h(
      'div',
      {
        style: {
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          backgroundColor: '#0284C7',
          padding: '24px 36px',
          borderRadius: '20px',
        },
      },
      h(
        'div',
        { style: { display: 'flex', flexDirection: 'column' } },
        h(
          'span',
          { style: { fontSize: '18px', color: '#BAE6FD', fontWeight: 700 } },
          'MUROJAAT UCHUN:'
        ),
        h(
          'span',
          { style: { fontSize: '26px', color: '#FFFFFF', fontWeight: 700 } },
          vacancy.contact || `@${channelUsername}`
        )
      ),
      h(
        'div',
        {
          style: {
            display: 'flex',
            backgroundColor: '#FFFFFF',
            color: '#0284C7',
            padding: '12px 24px',
            borderRadius: '12px',
            fontSize: '20px',
            fontWeight: 700,
          },
        },
        'Telegramda ko\'rish'
      )
    )
  );
}

/**
 * 2. Karusel - 1-slayd: Bosh sahifa (Overview)
 */
export function renderCarouselOverviewSlide(data: SlideTemplateData) {
  const { vacancy, slideIndex, totalSlides, channelUsername } = data;

  return h(
    'div',
    {
      style: {
        width: '1080px',
        height: '1350px',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#0F172A',
        color: '#F8FAFC',
        fontFamily: 'Noto Sans',
        padding: '60px',
        boxSizing: 'border-box',
        justifyContent: 'space-between',
      },
    },
    // Top bar
    h(
      'div',
      { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } },
      h(
        'div',
        {
          style: {
            display: 'flex',
            backgroundColor: '#38BDF8',
            color: '#0F172A',
            padding: '8px 20px',
            borderRadius: '9999px',
            fontSize: '22px',
            fontWeight: 700,
          },
        },
        'VAKANSIYA'
      ),
      h(
        'div',
        {
          style: {
            display: 'flex',
            backgroundColor: '#1E293B',
            color: '#E2E8F0',
            padding: '8px 18px',
            borderRadius: '9999px',
            fontSize: '20px',
            fontWeight: 700,
          },
        },
        `${slideIndex + 1} / ${totalSlides}`
      )
    ),

    // Markaziy asosiy axborot
    h(
      'div',
      {
        style: {
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: '24px',
          my: 'auto',
        },
      },
      vacancy.company
        ? h(
            'div',
            {
              style: {
                display: 'flex',
                fontSize: '36px',
                fontWeight: 700,
                color: '#38BDF8',
                textTransform: 'uppercase',
                letterSpacing: '1px',
              },
            },
            vacancy.company
          )
        : null,
      h(
        'div',
        {
          style: {
            display: 'flex',
            fontSize: '60px',
            fontWeight: 700,
            lineHeight: 1.15,
            color: '#FFFFFF',
          },
        },
        vacancy.title
      ),

      // Maosh
      vacancy.salary
        ? h(
            'div',
            {
              style: {
                display: 'flex',
                flexDirection: 'column',
                backgroundColor: '#1E293B',
                border: '2px solid #10B981',
                borderRadius: '20px',
                padding: '24px 32px',
                width: '100%',
                boxSizing: 'border-box',
                marginTop: '16px',
              },
            },
            h('span', { style: { color: '#94A3B8', fontSize: '20px', marginBottom: '8px' } }, 'TAKLIF ETILAYOTGAN MAOSH:'),
            h('span', { style: { color: '#10B981', fontSize: '38px', fontWeight: 700 } }, vacancy.salary)
          )
        : null,

      // Qolgan detallar (Location & Schedule)
      h(
        'div',
        {
          style: {
            display: 'flex',
            gap: '16px',
            width: '100%',
            marginTop: '8px',
          },
        },
        vacancy.location
          ? h(
              'div',
              {
                style: {
                  display: 'flex',
                  flex: 1,
                  backgroundColor: '#1E293B',
                  border: '1px solid #334155',
                  borderRadius: '16px',
                  padding: '20px',
                  flexDirection: 'column',
                },
              },
              h('span', { style: { color: '#94A3B8', fontSize: '18px', marginBottom: '6px' } }, 'JOYRASHUV:'),
              h('span', { style: { color: '#F1F5F9', fontSize: '24px', fontWeight: 700 } }, vacancy.location)
            )
          : null,
        vacancy.schedule
          ? h(
              'div',
              {
                style: {
                  display: 'flex',
                  flex: 1,
                  backgroundColor: '#1E293B',
                  border: '1px solid #334155',
                  borderRadius: '16px',
                  padding: '20px',
                  flexDirection: 'column',
                },
              },
              h('span', { style: { color: '#94A3B8', fontSize: '18px', marginBottom: '6px' } }, 'ISH GRAFIGI:'),
              h('span', { style: { color: '#F1F5F9', fontSize: '24px', fontWeight: 700 } }, vacancy.schedule)
            )
          : null
      )
    ),

    // Bottom action hint
    h(
      'div',
      {
        style: {
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderTop: '1px solid #334155',
          paddingTop: '28px',
          width: '100%',
        },
      },
      h('span', { style: { color: '#94A3B8', fontSize: '22px' } }, `@${channelUsername}`),
      h(
        'div',
        {
          style: {
            display: 'flex',
            alignItems: 'center',
            color: '#38BDF8',
            fontSize: '22px',
            fontWeight: 700,
          },
        },
        'Talablar va batafsil ➔'
      )
    )
  );
}

/**
 * 3. Karusel - 2-slayd: Talablar va Majburiyatlar
 */
export function renderCarouselDetailsSlide(data: SlideTemplateData) {
  const { vacancy, slideIndex, totalSlides, channelUsername } = data;

  return h(
    'div',
    {
      style: {
        width: '1080px',
        height: '1350px',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#0F172A',
        color: '#F8FAFC',
        fontFamily: 'Noto Sans',
        padding: '60px',
        boxSizing: 'border-box',
        justifyContent: 'space-between',
      },
    },
    // Top
    h(
      'div',
      { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } },
      h(
        'div',
        {
          style: {
            display: 'flex',
            fontSize: '32px',
            fontWeight: 700,
            color: '#FFFFFF',
          },
        },
        vacancy.title.length > 40 ? vacancy.title.substring(0, 37) + '...' : vacancy.title
      ),
      h(
        'div',
        {
          style: {
            display: 'flex',
            backgroundColor: '#1E293B',
            color: '#E2E8F0',
            padding: '8px 18px',
            borderRadius: '9999px',
            fontSize: '20px',
            fontWeight: 700,
          },
        },
        `${slideIndex + 1} / ${totalSlides}`
      )
    ),

    // Content cards
    h(
      'div',
      {
        style: {
          display: 'flex',
          flexDirection: 'column',
          gap: '28px',
          flex: 1,
          margin: '36px 0',
        },
      },
      // Talablar
      vacancy.requirements.length > 0
        ? h(
            'div',
            {
              style: {
                display: 'flex',
                flexDirection: 'column',
                backgroundColor: '#1E293B',
                borderRadius: '20px',
                padding: '32px',
                border: '1px solid #334155',
              },
            },
            h(
              'div',
              {
                style: {
                  fontSize: '26px',
                  fontWeight: 700,
                  color: '#38BDF8',
                  marginBottom: '16px',
                },
              },
              'NOMZODGA TALABLAR:'
            ),
            h(
              'div',
              { style: { display: 'flex', flexDirection: 'column', gap: '14px' } },
              ...vacancy.requirements.slice(0, 6).map((req) =>
                h(
                  'div',
                  {
                    style: {
                      display: 'flex',
                      fontSize: '22px',
                      color: '#F1F5F9',
                      lineHeight: 1.35,
                    },
                  },
                  `• ${req}`
                )
              )
            )
          )
        : null,

      // Majburiyatlar
      vacancy.responsibilities.length > 0
        ? h(
            'div',
            {
              style: {
                display: 'flex',
                flexDirection: 'column',
                backgroundColor: '#1E293B',
                borderRadius: '20px',
                padding: '32px',
                border: '1px solid #334155',
              },
            },
            h(
              'div',
              {
                style: {
                  fontSize: '26px',
                  fontWeight: 700,
                  color: '#818CF8',
                  marginBottom: '16px',
                },
              },
              'ASOSIY VAZIFALAR:'
            ),
            h(
              'div',
              { style: { display: 'flex', flexDirection: 'column', gap: '14px' } },
              ...vacancy.responsibilities.slice(0, 4).map((resp) =>
                h(
                  'div',
                  {
                    style: {
                      display: 'flex',
                      fontSize: '22px',
                      color: '#F1F5F9',
                      lineHeight: 1.35,
                    },
                  },
                  `• ${resp}`
                )
              )
            )
          )
        : null
    ),

    // Bottom
    h(
      'div',
      {
        style: {
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderTop: '1px solid #334155',
          paddingTop: '28px',
          width: '100%',
        },
      },
      h('span', { style: { color: '#94A3B8', fontSize: '22px' } }, `@${channelUsername}`),
      h(
        'div',
        {
          style: {
            display: 'flex',
            alignItems: 'center',
            color: '#38BDF8',
            fontSize: '22px',
            fontWeight: 700,
          },
        },
        'Aloqa ma\'lumotlari ➔'
      )
    )
  );
}

/**
 * 4. Karusel - Oxirgi slayd: Aloqa va Bog'lanish (Closing)
 */
export function renderCarouselClosingSlide(data: SlideTemplateData) {
  const { vacancy, slideIndex, totalSlides, channelUsername } = data;

  return h(
    'div',
    {
      style: {
        width: '1080px',
        height: '1350px',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#0F172A',
        color: '#F8FAFC',
        fontFamily: 'Noto Sans',
        padding: '60px',
        boxSizing: 'border-box',
        justifyContent: 'space-between',
      },
    },
    // Top
    h(
      'div',
      { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } },
      h(
        'div',
        {
          style: {
            display: 'flex',
            backgroundColor: '#38BDF8',
            color: '#0F172A',
            padding: '8px 20px',
            borderRadius: '9999px',
            fontSize: '22px',
            fontWeight: 700,
          },
        },
        'BOG\'LANISH'
      ),
      h(
        'div',
        {
          style: {
            display: 'flex',
            backgroundColor: '#1E293B',
            color: '#E2E8F0',
            padding: '8px 18px',
            borderRadius: '9999px',
            fontSize: '20px',
            fontWeight: 700,
          },
        },
        `${slideIndex + 1} / ${totalSlides}`
      )
    ),

    // Markaziy aloqa kartasi
    h(
      'div',
      {
        style: {
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#1E293B',
          borderRadius: '32px',
          padding: '60px 40px',
          border: '2px solid #38BDF8',
          width: '100%',
          boxSizing: 'border-box',
          gap: '28px',
        },
      },
      h(
        'div',
        {
          style: {
            fontSize: '28px',
            color: '#94A3B8',
            fontWeight: 700,
            textTransform: 'uppercase',
          },
        },
        'Ariza va murojaat uchun:'
      ),
      h(
        'div',
        {
          style: {
            fontSize: '44px',
            fontWeight: 700,
            color: '#FFFFFF',
            textAlign: 'center',
          },
        },
        vacancy.contact || `@${channelUsername}`
      ),

      vacancy.deadline
        ? h(
            'div',
            {
              style: {
                display: 'flex',
                backgroundColor: '#EF4444',
                color: '#FFFFFF',
                padding: '12px 28px',
                borderRadius: '9999px',
                fontSize: '22px',
                fontWeight: 700,
                marginTop: '12px',
              },
            },
            `Oxirgi muddat: ${vacancy.deadline}`
          )
        : null
    ),

    // Telegram kanal eslatmasi
    h(
      'div',
      {
        style: {
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          backgroundColor: '#0284C7',
          padding: '36px',
          borderRadius: '24px',
          gap: '12px',
        },
      },
      h(
        'span',
        { style: { fontSize: '26px', color: '#FFFFFF', fontWeight: 700 } },
        'Barcha yangi vakansiyalar Telegram kanalimizda:'
      ),
      h(
        'span',
        { style: { fontSize: '38px', color: '#FEF08A', fontWeight: 700 } },
        `@${channelUsername}`
      )
    )
  );
}
