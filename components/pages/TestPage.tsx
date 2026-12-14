import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { TestArticles } from '@/components/articles/TestArticles';
import { JsonLd } from '@/components/JsonLd';
import { TestFaq } from '@/components/tests/TestFaq';
import { TestGuide } from '@/components/tests/TestGuide';
import { TestRunner } from '@/components/tests/TestRunner';
import { type Lang, localePath } from '@/lib/i18n';
import { testLangs } from '@/lib/i18n/routes';
import { buildTestJsonLd } from '@/lib/jsonLd';
import { pageMetadata } from '@/lib/metadata';
import {
  getTest,
  questionsLabel,
  relatedTests,
  testsHubPath,
  testsHubPathFor,
  visibleTests,
} from '@/lib/tests';
import styles from './TestPage.module.css';

const t = {
  uk: {
    home: 'Головна',
    tests: 'Тести',
    crumbs: 'Навігація сторінками',
    minutes: (count: number) => `близько ${count} хв`,
    disclaimerA:
      'Тест не ставить діагноз. Він показує рівень симптомів у моменті й не враховує вашої історії, обставин і стану здоровʼя — це може зробити лише фахівець під час очної оцінки. Якщо результат вас занепокоїв,',
    disclaimerLink: 'напишіть мені',
    disclaimerB: ', і ми розберемося разом.',
  },
  ru: {
    home: 'Главная',
    tests: 'Тесты',
    crumbs: 'Навигация по страницам',
    minutes: (count: number) => `около ${count} мин`,
    disclaimerA:
      'Тест не ставит диагноз. Он показывает уровень симптомов в моменте и не учитывает вашей истории, обстоятельств и состояния здоровья — это может сделать только специалист во время очной оценки. Если результат вас обеспокоил,',
    disclaimerLink: 'напишите мне',
    disclaimerB: ', и мы разберёмся вместе.',
  },
} satisfies Record<Lang, unknown>;

export function testParams(lang: Lang) {
  return visibleTests(lang).map((test) => ({ slug: test.slug }));
}

export function testMetadata(slug: string, lang: Lang): Metadata {
  const test = getTest(slug, lang);
  if (!test) return {};

  return pageMetadata({
    path: `${testsHubPath}/${test.slug}`,
    lang,
    available: testLangs(test.slug),
    title: test.metaTitle,
    description: test.metaDescription,
  });
}

export function TestPage({ slug, lang }: { slug: string; lang: Lang }) {
  const text = t[lang];
  const test = getTest(slug, lang);
  if (!test) notFound();

  return (
    <section className={styles.page} aria-labelledby="test-title">
      <div className={`wrap ${styles.inner}`}>
        <nav className={styles.crumbs} aria-label={text.crumbs}>
          <Link href={localePath(lang, '/')}>{text.home}</Link>
          <span aria-hidden="true">·</span>
          <Link href={testsHubPathFor(lang)}>{text.tests}</Link>
        </nav>

        <h1 id="test-title" className={styles.title}>
          {test.title}
          <span className="dot">.</span>
        </h1>

        <p className={styles.meta}>
          {`${questionsLabel(test.questions.length, lang)} · ${text.minutes(test.estimatedMinutes)} · ${test.source}`}
        </p>

        <div className={styles.intro}>
          {test.intro.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>

        <TestRunner lang={lang} test={test} related={relatedTests(test.slug, lang)} />

        <TestGuide lang={lang} test={test} />

        <TestFaq lang={lang} test={test} />

        <TestArticles lang={lang} slug={test.slug} />

        <p className={styles.disclaimer}>
          {text.disclaimerA} <a href={localePath(lang, '/#contact')}>{text.disclaimerLink}</a>
          {text.disclaimerB}
        </p>
      </div>

      <JsonLd data={buildTestJsonLd(test, lang)} />
    </section>
  );
}
