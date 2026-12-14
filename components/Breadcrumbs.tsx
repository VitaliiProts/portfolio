import Link from 'next/link';
import { type Lang, localePath } from '@/lib/i18n';
import styles from './Breadcrumbs.module.css';

/** `path` — уже мовна адреса (topicPath(slug, lang) тощо). */
export type Crumb = { name: string; path: string };

const t: Record<Lang, { home: string; aria: string }> = {
  uk: { home: 'Головна', aria: 'Навігація сторінками' },
  ru: { home: 'Главная', aria: 'Навигация по страницам' },
};

/** «Головна» додається автоматично; trail — лише подальші рівні. */
export function Breadcrumbs({ trail, lang = 'uk' }: { trail: readonly Crumb[]; lang?: Lang }) {
  const items: readonly Crumb[] = [{ name: t[lang].home, path: localePath(lang, '/') }, ...trail];

  return (
    <nav className={styles.crumbs} aria-label={t[lang].aria}>
      {items.map((item, index) => {
        const isLast = index === items.length - 1;

        return (
          <span key={item.path} className={styles.crumb}>
            {isLast ? (
              <span aria-current="page">{item.name}</span>
            ) : (
              <>
                <Link href={item.path}>{item.name}</Link>
                <span aria-hidden="true"> · </span>
              </>
            )}
          </span>
        );
      })}
    </nav>
  );
}
