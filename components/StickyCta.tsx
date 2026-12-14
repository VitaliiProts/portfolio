import { type Lang, localePath } from '@/lib/i18n';
import { bookingLinkFor } from '@/lib/site';
import { TelegramLink } from './TelegramLink';
import styles from './StickyCta.module.css';

const t: Record<Lang, { aria: string; prices: string }> = {
  uk: { aria: 'Швидкий запис', prices: 'Ціни' },
  ru: { aria: 'Быстрая запись', prices: 'Цены' },
};

/** Мобільна панель швидкого запису — головний драйвер конверсії на телефонах. */
export function StickyCta({ lang = 'uk' }: { lang?: Lang }) {
  return (
    <aside className={styles.sticky} aria-label={t[lang].aria}>
      <TelegramLink className="btn btn-fill" href={bookingLinkFor(lang)} source="sticky_cta">
        Telegram
      </TelegramLink>
      <a className="btn btn-line" href={localePath(lang, '/#pricing')}>
        {t[lang].prices}
      </a>
    </aside>
  );
}
