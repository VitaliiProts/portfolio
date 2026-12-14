import { articlePath, articlesHubPath, visibleArticles } from '@/lib/articles';
import { credentials, faq, plans, topics } from '@/lib/content';
import { localePath } from '@/lib/i18n';
import { aboutPath, formatPrice, prices, site, siteText } from '@/lib/site';
import { questionsLabel, testPath, tests, testsHubPath, visibleTests } from '@/lib/tests';
import { topicPath, visibleTopics } from '@/lib/topics';

/**
 * Російська версія сайту — окремий перелік адрес, щоб асистент, який відповідає
 * російською, міг послатися на сторінку тією ж мовою. Поки версію не відкрито
 * (або в ній немає сторінок), розділу немає.
 */
function russianSection(url: (path: string) => string): string[] {
  const ruTopics = visibleTopics('ru');
  const ruArticles = visibleArticles('ru');
  const ruTests = visibleTests('ru');
  if (ruTests.length === 0 && ruTopics.length === 0 && ruArticles.length === 0) return [];

  return [
    '## Русская версия',
    '',
    `- [Главная](${url(localePath('ru', '/'))}): ${siteText.ru.jobTitle.toLowerCase()}, услуги, цены, отзывы.`,
    `- [Обо мне](${url(localePath('ru', aboutPath))}): образование, опыт, сертификаты.`,
    `- [Психологические тесты](${url(localePath('ru', testsHubPath))}): бесплатные скрининговые методики.`,
    ...ruTests.map((test) => `- [${test.title}](${url(testPath(test.slug, 'ru'))}): ${test.summary}`),
    ...ruTopics.map((topic) => `- [${topic.h1}](${url(topicPath(topic.slug, 'ru'))}): ${topic.description}`),
    ...ruArticles.map(
      (article) => `- [${article.h1}](${url(articlePath(article.slug, 'ru'))}): ${article.summary}`,
    ),
    '',
  ];
}

/** Файл віддається як статика разом із рештою збірки. */
export const dynamic = 'force-static';

/**
 * llms.txt — стислий зріз сайту звичайним текстом для AI-асистентів.
 * Як і JSON-LD, будується з тих самих даних, що й сторінки: інакше факти
 * в ньому почнуть розходитися з тим, що бачить людина.
 */
function buildLlmsTxt(): string {
  const url = (path: string) => `${site.url}${path === '/' ? '' : path}`;

  const credentialLine = (item: (typeof credentials)[number]) =>
    `${item.prefix ?? ''}${item.strong}${item.rest ?? ''}`;

  // У проді чернетки невидимі, і поки не опублікована жодна тема, розділ був би
  // самим заголовком без тексту — для читача-LLM це шум, а не структура.
  const pageTopics = visibleTopics();
  const pageArticles = visibleArticles();

  return [
    `# ${site.shortName} — ${site.jobTitle.toLowerCase()}`,
    '',
    '> Психологиня та гештальт-терапевтка (у процесі сертифікації) з Києва.',
    '> Спеціалізація — розлади харчової поведінки (анорексія, булімія,',
    '> компульсивне переїдання), тривожні розлади й панічні атаки.',
    '> Працює з дорослими та підлітками українською та російською мовами, онлайн і очно в Києві.',
    '',
    '## Коротко',
    '',
    `- Спеціаліст: ${site.shortName}, ${site.jobTitle}`,
    '- Підхід: гештальт-терапія, тілесно-орієнтований підхід, психоедукація',
    '- Формат: онлайн (месенджери, відеозв’язок) і очні сесії в центрі Києва',
    '- Тривалість сесії: 50–60 хвилин',
    `- Вартість: індивідуальна сесія і терапія РХП — ${formatPrice(prices.individual)}, ` +
      `парна сесія з батьками — ${formatPrice(prices.teenPair)}`,
    '- Клієнти: дорослі та підлітки',
    '- Мови консультацій: українська, російська',
    `- Запис: Telegram ${site.telegramUrl}`,
    '- Оплата за добу до сесії; перенесення безкоштовне, якщо попередити за 24 години',
    '- Конфіденційно, за бажанням — під псевдонімом',
    '',
    '## Кваліфікація',
    '',
    ...credentials.map((item) => `- ${credentialLine(item)}`),
    '',
    '## З чим працює',
    '',
    ...topics.map((topic) => `- ${topic.question}: ${topic.answer}`),
    '',
    '## Ціни',
    '',
    ...plans.map((plan) => `- ${plan.title} — ${formatPrice(plan.price)} ${plan.unit}`),
    '',
    '## Сторінки',
    '',
    `- [Головна](${url('/')}): послуги, кваліфікація, ціни, відгуки та відповіді на часті запитання.`,
    `- [Про мене](${url(aboutPath)}): освіта, досвід, супервізія, сертифікати й підхід до роботи.`,
    `- [Психологічні тести](${url(
      testsHubPath,
    )}): добірка безкоштовних скринінгових методик із поясненням результату.`,
    ...pageTopics.map(
      (topic) => `- [${topic.h1}](${url(topicPath(topic.slug))}): ${topic.description}`,
    ),
    ...(pageArticles.length > 0
      ? [
          `- [Статті](${url(
            articlesHubPath,
          )}): статті про РХП, тривожність, привʼязаність і гештальт-терапію.`,
          ...pageArticles.map(
            (article) =>
              `- [${article.h1}](${url(articlePath(article.slug))}): ${article.summary}`,
          ),
        ]
      : []),
    '',
    ...(pageTopics.length > 0
      ? [
          '## Теми',
          '',
          ...pageTopics.flatMap((topic) => [
            `### [${topic.h1}](${url(topicPath(topic.slug))})`,
            '',
            topic.lead,
            '',
            ...topic.faq.map((item) => `- ${item.question} ${item.answer}`),
            '',
          ]),
        ]
      : []),
    ...(pageArticles.length > 0
      ? [
          '## Статті',
          '',
          ...pageArticles.flatMap((article) => [
            `### [${article.h1}](${url(articlePath(article.slug))})`,
            '',
            article.lead,
            '',
            ...article.faq.map((item) => `- ${item.question} ${item.answer}`),
            '',
          ]),
        ]
      : []),
    '## Психологічні тести',
    '',
    ...tests.map(
      (test) =>
        `- [${test.title}](${url(testPath(test.slug))}): ${test.summary} ` +
        `${test.source}, ${questionsLabel(test.questions.length)}, ~${test.estimatedMinutes} хв.`,
    ),
    '',
    '## Часті запитання',
    '',
    ...faq.flatMap((item) => [`### ${item.question}`, '', item.answer, '']),
    ...russianSection(url),
    '## Контакти',
    '',
    `- Telegram (основний канал запису): ${site.telegramUrl}`,
    `- Instagram: ${site.instagramUrl}`,
    '',
    '## Важливо',
    '',
    'Сайт і тести на ньому мають інформаційний характер. Скринінгові методики не',
    'встановлюють діагноз і не замінюють консультацію лікаря чи психотерапевта.',
    'У разі загрози життю звертайтеся по невідкладну допомогу.',
    `Лінія запобігання самогубствам: ${site.crisisLine} (безкоштовно, цілодобово).`,
    'Екстрена допомога: 103 або 112.',
    '',
  ].join('\n');
}

export function GET(): Response {
  return new Response(buildLlmsTxt(), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=0, must-revalidate',
    },
  });
}
