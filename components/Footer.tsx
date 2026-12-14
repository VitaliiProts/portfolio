import { articlesHubPathFor, visibleArticles } from '@/lib/articles';
import type { FooterTopic } from '@/lib/content';
import { type Lang, localePath } from '@/lib/i18n';
import { getContent } from '@/lib/i18n/content';
import { siteText } from '@/lib/site';
import { getTopic, topicPath } from '@/lib/topics';
import { Logo } from './Logo';
import { SocialLinks } from './SocialLinks';
import styles from './Footer.module.css';

/** Куди веде пункт, поки його тема ще не опублікована. */
const DRAFT_FALLBACK = '/#services';

const t: Record<
  Lang,
  {
    about: string;
    sectionsAria: string;
    sections: string;
    topicsAria: string;
    topics: string;
    articles: string;
    practice: string;
    privacy: string;
    prices: string;
    booking: string;
  }
> = {
  uk: {
    about:
      'Психолог, гештальт-терапевт у процесі сертифікації, фахівець з розладів харчової поведінки. Онлайн і офлайн у Києві. Робота з дорослими та підлітками.',
    sectionsAria: 'Розділи сайту',
    sections: 'Розділи',
    topicsAria: 'Популярні запити',
    topics: 'Запити',
    articles: 'Статті',
    practice: 'Приватна практика.',
    privacy: 'Конфіденційність і правила',
    prices: 'Ціни',
    booking: 'Запис',
  },
  ru: {
    about:
      'Психолог, гештальт-терапевт в процессе сертификации, специалист по расстройствам пищевого поведения. Онлайн и офлайн в Киеве. Работа со взрослыми и подростками.',
    sectionsAria: 'Разделы сайта',
    sections: 'Разделы',
    topicsAria: 'Популярные запросы',
    topics: 'Запросы',
    articles: 'Статьи',
    practice: 'Частная практика.',
    privacy: 'Конфиденциальность и правила',
    prices: 'Цены',
    booking: 'Запись',
  },
};

function topicHref(item: FooterTopic, lang: Lang): string {
  if (!('topicSlug' in item)) return localePath(lang, item.href);
  return getTopic(item.topicSlug, lang)
    ? topicPath(item.topicSlug, lang)
    : localePath(lang, DRAFT_FALLBACK);
}

export function Footer({ lang = 'uk' }: { lang?: Lang }) {
  const year = new Date().getFullYear();
  const text = t[lang];
  const { footerSections, footerTopics } = getContent(lang);
  // Хаб статей — єдине посилання на кластер з усіх сторінок сайту, тому він у
  // футері, а не лише в крихтах. Поки чернетки не опубліковані, пункт зникає:
  // вести з кожної сторінки на порожній список гірше, ніж не вести взагалі.
  const sections = [
    ...footerSections.map((item) => ({ href: localePath(lang, item.href), label: item.label })),
    ...(visibleArticles(lang).length > 0
      ? [{ href: articlesHubPathFor(lang), label: text.articles }]
      : []),
  ];

  return (
    <footer className={styles.foot}>
      <div className="wrap">
        <div className={styles.grid}>
          <div className={styles.about}>
            <Logo lang={lang} />
            <p>{text.about}</p>
            <SocialLinks placement="footer" lang={lang} />
          </div>

          <nav aria-label={text.sectionsAria}>
            <h2 className={styles.colTitle}>{text.sections}</h2>
            <ul>
              {sections.map((item) => (
                <li key={item.label}>
                  <a href={item.href}>{item.label}</a>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label={text.topicsAria}>
            <h2 className={styles.colTitle}>{text.topics}</h2>
            <ul>
              {footerTopics.map((item) => (
                <li key={item.label}>
                  <a href={topicHref(item, lang)}>{item.label}</a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className={styles.bottom}>
          <span>
            © {year} {siteText[lang].shortName}. {text.practice}
          </span>
          <span>
            <a href={localePath(lang, '/#privacy')}>{text.privacy}</a> ·{' '}
            <a href={localePath(lang, '/#pricing')}>{text.prices}</a> ·{' '}
            <a href={localePath(lang, '/#contact')}>{text.booking}</a>
          </span>
        </div>
      </div>
    </footer>
  );
}
