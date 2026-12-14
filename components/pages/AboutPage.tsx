import type { Metadata } from 'next';
import Link from 'next/link';
import { About } from '@/components/About';
import { Certificates } from '@/components/Certificates';
import { JsonLd } from '@/components/JsonLd';
import { TelegramLink } from '@/components/TelegramLink';
import { articlePath, articlesHubPathFor, visibleArticles } from '@/lib/articles';
import type { Lang } from '@/lib/i18n';
import { staticPageLangs } from '@/lib/i18n/routes';
import { buildAboutJsonLd } from '@/lib/jsonLd';
import { pageMetadata } from '@/lib/metadata';
import { aboutPath, bookingLinkFor } from '@/lib/site';
import { topicPath, visibleTopics } from '@/lib/topics';
import styles from './AboutPage.module.css';

/** Скільки свіжих статей показувати: решта — за посиланням на хаб. */
const LATEST_ARTICLES = 6;

const t = {
  uk: {
    title: 'Про психолога: освіта, досвід, сертифікати',
    description:
      'Крістель Кравець — психолог і гештальт-терапевт у процесі сертифікації, фахівець з РХП. 8+ років у психотерапії, освіта, супервізія, сертифікати.',
    aria: 'Напрями роботи й статті',
    topics: 'З чим я працюю',
    articles: 'Мої статті',
    all: 'Усі статті ⟶',
    book: 'Записатися на сесію',
    bookText: 'Напишіть мені в Telegram — відповім протягом дня і разом визначимо, з чого почати.',
    cta: 'Написати мені',
  },
  ru: {
    title: 'О психологе: образование, опыт, сертификаты',
    description:
      'Кристель Кравец — психолог и гештальт-терапевт в процессе сертификации, специалист по РПП. 8+ лет в психотерапии, образование, супервизия, сертификаты.',
    aria: 'Направления работы и статьи',
    topics: 'С чем я работаю',
    articles: 'Мои статьи',
    all: 'Все статьи ⟶',
    book: 'Записаться на сессию',
    bookText: 'Напишите мне в Telegram — отвечу в течение дня, и вместе определим, с чего начать.',
    cta: 'Написать мне',
  },
} satisfies Record<Lang, Record<string, string>>;

export function aboutMetadata(lang: Lang): Metadata {
  return pageMetadata({
    path: aboutPath,
    lang,
    available: staticPageLangs(),
    title: t[lang].title,
    description: t[lang].description,
    type: 'profile',
  });
}

export function AboutPage({ lang }: { lang: Lang }) {
  const text = t[lang];
  const topics = visibleTopics(lang);
  const articles = [...visibleArticles(lang)]
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, LATEST_ARTICLES);

  return (
    <>
      <About variant="page" lang={lang} />
      <Certificates lang={lang} />

      <section className={styles.more} aria-label={text.aria}>
        <div className={`wrap ${styles.inner}`}>
          {topics.length > 0 && (
            <div className={styles.block}>
              <h2>{text.topics}</h2>
              <ul>
                {topics.map((topic) => (
                  <li key={topic.slug}>
                    <Link href={topicPath(topic.slug, lang)}>{topic.h1}</Link>
                    <p>{topic.description}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {articles.length > 0 && (
            <div className={styles.block}>
              <h2>{text.articles}</h2>
              <ul>
                {articles.map((article) => (
                  <li key={article.slug}>
                    <Link href={articlePath(article.slug, lang)}>{article.h1}</Link>
                    <p>{article.summary}</p>
                  </li>
                ))}
              </ul>
              <p className={styles.all}>
                <Link href={articlesHubPathFor(lang)}>{text.all}</Link>
              </p>
            </div>
          )}

          <div className={styles.block}>
            <h2>{text.book}</h2>
            <p>{text.bookText}</p>
            <TelegramLink href={bookingLinkFor(lang)} source="about_cta" className="btn btn-fill">
              {text.cta} <span className="arw">&#x27F6;</span>
            </TelegramLink>
          </div>
        </div>
      </section>

      <JsonLd data={buildAboutJsonLd(lang)} />
    </>
  );
}
