import type { Lang } from '@/lib/i18n';
import { site } from '@/lib/site';
import styles from './CrisisBar.module.css';

export function CrisisBar({ lang = 'uk' }: { lang?: Lang }) {
  const line = <a href={`tel:${site.crisisLine}`}>{site.crisisLine}</a>;

  if (lang === 'ru') {
    return (
      <aside className={styles.crisis} aria-label="Неотложная помощь">
        Если состояние острое и помощь нужна прямо сейчас —{' '}
        <b>Линия предотвращения самоубийств {line}</b> (бесплатно, круглосуточно). Если есть
        угроза жизни — <a href="tel:103">103</a> или <a href="tel:112">112</a>.
      </aside>
    );
  }

  return (
    <aside className={styles.crisis} aria-label="Невідкладна допомога">
      Якщо стан гострий і допомога потрібна просто зараз —{' '}
      <b>Лінія запобігання самогубствам {line}</b> (безкоштовно, цілодобово). Якщо є загроза
      життю — <a href="tel:103">103</a> або <a href="tel:112">112</a>.
    </aside>
  );
}
