import { type Lang, localeInfo } from '../i18n';
import { site } from '../site';
import { questionsLabel } from './format';
import { scaleGuides } from './scoring';
import type { TestDefinition, TestFaqItem } from './types';

/** «PHQ-9» з «PHQ-9 (Patient Health Questionnaire-9), Kroenke…». */
function shortName(test: TestDefinition): string {
  return test.source.split(' (')[0]?.split(',')[0]?.trim() || test.title;
}

type Guide = ReturnType<typeof scaleGuides>[number];

/**
 * Загальні питання сторінки тесту кожною мовою. Дані (межі балів, кількість
 * питань) підставляються з самого тесту, тому відповіді не розходяться з
 * екраном результату в жодній мові.
 */
type FaqTexts = {
  normQuestion: (name: string) => string;
  normAnswer: (ranges: string) => string;
  scoringQuestion: (name: string) => string;
  scoringAnswer: (count: number, details: string) => string;
  durationQuestion: (name: string) => string;
  durationAnswer: (questions: string, minutes: number) => string;
  changeQuestion: string;
  changeAnswer: string;
  diagnosisQuestion: string;
  diagnosisAnswer: (name: string) => string;
  anonymousQuestion: string;
  anonymousAnswer: string;
  highQuestion: string;
  highAnswer: string;
  crisisAddon: (line: string) => string;
};

const texts: Record<Lang, FaqTexts> = {
  uk: {
    normQuestion: (name) => `Скільки балів за ${name} — норма?`,
    normAnswer: (ranges) =>
      `Межі рівнів: ${ranges}. Перший діапазон відповідає звичайному стану; що означає кожен наступний, описано в блоці «Як читати результат».`,
    scoringQuestion: (name) => `Як рахуються бали ${name}?`,
    scoringAnswer: (count, details) =>
      `Тест рахує ${count} окремі показники, у кожного свої межі. ${details}`,
    durationQuestion: (name) => `Скільки часу займає тест ${name}?`,
    durationAnswer: (questions, minutes) =>
      `${questions}, близько ${minutes} хв. Результат зʼявляється одразу після останньої відповіді.`,
    changeQuestion: 'Чи можна змінити тип привʼязаності?',
    changeAnswer:
      'Так. Тип привʼязаності — звичний патерн, а не вирок: він змінюється з досвідом надійних стосунків і в терапії. Тест показує, як ви зазвичай почуваєтеся в близькості зараз.',
    diagnosisQuestion: 'Чи ставить тест діагноз?',
    diagnosisAnswer: (name) =>
      `Ні. ${name} — скринінговий опитувальник: він показує, наскільки виражені симптоми зараз, але не враховує вашої історії, обставин і стану здоровʼя. Діагноз може поставити лише лікар після очної оцінки.`,
    anonymousQuestion: 'Чи анонімний цей тест?',
    anonymousAnswer:
      'Так. Реєстрація не потрібна, відповіді рахуються у вашому браузері й нікуди не надсилаються.',
    highQuestion: 'Що робити, якщо результат високий?',
    highAnswer:
      'Обговоріть його з фахівцем — психологом, психотерапевтом або лікарем: результат тесту — добра точка для першої розмови. Записатися до мене можна в Telegram.',
    crisisAddon: (line) =>
      ` Якщо зʼявляються думки про самоушкодження — зателефонуйте на Лінію запобігання самогубствам ${line} (безкоштовно й цілодобово), а якщо є загроза життю — 103 або 112.`,
  },
  ru: {
    normQuestion: (name) => `Сколько баллов по ${name} — норма?`,
    normAnswer: (ranges) =>
      `Границы уровней: ${ranges}. Первый диапазон соответствует обычному состоянию; что означает каждый следующий, описано в блоке «Как читать результат».`,
    scoringQuestion: (name) => `Как считаются баллы ${name}?`,
    scoringAnswer: (count, details) =>
      `Тест считает ${count} отдельных показателя, у каждого свои границы. ${details}`,
    durationQuestion: (name) => `Сколько времени занимает тест ${name}?`,
    durationAnswer: (questions, minutes) =>
      `${questions}, около ${minutes} мин. Результат появляется сразу после последнего ответа.`,
    changeQuestion: 'Можно ли изменить тип привязанности?',
    changeAnswer:
      'Да. Тип привязанности — привычный паттерн, а не приговор: он меняется с опытом надёжных отношений и в терапии. Тест показывает, как вы обычно чувствуете себя в близости сейчас.',
    diagnosisQuestion: 'Ставит ли тест диагноз?',
    diagnosisAnswer: (name) =>
      `Нет. ${name} — скрининговый опросник: он показывает, насколько выражены симптомы сейчас, но не учитывает вашей истории, обстоятельств и состояния здоровья. Диагноз может поставить только врач после очной оценки.`,
    anonymousQuestion: 'Анонимен ли этот тест?',
    anonymousAnswer:
      'Да. Регистрация не нужна, ответы считаются в вашем браузере и никуда не отправляются.',
    highQuestion: 'Что делать, если результат высокий?',
    highAnswer:
      'Обсудите его со специалистом — психологом, психотерапевтом или врачом: результат теста — хорошая отправная точка для первого разговора. Записаться ко мне можно в Telegram.',
    crisisAddon: (line) =>
      ` Если появляются мысли о самоповреждении — позвоните на Линию предотвращения самоубийств ${line} (бесплатно и круглосуточно), а если есть угроза жизни — 103 или 112.`,
  },
};

