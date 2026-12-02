import { articlesHubPath, visibleArticles } from '@/lib/articles';
import { type FooterTopic, footerSections, footerTopics } from '@/lib/content';
import { site } from '@/lib/site';
import { getTopic, topicPath } from '@/lib/topics';
import { Logo } from './Logo';
import { SocialLinks } from './SocialLinks';
import styles from './Footer.module.css';

/** Куди веде пункт, поки його тема ще не опублікована. */
const DRAFT_FALLBACK = '/#services';

function topicHref(item: FooterTopic): string {
  if (!('topicSlug' in item)) return item.href;
  return getTopic(item.topicSlug) ? topicPath(item.topicSlug) : DRAFT_FALLBACK;
}

export function Footer() {
  const year = new Date().getFullYear();
  // Хаб статей — єдине посилання на кластер з усіх сторінок сайту, тому він у
  // футері, а не лише в крихтах. Поки чернетки не опубліковані, пункт зникає:
  // вести з кожної сторінки на порожній список гірше, ніж не вести взагалі.
  const sections = visibleArticles().length > 0
    ? [...footerSections, { href: articlesHubPath, label: 'Статті' }]
    : footerSections;

  return (
    <footer className={styles.foot}>
      <div className="wrap">
        <div className={styles.grid}>
          <div className={styles.about}>
            <Logo />
            <p>
              Психолог, гештальт-терапевт у процесі сертифікації, фахівець з розладів харчової
              поведінки. Онлайн і офлайн у Києві. Робота з дорослими та підлітками.
            </p>
            <SocialLinks placement="footer" />
          </div>

          <nav aria-label="Розділи сайту">
            <h2 className={styles.colTitle}>Розділи</h2>
            <ul>
              {sections.map((item) => (
                <li key={item.label}>
                  <a href={item.href}>{item.label}</a>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Популярні запити">
            <h2 className={styles.colTitle}>Запити</h2>
            <ul>
              {footerTopics.map((item) => (
                <li key={item.label}>
                  <a href={topicHref(item)}>{item.label}</a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className={styles.bottom}>
          <span>
            © {year} {site.shortName}. Приватна практика.
          </span>
          <span>
            <a href="/#privacy">Конфіденційність і правила</a> ·{' '}
            <a href="/#pricing">Ціни</a> · <a href="/#contact">Запис</a>
          </span>
        </div>
      </div>
    </footer>
  );
}
