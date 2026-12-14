import { TelegramLink } from '@/components/TelegramLink';
import type { Lang } from '@/lib/i18n';
import { telegramLink } from '@/lib/site';
import shared from '@/components/topics/TopicPage.module.css';

const t = {
  uk: {
    title: 'Якщо ви впізнали себе',
    text: 'Упізнати себе в тексті — це вже багато, і поспішати нікуди. Коли будете готові, напишіть мені в Telegram: відповім і разом визначимо, з чого почати. Перше повідомлення вже буде заповнене, його можна змінити.',
    cta: 'Написати мені',
  },
  ru: {
    title: 'Если вы узнали себя',
    text: 'Узнать себя в тексте — это уже много, и спешить некуда. Когда будете готовы, напишите мне в Telegram: отвечу, и вместе определим, с чего начать. Первое сообщение уже будет заполнено, его можно изменить.',
    cta: 'Написать мне',
  },
} satisfies Record<Lang, Record<string, string>>;

/**
 * Блок «Якщо ви впізнали себе» замість загального заклику: людина дочитала
 * текст про конкретний стан, і запрошення має продовжувати саме цю розмову.
 *
 * У посилання не додається нічого про тему статті чи стан читача — лише текст
 * першого повідомлення, який людина бачить і може змінити перед відправкою.
 */
export function ArticleCta({ message, lang = 'uk' }: { message: string; lang?: Lang }) {
  const text = t[lang];

  return (
    <section className={shared.cta} aria-labelledby="article-cta-title">
      <h2 id="article-cta-title">{text.title}</h2>
      <p>{text.text}</p>
      <TelegramLink href={telegramLink(message)} source="article_cta" className="btn btn-fill">
        {text.cta} <span className="arw">&#x27F6;</span>
      </TelegramLink>
    </section>
  );
}
