import { site } from '../site';
import { questionsLabel } from './format';
import { scaleGuides } from './scoring';
import type { TestDefinition, TestFaqItem } from './types';

/** «PHQ-9» з «PHQ-9 (Patient Health Questionnaire-9), Kroenke…». */
function shortName(test: TestDefinition): string {
  return test.source.split(' (')[0]?.split(',')[0]?.trim() || test.title;
}

function lowerFirst(text: string): string {
  return text.charAt(0).toLocaleLowerCase('uk-UA') + text.slice(1);
}

/**
 * FAQ сторінки тесту: спершу питання саме про цей тест (`test.faq`), далі
 * загальні — з даних тесту, тому межі балів у відповідях ніколи не розійдуться
 * з екраном результату. Рендериться на сервері й іде в розмітку FAQPage.
 */
export function testFaq(test: TestDefinition): readonly TestFaqItem[] {
  const name = shortName(test);
  const guides = scaleGuides(test);
  const hasCrisis = test.crisisOnAlert === true || test.questions.some((q) => q.flag === 'crisis');

  const ranges = (guide: (typeof guides)[number]) =>
    guide.ranges.map((item) => `${item.range} — ${lowerFirst(item.label)}`).join('; ');

  const norm: TestFaqItem =
    guides.length === 1 && guides[0]
      ? {
          question: `Скільки балів за ${name} — норма?`,
          answer: `Межі рівнів: ${ranges(guides[0])}. Перший діапазон відповідає звичайному стану; що означає кожен наступний, описано в блоці «Як читати результат».`,
        }
      : {
          question: `Як рахуються бали ${name}?`,
          answer: `Тест рахує ${guides.length} окремі показники, у кожного свої межі. ${guides
            .map((guide) => `${guide.title}: ${ranges(guide)}.`)
            .join(' ')}`,
        };

  const generic: TestFaqItem[] = [
    norm,
    {
      question: `Скільки часу займає тест ${name}?`,
      answer: `${questionsLabel(test.questions.length)}, близько ${test.estimatedMinutes} хв. Результат зʼявляється одразу після останньої відповіді.`,
    },
    // Тест на тип привʼязаності — не скринінг симптомів: питання про діагноз
    // і «високий результат» йому не пасують, натомість — чи тип змінюється.
    ...(test.quadrant
      ? [
          {
            question: 'Чи можна змінити тип привʼязаності?',
            answer:
              'Так. Тип привʼязаності — звичний патерн, а не вирок: він змінюється з досвідом надійних стосунків і в терапії. Тест показує, як ви зазвичай почуваєтеся в близькості зараз.',
          },
        ]
      : []),
    {
      question: 'Чи ставить тест діагноз?',
      answer: `Ні. ${name} — скринінговий опитувальник: він показує, наскільки виражені симптоми зараз, але не враховує вашої історії, обставин і стану здоровʼя. Діагноз може поставити лише лікар після очної оцінки.`,
    },
    {
      question: 'Чи анонімний цей тест?',
      answer:
        'Так. Реєстрація не потрібна, відповіді рахуються у вашому браузері й нікуди не надсилаються.',
    },
    {
      question: 'Що робити, якщо результат високий?',
      answer: `Обговоріть його з фахівцем — психологом, психотерапевтом або лікарем: результат тесту — добра точка для першої розмови. Записатися до мене можна в Telegram.${
        hasCrisis
          ? ` Якщо зʼявляються думки про самоушкодження — зателефонуйте на Лінію запобігання самогубствам ${site.crisisLine} (безкоштовно й цілодобово), а якщо є загроза життю — 103 або 112.`
          : ''
      }`,
    },
  ];

  const skipForQuadrant = new Set(['Чи ставить тест діагноз?', 'Що робити, якщо результат високий?']);
  const items = test.quadrant ? generic.filter((item) => !skipForQuadrant.has(item.question)) : generic;

  return [...(test.faq ?? []), ...items];
}
