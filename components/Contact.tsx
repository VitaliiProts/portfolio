import type { Lang } from '@/lib/i18n';
import { getContent } from '@/lib/i18n/content';
import { bookingLinkFor, formatPrice, prices, site } from '@/lib/site';
import { BookingForm } from './BookingForm';
import { PhoneIcon, PinIcon, WalletIcon } from './icons';
import { TelegramLink } from './TelegramLink';
import styles from './Contact.module.css';

const t = {
  uk: {
    eyebrow: 'Запис на консультацію',
    title: 'Запишіться сьогодні',
    lead: 'Напишіть у Telegram або залиште заявку. Відповідаю протягом дня, узгоджуємо час і формат. Усі звернення конфіденційні.',
    telegramNote: 'Найшвидший спосіб записатися — Telegram',
    place: 'Онлайн і Київ',
    placeNote: 'Відеозв’язок / месенджери або очна сесія',
    priceFrom: 'від',
    priceNote: 'Оплата напередодні — так час залишається за вами',
    cta: 'Відкрити Telegram',
  },
  ru: {
    eyebrow: 'Запись на консультацию',
    title: 'Запишитесь сегодня',
    lead: 'Напишите в Telegram или оставьте заявку. Отвечаю в течение дня, согласовываем время и формат. Все обращения конфиденциальны.',
    telegramNote: 'Самый быстрый способ записаться — Telegram',
    place: 'Онлайн и Киев',
    placeNote: 'Видеосвязь / мессенджеры или очная сессия',
    priceFrom: 'от',
    priceNote: 'Оплата накануне — так время остаётся за вами',
    cta: 'Открыть Telegram',
  },
} satisfies Record<Lang, Record<string, string>>;

export function Contact({ lang = 'uk' }: { lang?: Lang }) {
  const text = t[lang];
  const { contactSubjects } = getContent(lang);

  return (
    <section className={styles.contact} id="contact" aria-labelledby="contact-title">
      <div className="blob blob-b" aria-hidden="true" />

      <div className={`wrap ${styles.inner}`}>
        <div>
          <p className="eyebrow">{text.eyebrow}</p>
          <h2 id="contact-title">
            {text.title}
            <span className="dot">.</span>
          </h2>
          <p className="lead">{text.lead}</p>

          <div className={styles.info}>
            <div className={styles.infoRow}>
              <PhoneIcon />
              <div>
                <b>
                  <TelegramLink href={site.telegramUrl} source="contact_handle">
                    @{site.telegramHandle}
                  </TelegramLink>
                </b>
                <span>{text.telegramNote}</span>
              </div>
            </div>

            <div className={styles.infoRow}>
              <PinIcon />
              <div>
                <b>{text.place}</b>
                <span>{text.placeNote}</span>
              </div>
            </div>

            <div className={styles.infoRow}>
              <WalletIcon />
              <div>
                <b>
                  {text.priceFrom} {formatPrice(prices.individual)}
                </b>
                <span>{text.priceNote}</span>
              </div>
            </div>
          </div>

          <div className={`btns ${styles.actions}`}>
            <TelegramLink href={bookingLinkFor(lang)} source="contact_cta" className="btn btn-fill">
              {text.cta} <span className="arw">⟶</span>
            </TelegramLink>
          </div>
        </div>

        <BookingForm lang={lang} subjects={contactSubjects} />
      </div>
    </section>
  );
}
