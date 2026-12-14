import type { Metadata } from 'next';
import Link from 'next/link';
import { type Lang, localePath } from '@/lib/i18n';
import styles from './NotFoundPage.module.css';

const t = {
  uk: {
    title: 'Сторінку не знайдено',
    eyebrow: 'Помилка 404',
    lead: 'Схоже, такої сторінки не існує. Поверніться на головну — там усе про терапію, ціни та запис.',
    home: 'На головну',
  },
  ru: {
    title: 'Страница не найдена',
    eyebrow: 'Ошибка 404',
    lead: 'Похоже, такой страницы не существует. Вернитесь на главную — там всё о терапии, ценах и записи.',
    home: 'На главную',
  },
} satisfies Record<Lang, Record<string, string>>;

export function notFoundMetadata(lang: Lang): Metadata {
  return { title: t[lang].title, robots: { index: false, follow: false } };
}

export function NotFoundPage({ lang }: { lang: Lang }) {
  const text = t[lang];

  return (
    <section className={styles.notFound}>
      <div className={`wrap ${styles.inner}`}>
        <p className="eyebrow">{text.eyebrow}</p>
        <h1>
          {text.title}
          <span className="dot">.</span>
        </h1>
        <p className={`lead ${styles.lead}`}>{text.lead}</p>
        <Link href={localePath(lang, '/')} className="btn btn-fill">
          {text.home} <span className="arw">⟶</span>
        </Link>
      </div>
    </section>
  );
}
