import type { Metadata } from 'next';
import Link from 'next/link';
import { JsonLd } from '@/components/JsonLd';
import type { Lang } from '@/lib/i18n';
import { staticPageLangs } from '@/lib/i18n/routes';
import { buildTestsHubJsonLd } from '@/lib/jsonLd';
import { pageMetadata } from '@/lib/metadata';
import { questionsLabel, testPath, testsHubPath, visibleTests } from '@/lib/tests';
import styles from './TestsHubPage.module.css';

const t = {
  uk: {
    title: 'Психологічні тести онлайн — тривога, депресія, РХП',
    description:
      'Сім безкоштовних психологічних тестів: тривожність, депресія, ОКР, стрес, компульсивне переїдання, тип привʼязаності, РХП. Без реєстрації, з поясненням результату.',
    eyebrow: 'Тести',
    h1: 'Психологічні тести',
    lead: 'Сім методик, якими користуються психологи в усьому світі. Вони не ставлять діагноз, але допомагають зрозуміти, наскільки серйозно те, що з вами відбувається, — і чи час звертатися по допомогу.',
    note: 'Відповіді не зберігаються й нікуди не надсилаються: підрахунок відбувається у вашому браузері.',
    list: 'Перелік тестів',
    minutes: (count: number) => `близько ${count} хв`,
    take: 'Пройти',
    disclaimer:
      'Усі тести на цій сторінці — скринінгові опитувальники. Вони показують рівень симптомів у моменті й не враховують вашої історії, обставин і стану здоровʼя. Діагноз може поставити лише лікар або клінічний психолог після очної оцінки. Якщо результат вас занепокоїв — це привід не для паніки, а для розмови з фахівцем.',
  },
  ru: {
    title: 'Психологические тесты онлайн — тревога, депрессия, РПП',
    description:
      'Семь бесплатных психологических тестов: тревожность, депрессия, ОКР, стресс, компульсивное переедание, тип привязанности, РПП. Без регистрации, с объяснением результата.',
    eyebrow: 'Тесты',
    h1: 'Психологические тесты',
    lead: 'Семь методик, которыми пользуются психологи во всём мире. Они не ставят диагноз, но помогают понять, насколько серьёзно то, что с вами происходит, — и не пора ли обращаться за помощью.',
    note: 'Ответы не сохраняются и никуда не отправляются: подсчёт происходит в вашем браузере.',
    list: 'Список тестов',
    minutes: (count: number) => `около ${count} мин`,
    take: 'Пройти',
    disclaimer:
      'Все тесты на этой странице — скрининговые опросники. Они показывают уровень симптомов в моменте и не учитывают вашей истории, обстоятельств и состояния здоровья. Диагноз может поставить только врач или клинический психолог после очной оценки. Если результат вас обеспокоил — это повод не для паники, а для разговора со специалистом.',
  },
} satisfies Record<Lang, unknown>;

export function testsHubMetadata(lang: Lang): Metadata {
  return pageMetadata({
    path: testsHubPath,
    lang,
    available: staticPageLangs(),
    title: t[lang].title,
    description: t[lang].description,
  });
}

export function TestsHubPage({ lang }: { lang: Lang }) {
  const text = t[lang];
  const tests = visibleTests(lang);

  return (
    <>
      <section className={styles.hero} aria-labelledby="tests-title">
        <span className="blob blob-b" aria-hidden="true" />
        <div className={`wrap ${styles.heroInner}`}>
          <p className="eyebrow">{text.eyebrow}</p>
          <h1 id="tests-title">
            {text.h1}
            <span className="dot">.</span>
          </h1>
          <p className="lead">{text.lead}</p>
          <p className={styles.note}>{text.note}</p>
        </div>
      </section>

      <section className={styles.list} aria-label={text.list}>
        <div className="wrap">
          <ul className={styles.grid}>
            {tests.map((test) => (
              <li key={test.slug}>
                <Link href={testPath(test.slug, lang)} className={styles.card}>
                  <h2 className={styles.cardTitle}>{test.title}</h2>
                  <p className={styles.cardSummary}>{test.summary}</p>
                  <p className={styles.cardMeta}>
                    {`${questionsLabel(test.questions.length, lang)} · ${text.minutes(test.estimatedMinutes)}`}
                  </p>
                  <span className={styles.cardLink}>
                    {text.take} <span className="arw">⟶</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <p className={styles.disclaimer}>{text.disclaimer}</p>
        </div>
      </section>

      <JsonLd data={buildTestsHubJsonLd(lang)} />
    </>
  );
}
