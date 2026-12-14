import { TelegramLink } from '@/components/TelegramLink';
import type { Lang } from '@/lib/i18n';
import { telegramLink } from '@/lib/site';
import styles from './TopicPage.module.css';

const t = {
  uk: {
    title: 'Записатися на сесію',
    text: 'Напишіть мені в Telegram — відповім і разом визначимо, з чого почати. Перше повідомлення вже буде заповнене, його можна змінити.',
    cta: 'Написати мені',
  },
  ru: {
    title: 'Записаться на сессию',
    text: 'Напишите мне в Telegram — отвечу, и вместе определим, с чего начать. Первое сообщение уже будет заполнено, его можно изменить.',
    cta: 'Написать мне',
  },
} satisfies Record<Lang, Record<string, string>>;

/** Повідомлення заздалегідь називає тему, щоб перша репліка в чаті була по суті. */
export function TopicCta({ message, lang = 'uk' }: { message: string; lang?: Lang }) {
  const text = t[lang];

  return (
    <section className={styles.cta} aria-labelledby="topic-cta-title">
      <h2 id="topic-cta-title">{text.title}</h2>
      <p>{text.text}</p>
      <TelegramLink href={telegramLink(message)} source="topic_cta" className="btn btn-fill">
        {text.cta} <span className="arw">&#x27F6;</span>
      </TelegramLink>
    </section>
  );
}
