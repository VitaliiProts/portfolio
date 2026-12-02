import type { Metadata } from 'next';
import Link from 'next/link';
import { About } from '@/components/About';
import { Certificates } from '@/components/Certificates';
import { JsonLd } from '@/components/JsonLd';
import { TelegramLink } from '@/components/TelegramLink';
import { articlePath, articlesHubPath, visibleArticles } from '@/lib/articles';
import { buildAboutJsonLd } from '@/lib/jsonLd';
import { pageMetadata } from '@/lib/metadata';
import { aboutPath, telegramLink } from '@/lib/site';
import { topicPath, visibleTopics } from '@/lib/topics';
import styles from './page.module.css';

/** Скільки свіжих статей показувати: решта — за посиланням на хаб. */
const LATEST_ARTICLES = 6;

export const metadata: Metadata = pageMetadata({
  path: aboutPath,
  title: 'Про психолога: освіта, досвід, сертифікати',
  description:
    'Крістель Кравець — психолог і гештальт-терапевт у процесі сертифікації, фахівець з РХП. 8+ років у психотерапії, освіта, супервізія, сертифікати.',
  type: 'profile',
});

export default function AboutPage() {
  const topics = visibleTopics();
  const articles = [...visibleArticles()]
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, LATEST_ARTICLES);

  return (
    <>
      <About variant="page" />
      <Certificates />

      <section className={styles.more} aria-label="Напрями роботи й статті">
        <div className={`wrap ${styles.inner}`}>
          {topics.length > 0 && (
            <div className={styles.block}>
              <h2>З чим я працюю</h2>
              <ul>
                {topics.map((topic) => (
                  <li key={topic.slug}>
                    <Link href={topicPath(topic.slug)}>{topic.h1}</Link>
                    <p>{topic.description}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {articles.length > 0 && (
            <div className={styles.block}>
              <h2>Мої статті</h2>
              <ul>
                {articles.map((article) => (
                  <li key={article.slug}>
                    <Link href={articlePath(article.slug)}>{article.h1}</Link>
                    <p>{article.summary}</p>
                  </li>
                ))}
              </ul>
              <p className={styles.all}>
                <Link href={articlesHubPath}>Усі статті ⟶</Link>
              </p>
            </div>
          )}

          <div className={styles.block}>
            <h2>Записатися на сесію</h2>
            <p>
              Напишіть мені в Telegram — відповім протягом дня і разом визначимо, з чого почати.
            </p>
            <TelegramLink
              href={telegramLink('Вітаю, хочу записатися на консультацію')}
              source="about_cta"
              className="btn btn-fill"
            >
              Написати мені <span className="arw">&#x27F6;</span>
            </TelegramLink>
          </div>
        </div>
      </section>

      <JsonLd data={buildAboutJsonLd()} />
    </>
  );
}
