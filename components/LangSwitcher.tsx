'use client';

import { usePathname } from 'next/navigation';
import { type Lang, langs, localeInfo, localePath, splitLocalePath } from '@/lib/i18n';
import styles from './Header.module.css';

type Props = {
  lang: Lang;
  /** Нейтральні шляхи кожної мови з сервера — див. pathsFor(). */
  paths: Readonly<Record<Lang, readonly string[]>>;
};

const aria: Record<Lang, string> = { uk: 'Мова сайту', ru: 'Язык сайта' };

/**
 * Перемикач веде на ту саму сторінку іншою мовою. Якщо перекладу цієї сторінки
 * немає — на головну потрібної мови, а не в 404. Звичайне посилання, а не
 * клієнтський перехід: мовні версії мають окремі кореневі layout-и.
 *
 * Мова, якої немає на проді (paths порожній), у перемикач не потрапляє; коли
 * лишається одна мова, перемикача немає зовсім.
 */
export function LangSwitcher({ lang, paths }: Props) {
  const pathname = usePathname() ?? '/';
  const { path } = splitLocalePath(pathname);
  const available = langs.filter((item) => (paths[item]?.length ?? 0) > 0);

  if (available.length < 2) return null;

  return (
    <nav className={styles.langs} aria-label={aria[lang]}>
      {available.map((item) => {
        if (item === lang) {
          return (
            <span key={item} className={styles.langCurrent} aria-current="true">
              {localeInfo[item].short}
            </span>
          );
        }

        const target = paths[item]?.includes(path) ? path : '/';

        return (
          <a
            key={item}
            href={localePath(item, target)}
            hrefLang={localeInfo[item].htmlLang}
            lang={localeInfo[item].htmlLang}
            aria-label={localeInfo[item].name}
            className={styles.langLink}
          >
            {localeInfo[item].short}
          </a>
        );
      })}
    </nav>
  );
}
