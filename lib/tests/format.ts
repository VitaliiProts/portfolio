import { type Lang, localePath } from '../i18n';

/**
 * Дрібні утиліти окремо від реєстру тестів: клієнтські компоненти імпортують
 * саме їх, інакше в бандл кожної сторінки потрапили б визначення всіх семи
 * тестів разом із питаннями.
 */

/** Нейтральний шлях хаба; мовну адресу дає testsHubPathFor(). */
export const testsHubPath = '/tests';

export function testsHubPathFor(lang: Lang): string {
  return localePath(lang, testsHubPath);
}

export function testPath(slug: string, lang: Lang = 'uk'): string {
  return localePath(lang, `${testsHubPath}/${slug}`);
}

const questionWords: Record<Lang, readonly [one: string, few: string, many: string]> = {
  uk: ['питання', 'питання', 'питань'],
  ru: ['вопрос', 'вопроса', 'вопросов'],
};

/** «21 питання», але «7 питань» — інакше підпис під карткою читається кострубато. */
export function questionsLabel(count: number, lang: Lang = 'uk'): string {
  const [one, few, many] = questionWords[lang];
  const tail = count % 100;
  const last = count % 10;
  const word =
    tail >= 11 && tail <= 14 ? many : last === 1 ? one : last >= 2 && last <= 4 ? few : many;

  return `${count} ${word}`;
}
