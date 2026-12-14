'use client';

import { useId, useState, type FormEvent } from 'react';
import { trackTelegramClick } from '@/lib/analytics';
import { attributionSuffix } from '@/lib/attribution';
import type { Lang } from '@/lib/i18n';
import { telegramLink } from '@/lib/site';
import styles from './Contact.module.css';

type Errors = Partial<Record<'name' | 'contact', string>>;

const t = {
  uk: {
    nameError: 'Вкажіть, як до вас звертатися.',
    contactError: 'Залиште контакт, щоб я могла відповісти.',
    greeting: 'Вітаю! Хочу записатися на консультацію.',
    nameLine: "Ім'я",
    contactLine: 'Контакт',
    subjectLine: 'Запит',
    detailsLine: 'Деталі',
    nameLabel: "Ім'я",
    namePlaceholder: 'Як до вас звертатися (можна псевдонім)',
    contactLabel: 'Телефон або Telegram',
    subjectLabel: 'З чим потрібна допомога',
    messageLabel: 'Коротко про запит',
    messagePlaceholder: 'Кілька речень — цього достатньо',
    contactPlaceholder: '@username або +380…',
    submit: 'Надіслати в Telegram',
    note: 'Заявка відкриє Telegram із готовим текстом. Ні до чого не зобов’язує.',
    privacy: 'Конфіденційність',
    sent: 'Дякую. Відкриваю Telegram — надішліть повідомлення, і я відповім.',
  },
  ru: {
    nameError: 'Укажите, как к вам обращаться.',
    contactError: 'Оставьте контакт, чтобы я могла ответить.',
    greeting: 'Здравствуйте! Хочу записаться на консультацию.',
    nameLine: 'Имя',
    contactLine: 'Контакт',
    subjectLine: 'Запрос',
    detailsLine: 'Детали',
    nameLabel: 'Имя',
    namePlaceholder: 'Как к вам обращаться (можно псевдоним)',
    contactLabel: 'Телефон или Telegram',
    subjectLabel: 'С чем нужна помощь',
    messageLabel: 'Коротко о запросе',
    messagePlaceholder: 'Нескольких предложений достаточно',
    contactPlaceholder: '@username или +380…',
    submit: 'Отправить в Telegram',
    note: 'Заявка откроет Telegram с готовым текстом. Ни к чему не обязывает.',
    privacy: 'Конфиденциальность',
    sent: 'Спасибо. Открываю Telegram — отправьте сообщение, и я отвечу.',
  },
} satisfies Record<Lang, Record<string, string>>;

type Props = {
  lang?: Lang;
  /** Варіанти запиту передає серверний компонент: клієнт не тягне тексти всіх мов. */
  subjects: readonly string[];
};

export function BookingForm({ lang = 'uk', subjects }: Props) {
  const id = useId();
  const text = t[lang];
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const data = new FormData(event.currentTarget);
    const name = String(data.get('name') ?? '').trim();
    const contact = String(data.get('contact') ?? '').trim();
    const subject = String(data.get('subject') ?? '');
    const message = String(data.get('message') ?? '').trim();

    const nextErrors: Errors = {};
    if (!name) nextErrors.name = text.nameError;
    if (!contact) nextErrors.contact = text.contactError;

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const body = [
      text.greeting,
      `${text.nameLine}: ${name}`,
      `${text.contactLine}: ${contact}`,
      `${text.subjectLine}: ${subject}`,
      message && `${text.detailsLine}: ${message}`,
    ]
      .filter(Boolean)
      .join('\n');

    setSent(true);
    trackTelegramClick('contact_form');
    window.open(telegramLink(body + attributionSuffix()), '_blank', 'noopener,noreferrer');
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.field}>
        <label htmlFor={`${id}-name`}>{text.nameLabel}</label>
        <input
          id={`${id}-name`}
          name="name"
          type="text"
          autoComplete="name"
          placeholder={text.namePlaceholder}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? `${id}-name-error` : undefined}
        />
        {errors.name && (
          <p id={`${id}-name-error`} className={styles.error} role="alert">
            {errors.name}
          </p>
        )}
      </div>

      <div className={styles.field}>
        <label htmlFor={`${id}-contact`}>{text.contactLabel}</label>
        <input
          id={`${id}-contact`}
          name="contact"
          type="text"
          autoComplete="tel"
          placeholder={text.contactPlaceholder}
          aria-invalid={Boolean(errors.contact)}
          aria-describedby={errors.contact ? `${id}-contact-error` : undefined}
        />
        {errors.contact && (
          <p id={`${id}-contact-error`} className={styles.error} role="alert">
            {errors.contact}
          </p>
        )}
      </div>

      <div className={styles.field}>
        <label htmlFor={`${id}-subject`}>{text.subjectLabel}</label>
        <select id={`${id}-subject`} name="subject" defaultValue={subjects[0]}>
          {subjects.map((subject) => (
            <option key={subject}>{subject}</option>
          ))}
        </select>
      </div>

      <div className={styles.field}>
        <label htmlFor={`${id}-message`}>{text.messageLabel}</label>
        <textarea id={`${id}-message`} name="message" placeholder={text.messagePlaceholder} />
      </div>

      <button type="submit" className={`btn btn-fill ${styles.submit}`}>
        {text.submit} <span className="arw">⟶</span>
      </button>

      <p className={styles.note}>
        {text.note} <a href="#privacy">{text.privacy}</a>.
      </p>

      <p className={styles.sent} role="status" aria-live="polite">
        {sent && text.sent}
      </p>
    </form>
  );
}