/**
 * FAQ сторінки тесту: спершу питання саме про цей тест (`test.faq`), далі
 * загальні — з даних тесту, тому межі балів у відповідях ніколи не розійдуться
 * з екраном результату. Рендериться на сервері й іде в розмітку FAQPage.
 */
export function testFaq(test: TestDefinition, lang: Lang = 'uk'): readonly TestFaqItem[] {
  const t = texts[lang];
  const locale = localeInfo[lang].intl;
  const name = shortName(test);
  const guides = scaleGuides(test);
  const hasCrisis = test.crisisOnAlert === true || test.questions.some((q) => q.flag === 'crisis');

  const lowerFirst = (text: string) => text.charAt(0).toLocaleLowerCase(locale) + text.slice(1);
  const ranges = (guide: Guide) =>
    guide.ranges.map((item) => `${item.range} — ${lowerFirst(item.label)}`).join('; ');

  const norm: TestFaqItem =
    guides.length === 1 && guides[0]
      ? { question: t.normQuestion(name), answer: t.normAnswer(ranges(guides[0])) }
      : {
          question: t.scoringQuestion(name),
          answer: t.scoringAnswer(
            guides.length,
            guides.map((guide) => `${guide.title}: ${ranges(guide)}.`).join(' '),
          ),
        };

  const duration: TestFaqItem = {
    question: t.durationQuestion(name),
    answer: t.durationAnswer(questionsLabel(test.questions.length, lang), test.estimatedMinutes),
  };

  const anonymous: TestFaqItem = { question: t.anonymousQuestion, answer: t.anonymousAnswer };

  // Тест на тип привʼязаності — не скринінг симптомів: питання про діагноз
  // і «високий результат» йому не пасують, натомість — чи тип змінюється.
  const generic: TestFaqItem[] = test.quadrant
    ? [norm, duration, { question: t.changeQuestion, answer: t.changeAnswer }, anonymous]
    : [
        norm,
        duration,
        { question: t.diagnosisQuestion, answer: t.diagnosisAnswer(name) },
        anonymous,
        {
          question: t.highQuestion,
          answer: t.highAnswer + (hasCrisis ? t.crisisAddon(site.crisisLine) : ''),
        },
      ];

  return [...(test.faq ?? []), ...generic];
}
