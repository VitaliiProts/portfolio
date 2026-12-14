import Image from 'next/image';
import type { Lang } from '@/lib/i18n';
import { getContent } from '@/lib/i18n/content';
import { bookingLinkFor } from '@/lib/site';
import { TelegramLink } from './TelegramLink';
import styles from './Hero.module.css';

const t = {
  uk: {
    eyebrow: 'Психолог · Київ та онлайн',
    titleA: 'Терапія РХП',
    titleB: 'і тривоги',
    brand: 'Крістель Кравець — фахівець з розладів харчової поведінки',
    trust: '8+ років практики · оцінка клієнтів 5/5',
    lead: 'Допомагаю з анорексією, булімією, переїданням, тривогою та панічними атаками. Дбайливо, конфіденційно, у вашому темпі — онлайн або очно в Києві.',
    proofAria: 'Ключові переваги',
    telegram: 'Написати в Telegram',
    prices: 'Дивитися ціни',
    noteA: 'Або залиште заявку нижче — ',
    noteLink: 'форма запису',
    noteB: '. Відповідаю протягом дня.',
    photoAlt: 'Крістель Кравець — психолог і фахівець з розладів харчової поведінки',
  },
  ru: {
    eyebrow: 'Психолог · Киев и онлайн',
    titleA: 'Терапия РПП',
    titleB: 'и тревоги',
    brand: 'Кристель Кравец — специалист по расстройствам пищевого поведения',
    trust: '8+ лет практики · оценка клиентов 5/5',
    lead: 'Помогаю при анорексии, булимии, переедании, тревоге и панических атаках. Бережно, конфиденциально, в вашем темпе — онлайн или очно в Киеве.',
    proofAria: 'Ключевые преимущества',
    telegram: 'Написать в Telegram',
    prices: 'Смотреть цены',
    noteA: 'Или оставьте заявку ниже — ',
    noteLink: 'форма записи',
    noteB: '. Отвечаю в течение дня.',
    photoAlt: 'Кристель Кравец — психолог и специалист по расстройствам пищевого поведения',
  },
} satisfies Record<Lang, Record<string, string>>;

export function Hero({ lang = 'uk' }: { lang?: Lang }) {
  const text = t[lang];
  const { heroProof } = getContent(lang);

  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className="blob blob-a" aria-hidden="true" />
      <div className="blob blob-b" aria-hidden="true" />

      <div className={`wrap ${styles.inner}`}>
        <div>
          <p className="eyebrow">{text.eyebrow}</p>
          {/* Пробіл перед <br> обов'язковий: без нього текстова екстракція
              (пошукові й LLM-краулери) склеює рядки в «Терапія РХПі тривоги». */}
          <h1 id="hero-title">
            {text.titleA}{' '}
            <br />
            {text.titleB}
            <span className="dot">.</span>
          </h1>
          <p className={styles.brand}>{text.brand}</p>

          <div className={styles.trust}>
            <div className="stars" aria-hidden="true">
              ★★★★★
            </div>
            <span>{text.trust}</span>
          </div>

          <p className="lead">{text.lead}</p>

          <ul className={styles.proof} aria-label={text.proofAria}>
            {heroProof.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          <div className="btns">
            <TelegramLink href={bookingLinkFor(lang)} source="hero_cta" className="btn btn-fill">
              {text.telegram}
            </TelegramLink>
            <a href="#pricing" className="btn btn-line">
              {text.prices}
            </a>
          </div>

          <p className={styles.note}>
            {text.noteA}
            <a href="#contact">{text.noteLink}</a>
            {text.noteB}
          </p>
        </div>

        <div className="photo arch-hero">
          <Image
            src="/kristel-portrait.webp"
            alt={text.photoAlt}
            fill
            priority
            sizes="(max-width: 900px) 90vw, 45vw"
          />
        </div>
      </div>
    </section>
  );
}
