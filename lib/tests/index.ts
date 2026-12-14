import { isLangVisible, type Lang } from '../i18n';
import { bes } from './bes';
import { dass21 } from './dass21';
import { eat26 } from './eat26';
import { ecrR } from './ecrR';
import { gad7 } from './gad7';
import { phq9 } from './phq9';
import { testsRu } from './ru';
import type { TestDefinition } from './types';
import { ybocs } from './ybocs';

/** Порядок визначає видачу на хабі й підбір суміжних тестів. */
export const tests: readonly TestDefinition[] = [gad7, phq9, ybocs, dass21, bes, ecrR, eat26];

export const testSlugs: readonly string[] = tests.map((test) => test.slug);

const byLang: Record<Lang, readonly TestDefinition[]> = { uk: tests, ru: testsRu };

/** Повний реєстр мови — для перевірок і перемикача. */
export function testsFor(lang: Lang): readonly TestDefinition[] {
  return byLang[lang];
}

/** Тести не мають чернеток: мовна версія або відкрита вся, або ще ні. */
export function visibleTests(lang: Lang = 'uk'): readonly TestDefinition[] {
  return isLangVisible(lang) ? byLang[lang] : [];
}

export function getTest(slug: string, lang: Lang = 'uk'): TestDefinition | undefined {
  return visibleTests(lang).find((test) => test.slug === slug);
}

/** Короткий опис тесту для посилань — без питань, щоб не тягнути їх у клієнт. */
export type TestLink = { slug: string; title: string };

/** Наступні тести за колом — щоб з кожної сторінки був вихід у розділ. */
export function relatedTests(slug: string, lang: Lang = 'uk', count = 2): readonly TestLink[] {
  const list = visibleTests(lang);
  const index = list.findIndex((test) => test.slug === slug);
  const from = index < 0 ? 0 : index + 1;

  return Array.from({ length: count }, (_, offset) => list[(from + offset) % list.length])
    .filter((test): test is TestDefinition => test !== undefined)
    .map((test) => ({ slug: test.slug, title: test.title }));
}

export { questionsLabel, testPath, testsHubPath, testsHubPathFor } from './format';
export type { TestDefinition };
