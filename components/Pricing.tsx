import type { Lang } from '@/lib/i18n';
import { getContent } from '@/lib/i18n/content';
import { formatPrice } from '@/lib/site';
import { TelegramLink } from './TelegramLink';
import styles from './Pricing.module.css';

const t = {
  uk: {
    eyebrow: 'Сесії та оплата',
    title: 'Прозорі ціни',
    lead: 'Без прихованих платежів. Оплата — за добу до зустрічі: так ваш час закріплюється в розкладі. Плани змінилися? Просто напишіть мені не пізніше ніж за 24 години.',
    cta: 'Записатися',
  },
  ru: {
    eyebrow: 'Сессии и оплата',
    title: 'Прозрачные цены',
    lead: 'Без скрытых платежей. Оплата — за сутки до встречи: так ваше время закрепляется в расписании. Планы изменились? Просто напишите мне не позже чем за 24 часа.',
    cta: 'Записаться',
  },
} satisfies Record<Lang, Record<string, string>>;

export function Pricing({ lang = 'uk' }: { lang?: Lang }) {
  const text = t[lang];
  const { plans } = getContent(lang);

  return (
    <section className={styles.pricing} id="pricing" aria-labelledby="pricing-title">
      <div className="wrap">
        <div className={styles.head}>
          <p className="eyebrow">{text.eyebrow}</p>
          <h2 id="pricing-title">
            {text.title}
            <span className="dot">.</span>
          </h2>
          <p className="lead">{text.lead}</p>
        </div>

        <div className={styles.grid}>
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`${styles.plan} ${plan.featured ? styles.featured : ''}`}
            >
              <span className={styles.tag}>{plan.tag}</span>
              <h3>{plan.title}</h3>
              <p className={styles.amount}>
                {formatPrice(plan.price)} <small>{plan.unit}</small>
              </p>
              <ul>
                {plan.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
              <TelegramLink
                href={plan.href}
                source={plan.ctaSource}
                className={`btn ${plan.featured ? 'btn-fill' : 'btn-line'}`}
              >
                {text.cta}
              </TelegramLink>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
