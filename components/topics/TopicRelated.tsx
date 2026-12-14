import Link from 'next/link';
import type { Lang } from '@/lib/i18n';
import { childrenOf, getTopic, siblingsOf, type TopicDefinition, topicPath } from '@/lib/topics';
import styles from './TopicPage.module.css';

const heading: Record<Lang, string> = { uk: 'Суміжні теми', ru: 'Смежные темы' };

/**
 * Хаб веде на дітей, дитина — на хаб і сестер. Анкор дорівнює h1 цільової
 * сторінки: описове посилання і для читача, і для пошуку.
 */
export function TopicRelated({ topic, lang = 'uk' }: { topic: TopicDefinition; lang?: Lang }) {
  const parent = topic.parent ? getTopic(topic.parent, lang) : undefined;
  const related = parent ? [parent, ...siblingsOf(topic, lang)] : childrenOf(topic.slug, lang);

  if (related.length === 0) return null;

  return (
    <section className={styles.related} aria-labelledby="related-title">
      <h2 id="related-title">{heading[lang]}</h2>

      <ul>
        {related.map((item) => (
          <li key={item.slug}>
            <Link href={topicPath(item.slug, lang)}>{item.h1}</Link>
            <p>{item.description}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
