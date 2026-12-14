/**
 * Відповідність перекладів оригіналу. Переклад має право змінювати лише текст:
 * slug, якорі секцій, привʼязки до тем і тестів, логіка підрахунку тестів і
 * ключі в даних головної мусять збігатися з українською версією — інакше
 * hreflang вестиме на різні сторінки, а тест російською рахуватиме інакше.
 *
 * Викликається з check:topics, check:tests і check:articles, тож працює в
 * prebuild без окремого скрипта.
 */
import { articles, articlesFor } from '../lib/articles';
import type { ArticleDefinition } from '../lib/articles/types';
import * as uk from '../lib/content';
import * as ru from '../lib/content.ru';
import { type Lang, langs } from '../lib/i18n';
import { maxTitleLength } from '../lib/site';
import { tests, testsFor } from '../lib/tests';
import type { TestDefinition } from '../lib/tests/types';
import { topics, topicsFor } from '../lib/topics';
import type { TopicDefinition } from '../lib/topics/types';

/** Літери, яких немає в російській: їх поява в перекладі — забутий шматок українською. */
const UKRAINIAN_LETTERS = /[іїєґІЇЄҐ]/;

/** Свідомі українські вкраплення: пояснення, що РХП — українська назва РПП. */
const ALLOWED_UKRAINIAN: readonly string[] = ['розлад харчової поведінки'];

const translated = langs.filter((lang): lang is Exclude<Lang, 'uk'> => lang !== 'uk');

function same(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

/** Усі рядки обʼєкта, крім ключів, що свідомо лишаються українськими. */
function strings(value: unknown, skip: readonly string[] = [], path = ''): [string, string][] {
  if (typeof value === 'string') return [[path, value]];
  if (Array.isArray(value)) return value.flatMap((item, i) => strings(item, skip, `${path}[${i}]`));
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, item]) =>
      skip.includes(key) ? [] : strings(item, skip, path ? `${path}.${key}` : key),
    );
  }
  return [];
}

function noUkrainian(at: string, value: unknown, skip: readonly string[] = []): string[] {
  return strings(value, skip)
    .filter(([, text]) =>
      UKRAINIAN_LETTERS.test(ALLOWED_UKRAINIAN.reduce((rest, phrase) => rest.replaceAll(phrase, ''), text)),
    )
    .map(([path, text]) => `${at}.${path}: українські літери в перекладі — «${text.slice(0, 60)}»`);
}

function topicShape(topic: TopicDefinition) {
  return {
    sections: topic.sections.map((s) => ({ id: s.id, blocks: s.blocks.map((b) => b.type) })),
    faq: topic.faq.length,
    parent: topic.parent,
    requiresSafetyNote: topic.requiresSafetyNote,
    reviewTags: topic.reviewTags,
    tests: topic.tests,
  };
}

export function checkTopicsParity(): string[] {
  const out: string[] = [];
  for (const lang of translated) {
    for (const topic of topicsFor(lang)) {
      const at = `topics/${lang}/${topic.slug}`;
      const original = topics.find((item) => item.slug === topic.slug);
      if (!original) {
        out.push(`${at}: немає української теми з таким slug`);
        continue;
      }
      if (!same(topicShape(topic), topicShape(original))) {
        out.push(`${at}: структура (секції, блоки, FAQ, теги, тести) не збігається з оригіналом`);
      }
      if (topic.title.length > maxTitleLength) {
        out.push(`${at}: title ${topic.title.length} знаків, максимум ${maxTitleLength}`);
      }
      if (topic.description.length > 155) {
        out.push(`${at}: description ${topic.description.length} знаків, максимум 155`);
      }
      out.push(...noUkrainian(at, topic, ['reviewTags']));
    }
  }
  return out;
}

function testShape(test: TestDefinition) {
  return {
    estimatedMinutes: test.estimatedMinutes,
    choices: test.choices?.map((c) => c.value),
    questions: test.questions.map((q) => ({
      choices: q.choices?.map((c) => c.value),
      reverse: q.reverse,
      flag: q.flag,
      hint: Boolean(q.hint),
    })),
    subscales: test.subscales.map((s) => ({
      id: s.id,
      items: s.items,
      mode: s.mode,
      factor: s.factor,
      bands: s.bands.map((b) => ({ id: b.id, max: b.max, tone: b.tone })),
    })),
    quadrant: test.quadrant && {
      threshold: test.quadrant.threshold,
      anxiety: test.quadrant.anxietyScaleId,
      avoidance: test.quadrant.avoidanceScaleId,
      styles: Object.keys(test.quadrant.styles),
    },
    crisisOnAlert: test.crisisOnAlert,
    behaviorNote: Boolean(test.behaviorNote),
    faq: test.faq?.length ?? 0,
  };
}

