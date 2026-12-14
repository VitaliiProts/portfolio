import Image from 'next/image';
import Link from 'next/link';
import type { Lang } from '@/lib/i18n';
import { getContent } from '@/lib/i18n/content';
import { getTopic, topicPath } from '@/lib/topics';
import styles from './Topics.module.css';

/**
 * Пункт акордеону → сторінка теми, за позицією в `topics` з lib/content*.ts:
 * порядок пунктів однаковий в усіх мовах, а текст питання — ні. Пункти без
 * сторінки лишаються текстом.
 */
const TOPIC_SLUGS: readonly (string | undefined)[] = ['eating-disorders', 'anxiety-and-panic-attacks'];

const t = {
  uk: {
    eyebrow: 'Коли варто прийти',
    titleA: 'З чим я можу',
    titleB: 'допомогти',
    lead: 'Не обов’язково чекати, поки стане нестерпно. Ось із чим найчастіше звертаються.',
    cta: 'Написати мені',
    photo: 'Сертифікат — гештальт-підхід у роботі з панічними атаками',
  },
  ru: {
    eyebrow: 'Когда стоит прийти',
    titleA: 'С чем я могу',
    titleB: 'помочь',
    lead: 'Не обязательно ждать, пока станет невыносимо. Вот с чем чаще всего обращаются.',
    cta: 'Написать мне',
    photo: 'Сертификат — гештальт-подход в работе с паническими атаками',
  },
} satisfies Record<Lang, Record<string, string>>;

export function Topics({ lang = 'uk' }: { lang?: Lang }) {
  const text = t[lang];
  const { topics } = getContent(lang);

  return (
    <section className={styles.reach} id="topics" aria-labelledby="topics-title">
      <div className="blob blob-b" aria-hidden="true" />

      <div className={`wrap ${styles.inner}`}>
        <div>
          <p className="eyebrow">{text.eyebrow}</p>
          {/* Пробіл перед <br> — інакше в екстрагованому тексті «можудопомогти». */}
          <h2 id="topics-title">
            {text.titleA}{' '}
            <br />
            {text.titleB}
            <span className="dot">.</span>
          </h2>
          <p className={`lead ${styles.lead}`}>{text.lead}</p>

          <ul className={styles.topics}>
            {topics.map((item, index) => {
              const slug = TOPIC_SLUGS[index];
              const topic = slug ? getTopic(slug, lang) : undefined;

              return (
                <li key={item.question}>
                  {topic ? (
                    <Link href={topicPath(topic.slug, lang)} className={styles.topicLink}>
                      {topic.h1}
                    </Link>
                  ) : (
                    <span className={styles.topicName}>{item.question}</span>
                  )}
                  <p>{item.answer}</p>
                </li>
              );
            })}
          </ul>

          <div className={`btns ${styles.actions}`}>
            <a href="#contact" className="btn btn-fill">
              {text.cta} <span className="arw">&#x27F6;</span>
            </a>
          </div>
        </div>

        <div className="photo arch-leaf cert-frame">
          <Image
            src="/kristel-sertifikat7.webp"
            alt={text.photo}
            fill
            sizes="(max-width: 900px) 90vw, 45vw"
          />
        </div>
      </div>
    </section>
  );
}
