import type { Lang } from '@/lib/i18n';
import type { TopicSection } from '@/lib/topics';
import styles from './TopicPage.module.css';

const aria: Record<Lang, string> = { uk: 'Зміст сторінки', ru: 'Содержание страницы' };

/** Список підтем із якорями: орієнтир для читача і перелік розділів для краулера. */
export function TopicToc({
  sections,
  lang = 'uk',
}: {
  sections: readonly Pick<TopicSection, 'id' | 'heading'>[];
  lang?: Lang;
}) {
  return (
    <nav className={styles.toc} aria-label={aria[lang]}>
      <ul>
        {sections.map((section) => (
          <li key={section.id}>
            <a href={`#${section.id}`}>{section.heading}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
