'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import type { Lang } from '@/lib/i18n';
import { testPath, testsHubPathFor } from '@/lib/tests/format';
import type { ScaleResult, TestDefinition, TestResult as Result } from '@/lib/tests/types';
import { site, telegramLink } from '@/lib/site';
import { TelegramLink } from '../TelegramLink';
import styles from './Test.module.css';

type Props = {
  lang?: Lang;
  test: TestDefinition;
  result: Result;
  related: readonly { slug: string; title: string }[];
  onRestart: () => void;
};

function formatScore(value: number): string {
  return String(value).replace('.', ',');
}

const toneClass: Record<string, string | undefined> = {
  calm: styles.toneCalm,
  watch: styles.toneWatch,
  alert: styles.toneAlert,
};

const t = {
  uk: {
    of: 'з',
    booking: 'Вітаю, проходила тест на сайті, хочу обговорити результат.',
    eyebrow: 'Результат',
    crisisTitle: 'Якщо зараз важко — не залишайтеся з цим наодинці.',
    crisisText: 'Ви відзначили відповідь, яка вимагає уваги вже сьогодні. Лінія запобігання самогубствам —',
    crisisFree: ', безкоштовно й цілодобово. Якщо стан гострий, зверніться по невідкладну допомогу:',
    or: 'або',
    behavior: 'Поведінкові маркери.',
    disclaimer:
      'Це скринінговий опитувальник, а не діагноз. Він показує рівень симптомів у моменті й не враховує вашої історії, обставин і стану здоровʼя. Діагноз може поставити лише лікар або клінічний психолог після очної оцінки. Методика:',
    soft: 'Результат тесту — орієнтир, а не висновок. Якщо хочете розібратися, що за ним стоїть, — можна обговорити це з психологом у комфортному форматі.',
    discuss: 'Обговорити результат',
    restart: 'Пройти ще раз',
    others: 'Інші тести',
    all: 'Усі тести',
  },
  ru: {
    of: 'из',
    booking: 'Здравствуйте! Прошёл(-ла) тест на сайте, хочу обсудить результат.',
    eyebrow: 'Результат',
    crisisTitle: 'Если сейчас тяжело — не оставайтесь с этим в одиночку.',
    crisisText: 'Вы отметили ответ, который требует внимания уже сегодня. Линия предотвращения самоубийств —',
    crisisFree: ', бесплатно и круглосуточно. Если состояние острое, обратитесь за неотложной помощью:',
    or: 'или',
    behavior: 'Поведенческие маркеры.',
    disclaimer:
      'Это скрининговый опросник, а не диагноз. Он показывает уровень симптомов в моменте и не учитывает вашей истории, обстоятельств и состояния здоровья. Диагноз может поставить только врач или клинический психолог после очной оценки. Методика:',
    soft: 'Результат теста — ориентир, а не вывод. Если хотите разобраться, что за ним стоит, — можно обсудить это с психологом в комфортном формате.',
    discuss: 'Обсудить результат',
    restart: 'Пройти ещё раз',
    others: 'Другие тесты',
    all: 'Все тесты',
  },
} satisfies Record<Lang, Record<string, string>>;

function ScaleBar({ scale, of }: { scale: ScaleResult; of: string }) {
  const span = scale.max - scale.min || 1;
  const position = ((scale.score - scale.min) / span) * 100;

  return (
    <div>
      <div className={styles.scaleHead}>
        <h3 className={styles.scaleTitle}>{scale.title}</h3>
        <p className={styles.scaleScore}>
          {formatScore(scale.score)}
          <span> {of} {formatScore(scale.max)}</span>
        </p>
      </div>

      <div className={styles.bar}>
        {scale.segments.map((segment) => (
          <span
            key={segment.id}
            className={`${styles.segment} ${toneClass[segment.tone] ?? ''}`}
            style={{ flexGrow: Math.max(segment.to - segment.from, 0.001) }}
            title={segment.label}
          />
        ))}
        <span className={styles.marker} style={{ left: `${position}%` }} aria-hidden="true" />
      </div>

      <p className={`${styles.bandLabel} ${toneClass[scale.band.tone] ?? ''}`}>{scale.band.label}</p>
      <p className={styles.bandText}>{scale.band.text}</p>
    </div>
  );
}

export function TestResult({ lang = 'uk', test, result, related, onRestart }: Props) {
  const text = t[lang];
  const bookingText = text.booking;
  const ref = useRef<HTMLElement>(null);

  // Останнє питання змінюється результатом на тому ж місці: без переносу фокуса
  // екранний диктор лишиться на кнопці, якої вже немає.
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);

  return (
    <section ref={ref} tabIndex={-1} aria-labelledby="test-result-title">
      <p className="eyebrow">{text.eyebrow}</p>
      <h2 id="test-result-title" className={styles.resultTitle}>
        {test.title}
        <span className="dot">.</span>
      </h2>

      {result.crisis && (
        <div className={styles.crisis} role="note">
          <b>{text.crisisTitle}</b> {text.crisisText}{' '}
          <a href={`tel:${site.crisisLine}`}>{site.crisisLine}</a>
          {text.crisisFree} <a href="tel:103">103</a> {text.or} <a href="tel:112">112</a>.
        </div>
      )}

      <div className={styles.scales}>
        {result.scales.map((scale) => (
          <ScaleBar key={scale.id} scale={scale} of={text.of} />
        ))}
      </div>

      {result.style && (
        <div className={styles.style}>
          <h3 className={styles.scaleTitle}>{result.style.label}</h3>
          <p className={styles.bandText}>{result.style.text}</p>
        </div>
      )}

      {result.behavior && test.behaviorNote && (
        <div className={styles.behavior} role="note">
          <b>{text.behavior}</b> {test.behaviorNote}
        </div>
      )}

      <p className={styles.disclaimer}>
        {text.disclaimer} {test.source}.
      </p>

      <div className={styles.softCta}>
        <p className={styles.softCtaText}>{text.soft}</p>
        <div className={`btns ${styles.actions}`}>
          <TelegramLink
            className="btn btn-fill"
            href={telegramLink(bookingText)}
            source="test_result_cta"
            testSlug={test.slug}
          >
            {text.discuss} <span className="arw">⟶</span>
          </TelegramLink>
          <button type="button" className="btn btn-line" onClick={onRestart}>
            {text.restart}
          </button>
        </div>
      </div>

      <div className={styles.related}>
        <p className={styles.relatedTitle}>{text.others}</p>
        <ul>
          {related.map((item) => (
            <li key={item.slug}>
              <Link href={testPath(item.slug, lang)}>{item.title}</Link>
            </li>
          ))}
          <li>
            <Link href={testsHubPathFor(lang)}>{text.all}</Link>
          </li>
        </ul>
      </div>
    </section>
  );
}
