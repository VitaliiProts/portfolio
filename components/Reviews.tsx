'use client';

import type { Review } from '@/lib/content';
import type { Lang } from '@/lib/i18n';
import { ChevronLeftIcon, ChevronRightIcon } from './icons';
import { useCarousel } from './useCarousel';
import styles from './Reviews.module.css';

const t = {
  uk: {
    eyebrow: 'Відгуки клієнтів',
    heading: 'Що кажуть клієнти',
    prev: 'Попередні відгуки',
    next: 'Наступні відгуки',
    rail: 'Відгуки клієнтів',
    rating: 'оцінка',
  },
  ru: {
    eyebrow: 'Отзывы клиентов',
    heading: 'Что говорят клиенты',
    prev: 'Предыдущие отзывы',
    next: 'Следующие отзывы',
    rail: 'Отзывы клиентов',
    rating: 'оценка',
  },
} satisfies Record<Lang, Record<string, string>>;

/** Відгук для показу: теги вже перекладені на сервері (reviewTagLabel). */
export type ReviewCard = Pick<Review, 'quote' | 'author' | 'rating'> & { tags: readonly string[] };

export function Reviews({
  lang = 'uk',
  items,
  eyebrow,
  heading,
}: {
  lang?: Lang;
  items: readonly ReviewCard[];
  eyebrow?: string;
  heading?: string;
}) {
  const text = t[lang];
  const { railRef, scrollPrev, scrollNext, atStart, atEnd } = useCarousel<HTMLDivElement>(
    `.${styles.rev}`,
  );

  return (
    <section className={styles.reviews} id="reviews" aria-labelledby="reviews-title">
      <div className="wrap">
        <div className={styles.head}>
          <div>
            <p className={`eyebrow ${styles.eyebrow}`}>{eyebrow ?? text.eyebrow}</p>
            <h2 id="reviews-title" className={styles.title}>
              {heading ?? text.heading}
              <span className="dot">.</span>
            </h2>
          </div>
          <div className={styles.nav}>
            <button
              type="button"
              className={styles.navBtn}
              onClick={scrollPrev}
              disabled={atStart}
              aria-label={text.prev}
            >
              <ChevronLeftIcon />
            </button>
            <button
              type="button"
              className={styles.navBtn}
              onClick={scrollNext}
              disabled={atEnd}
              aria-label={text.next}
            >
              <ChevronRightIcon />
            </button>
          </div>
        </div>

        <div className={styles.rail} ref={railRef} tabIndex={0} role="group" aria-label={text.rail}>
          {items.map((review) => (
            <article key={review.quote.slice(0, 40)} className={styles.rev}>
              <span className="stars" aria-hidden="true">
                ★★★★★
              </span>
              <p>{review.quote}</p>
              <div className={styles.who}>
                {review.author}
                {/* Один рядок, а не кілька виразів: інакше React розбиває підпис
                    на текстові вузли з коментарями-роздільниками в HTML. */}
                <small>{`${review.tags.join(' · ')} · ${text.rating} ${review.rating}/5`}</small>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
