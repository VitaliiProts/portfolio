'use client';

import Image from 'next/image';
import type { Service } from '@/lib/content';
import type { Lang } from '@/lib/i18n';
import { ChevronLeftIcon, ChevronRightIcon, ServiceIcon } from './icons';
import { useCarousel } from './useCarousel';
import styles from './Services.module.css';

const t = {
  uk: {
    eyebrow: 'З чим працюю',
    title: 'Запити, з якими звертаються',
    lead: 'Я допомагаю з різними видами розладів харчової поведінки (анорексія, булімія, компульсивне переїдання), тривожні стани та тривожні розлади, депресія. Також працюю з прийняттям себе, кордонами, відносинами та особистісними кризами.',
    book: 'Обрати час',
    more: 'Детальніше',
    prev: 'Попередні запити',
    next: 'Наступні запити',
  },
  ru: {
    eyebrow: 'С чем работаю',
    title: 'Запросы, с которыми обращаются',
    lead: 'Я помогаю при разных видах расстройств пищевого поведения (анорексия, булимия, компульсивное переедание), тревожных состояниях и тревожных расстройствах, депрессии. Также работаю с принятием себя, границами, отношениями и личностными кризисами.',
    book: 'Выбрать время',
    more: 'Подробнее',
    prev: 'Предыдущие запросы',
    next: 'Следующие запросы',
  },
} satisfies Record<Lang, Record<string, string>>;

/** Картки передає серверна сторінка: клієнт не тягне тексти всіх мов. */
export function Services({ lang = 'uk', items }: { lang?: Lang; items: readonly Service[] }) {
  const text = t[lang];
  const { railRef, scrollPrev, scrollNext, atStart, atEnd } = useCarousel<HTMLDivElement>(
    `.${styles.card}`,
  );

  return (
    <section className={styles.services} id="services" aria-labelledby="services-title">
      <div className="wrap">
        <div className={styles.head}>
          <div>
            <p className="eyebrow">{text.eyebrow}</p>
            <h2 id="services-title">
              {text.title}
              <span className="dot">.</span>
            </h2>
            <p className={`lead ${styles.headLead}`}>{text.lead}</p>
          </div>
          <div className="btns">
            <a href="#contact" className="btn btn-fill">
              {text.book} <span className="arw">⟶</span>
            </a>
            <a href="#topics" className="btn btn-line">
              {text.more}
            </a>
          </div>
        </div>

        <div className={styles.railWrap}>
          <button
            type="button"
            className={`${styles.railBtn} ${styles.prev}`}
            onClick={scrollPrev}
            disabled={atStart}
            aria-label={text.prev}
          >
            <ChevronLeftIcon />
          </button>

          <div className={styles.rail} ref={railRef} tabIndex={0} role="group" aria-label={text.title}>
            {items.map((service) => (
              <article key={service.id} className={styles.card}>
                <Image
                  className={styles.bg}
                  src={service.image}
                  alt={service.imageAlt}
                  fill
                  sizes="(max-width: 900px) 85vw, 33vw"
                />
                <ServiceIcon name={service.icon} className={styles.ico} />
                <h3>{service.title}</h3>
                <p className={styles.meta}>{service.meta}</p>
                <p className={styles.text}>{service.description}</p>
              </article>
            ))}
          </div>

          <button
            type="button"
            className={`${styles.railBtn} ${styles.next}`}
            onClick={scrollNext}
            disabled={atEnd}
            aria-label={text.next}
          >
            <ChevronRightIcon />
          </button>
        </div>
      </div>
    </section>
  );
}
