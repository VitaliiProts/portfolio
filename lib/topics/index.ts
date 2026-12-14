import { isLangVisible, type Lang, localePath } from '../i18n';
import { anorexia } from './anorexia';
import { anxietyAndPanicAttacks } from './anxiety-and-panic-attacks';
import { bingeEating } from './binge-eating';
import { bulimia } from './bulimia';
import { eatingDisorders } from './eating-disorders';
import { topicsRu } from './ru';
import { teens } from './teens';
import type { TopicDefinition } from './types';

/** Порядок визначає видачу в футері, sitemap і llms.txt. */
export const topics: readonly TopicDefinition[] = [
  eatingDisorders,
  anorexia,
  bulimia,
  bingeEating,
  anxietyAndPanicAttacks,
  teens,
];

const byLang: Record<Lang, readonly TopicDefinition[]> = { uk: topics, ru: topicsRu };

/** Повний реєстр мови, разом із чернетками, — для перевірок і перемикача. */
export function topicsFor(lang: Lang): readonly TopicDefinition[] {
  return byLang[lang];
}

/**
 * Чернетки ховаємо лише на проді. Порівнюємо з 'production' напряму, без
 * підстановки за замовчуванням: коли VERCEL_ENV не заданий — тобто локально —
 * теми мають бути видні, інакше сторінку неможливо відкрити до публікації.
 * На превʼю-деплоях чернетки теж видно, але весь превʼю віддає
 * X-Robots-Tag: noindex (див. next.config.ts), тож в індекс вони не потраплять.
 *
 * Мовна версія, яку ще не відкрито (`langPublished`), на проді порожня цілком.
 */
export function visibleTopics(lang: Lang = 'uk'): readonly TopicDefinition[] {
  if (!isLangVisible(lang)) return [];
  const isProduction = process.env.VERCEL_ENV === 'production';
  const list = byLang[lang];
  return isProduction ? list.filter((topic) => topic.published) : list;
}

export function getTopic(slug: string, lang: Lang = 'uk'): TopicDefinition | undefined {
  return visibleTopics(lang).find((topic) => topic.slug === slug);
}

export function topicPath(slug: string, lang: Lang = 'uk'): string {
  return localePath(lang, `/${slug}`);
}

/** Дочірні теми хаба, у порядку реєстру. */
export function childrenOf(slug: string, lang: Lang = 'uk'): readonly TopicDefinition[] {
  return visibleTopics(lang).filter((topic) => topic.parent === slug);
}

/** Сестринські теми: спільний батько, крім самої сторінки. */
export function siblingsOf(topic: TopicDefinition, lang: Lang = 'uk'): readonly TopicDefinition[] {
  if (!topic.parent) return [];
  return childrenOf(topic.parent, lang).filter((item) => item.slug !== topic.slug);
}

export type { TopicBlock, TopicDefinition, TopicSection } from './types';
export { REQUIRED_SECTION_IDS } from './types';
