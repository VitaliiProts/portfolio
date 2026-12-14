import Link from 'next/link';
import { formatArticleDate } from '@/lib/articles/format';
import { type Lang, localePath } from '@/lib/i18n';
import { aboutPath, siteText } from '@/lib/site';
import styles from './ArticlePage.module.css';

const t = {
  uk: { role: 'психолог і гештальт-терапевт у процесі сертифікації', updated: 'оновлено' },
  ru: { role: 'психолог и гештальт-терапевт в процессе сертификации', updated: 'обновлено' },
} satisfies Record<Lang, Record<string, string>>;

/**
 * Видимі автор і дата. Для читача це ознака, що текст написала конкретна
 * фахівчиня, для моделі — єдине місце, де ім'я автора стоїть поруч із датою
 * оновлення в машинно-читабельному вигляді.
 */
export function ArticleMeta({ updatedAt, lang = 'uk' }: { updatedAt: string; lang?: Lang }) {
  const text = t[lang];

  return (
    <p className={styles.meta}>
      <Link href={localePath(lang, aboutPath)}>{siteText[lang].shortName}</Link>, {text.role}{' '}
      <span aria-hidden="true">·</span> {text.updated}{' '}
      <time dateTime={updatedAt}>{formatArticleDate(updatedAt, lang)}</time>
    </p>
  );
}