export function checkTestsParity(): string[] {
  const out: string[] = [];
  for (const lang of translated) {
    for (const test of testsFor(lang)) {
      const at = `tests/${lang}/${test.slug}`;
      const original = tests.find((item) => item.slug === test.slug);
      if (!original) {
        out.push(`${at}: немає українського тесту з таким slug`);
        continue;
      }
      // Infinity у JSON перетворюється на null однаково для обох — порівняння коректне.
      if (!same(testShape(test), testShape(original))) {
        out.push(`${at}: питання, ваги чи шкали не збігаються з оригіналом`);
      }
      if (test.metaTitle.length > maxTitleLength) {
        out.push(`${at}: metaTitle ${test.metaTitle.length} знаків, максимум ${maxTitleLength}`);
      }
      out.push(...noUkrainian(at, test));
    }
  }
  return out;
}

const LINK = /\[[^\]]+\]\((\/[^)\s]*)\)/g;

function links(article: ArticleDefinition): string[] {
  return strings(article)
    .flatMap(([, text]) => [...text.matchAll(LINK)].map((m) => m[1] ?? ''))
    .sort();
}

function articleShape(article: ArticleDefinition) {
  return {
    sections: article.sections.map((s) => s.id),
    faq: article.faq.length,
    topics: article.topics,
    related: article.related,
    tests: article.tests,
    publishedAt: article.publishedAt,
    links: links(article),
  };
}

export function checkArticlesParity(): string[] {
  const out: string[] = [];
  for (const lang of translated) {
    for (const article of articlesFor(lang)) {
      const at = `articles/${lang}/${article.slug}`;
      const original = articles.find((item) => item.slug === article.slug);
      if (!original) {
        out.push(`${at}: немає української статті з таким slug`);
        continue;
      }
      if (!same(articleShape(article), articleShape(original))) {
        out.push(`${at}: секції, FAQ, привʼязки чи посилання не збігаються з оригіналом`);
      }
      if (article.published && !original.published) {
        out.push(`${at}: переклад опублікований раніше за оригінал`);
      }
      if (article.title.length > maxTitleLength) {
        out.push(`${at}: title ${article.title.length} знаків, максимум ${maxTitleLength}`);
      }
      if (article.description.length > 160) {
        out.push(`${at}: description ${article.description.length} знаків, максимум 160`);
      }
      out.push(...noUkrainian(at, article));
    }
  }
  return out;
}

/** Ключі головної — адреси, id, ціни, джерела аналітики — однакові в усіх мовах. */
export function checkContentParity(): string[] {
  const out: string[] = [];
  const pairs: [string, unknown, unknown][] = [
    ['navItems', uk.navItems.map((i) => i.href), ru.navItems.map((i) => i.href)],
    ['services', uk.services.map((s) => [s.id, s.image, s.icon]), ru.services.map((s) => [s.id, s.image, s.icon])],
    ['plans', uk.plans.map((p) => [p.id, p.price, p.ctaSource, p.featured, p.bullets.length]), ru.plans.map((p) => [p.id, p.price, p.ctaSource, p.featured, p.bullets.length])],
    ['certificates', uk.certificates.map((c) => c.src), ru.certificates.map((c) => c.src)],
    ['reviews', uk.reviews.map((r) => [r.tags, r.rating]), ru.reviews.map((r) => [r.tags, r.rating])],
    ['faq', uk.faq.length, ru.faq.length],
    ['topics', uk.topics.length, ru.topics.length],
    ['stats', uk.stats.map((s) => s.value), ru.stats.map((s) => s.value)],
    ['features', uk.features.map((f) => f.icon), ru.features.map((f) => f.icon)],
    ['heroProof', uk.heroProof.length, ru.heroProof.length],
    ['contactSubjects', uk.contactSubjects.length, ru.contactSubjects.length],
    ['footerSections', uk.footerSections.map((i) => i.href), ru.footerSections.map((i) => i.href)],
    ['footerTopics', uk.footerTopics.map((i) => ('href' in i ? i.href : i.topicSlug)), ru.footerTopics.map((i) => ('href' in i ? i.href : i.topicSlug))],
  ];
  for (const [name, a, b] of pairs) {
    if (!same(a, b)) out.push(`content.ru: ${name} не збігається з lib/content.ts`);
  }
  out.push(
    ...noUkrainian('content.ru', {
      navItems: ru.navItems,
      heroProof: ru.heroProof,
      services: ru.services,
      aboutParagraphs: ru.aboutParagraphs,
      credentials: ru.credentials,
      features: ru.features,
      stats: ru.stats,
      certificates: ru.certificates,
      topics: ru.topics,
      faq: ru.faq,
      reviews: ru.reviews.map((r) => ({ quote: r.quote, author: r.author })),
      plans: ru.plans.map((p) => ({ tag: p.tag, title: p.title, unit: p.unit, bullets: p.bullets })),
      contactSubjects: ru.contactSubjects,
      footerSections: ru.footerSections,
      footerTopics: ru.footerTopics.map((i) => i.label),
    }),
  );
  return out;
}

/** Друкує результат і повертає кількість помилок — для лічильника скрипта-хоста. */
export function report(title: string, failures: readonly string[]): number {
  console.log(`\n--- ${title} ---`);
  if (failures.length === 0) console.log('ok   переклади відповідають оригіналу');
  for (const failure of failures) console.log(`FAIL ${failure}`);
  return failures.length;
}
