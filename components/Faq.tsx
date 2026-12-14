import type { Accordion } from '@/lib/content';
import type { Lang } from '@/lib/i18n';
import { AccordionList } from './AccordionList';
import styles from './Faq.module.css';

const t = {
  uk: {
    eyebrow: 'Поширені запитання',
    heading: 'Відповіді на важливі питання',
    lead: 'Про підхід, формат сесій, конфіденційність і оплату.',
  },
  ru: {
    eyebrow: 'Частые вопросы',
    heading: 'Ответы на важные вопросы',
    lead: 'О подходе, формате сессий, конфиденциальности и оплате.',
  },
} satisfies Record<Lang, Record<string, string>>;

export function Faq({
  lang = 'uk',
  items,
  eyebrow,
  heading,
  lead,
}: {
  lang?: Lang;
  items: readonly Accordion[];
  eyebrow?: string;
  heading?: string;
  lead?: string;
}) {
  const text = t[lang];

  return (
    <section className={styles.steps} id="faq" aria-labelledby="faq-title">
      <div className="wrap">
        <div className={styles.head}>
          <p className="eyebrow">{eyebrow ?? text.eyebrow}</p>
          <h2 id="faq-title">
            {heading ?? text.heading}
            <span className="dot">.</span>
          </h2>
          <p className="lead">{lead ?? text.lead}</p>
        </div>

        <div className={styles.list}>
          <AccordionList items={items} defaultOpenFirst />
        </div>
      </div>
    </section>
  );
}
