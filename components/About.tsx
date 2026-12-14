import Image from 'next/image';
import Link from 'next/link';
import { type Lang, localePath } from '@/lib/i18n';
import { getContent } from '@/lib/i18n/content';
import { aboutPath, siteText } from '@/lib/site';
import { Breadcrumbs } from './Breadcrumbs';
import { FeatureIcon } from './icons';
import styles from './About.module.css';

const t = {
  uk: {
    crumb: 'Про мене',
    eyebrowPage: 'Психолог · фахівець з РХП',
    eyebrowHome: 'Про мене',
    sub: 'У сфері психотерапії я вже більше 8 років.',
    photoA: 'Психолог Крістель Кравець — портрет',
    photoB: 'Крістель Кравець під час психологічної консультації',
    book: 'Записатися',
    pricing: 'Формат і ціни',
    more: 'Більше про мене',
  },
  ru: {
    crumb: 'Обо мне',
    eyebrowPage: 'Психолог · специалист по РПП',
    eyebrowHome: 'Обо мне',
    sub: 'В сфере психотерапии я уже более 8 лет.',
    photoA: 'Психолог Кристель Кравец — портрет',
    photoB: 'Кристель Кравец во время психологической консультации',
    book: 'Записаться',
    pricing: 'Формат и цены',
    more: 'Подробнее обо мне',
  },
} satisfies Record<Lang, Record<string, string>>;

/**
 * `home` — секція головної з h2; `page` — верх окремої сторінки /about: h1,
 * хлібні крихти й кнопки, які ведуть на секції головної, бо на /about їх нема.
 */
export function About({ variant = 'home', lang = 'uk' }: { variant?: 'home' | 'page'; lang?: Lang }) {
  const isPage = variant === 'page';
  const Heading = isPage ? 'h1' : 'h2';
  const text = t[lang];
  const { aboutParagraphs, credentials, features, stats } = getContent(lang);

  return (
    <section
      className={`${styles.about} ${isPage ? styles.page : ''}`}
      id="about"
      aria-labelledby="about-title"
    >
      <div className="blob blob-a" aria-hidden="true" />

      <div className={`wrap ${styles.wrap}`}>
        <div className={styles.grid}>
          <div className={styles.photos}>
            <div className="photo arch-top">
              <Image
                src="/kristel-about.webp"
                alt={text.photoA}
                fill
                sizes="(max-width: 900px) 90vw, 40vw"
              />
            </div>
            <div className="photo arch-leaf">
              <Image
                src="/kristel-about-2.webp"
                alt={text.photoB}
                fill
                sizes="(max-width: 900px) 80vw, 35vw"
              />
            </div>
          </div>

          <div>
            {isPage && (
              <Breadcrumbs
                lang={lang}
                trail={[{ name: text.crumb, path: localePath(lang, aboutPath) }]}
              />
            )}
            <p className="eyebrow">{isPage ? text.eyebrowPage : text.eyebrowHome}</p>
            <Heading id="about-title" className={styles.title}>
              {siteText[lang].shortName}
              <span className="dot">.</span>
            </Heading>
            <p className={styles.sub}>{text.sub}</p>

            {aboutParagraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 40)} className={styles.body}>
                {paragraph}
              </p>
            ))}

            <ul className={styles.creds}>
              {credentials.map((cred) => (
                <li key={cred.strong}>
                  {cred.prefix}
                  <b>{cred.strong}</b>
                  {cred.rest}
                </li>
              ))}
            </ul>

            <div className={styles.feats}>
              {features.map((feature) => (
                <div key={feature.title} className={styles.feat}>
                  <FeatureIcon name={feature.icon} />
                  <div>
                    <h3>{feature.title}</h3>
                    <p>{feature.text}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="btns">
              <a href={isPage ? localePath(lang, '/#contact') : '#contact'} className="btn btn-fill">
                {text.book} <span className="arw">⟶</span>
              </a>
              {isPage ? (
                <Link href={localePath(lang, '/#pricing')} className="btn btn-line">
                  {text.pricing}
                </Link>
              ) : (
                <Link href={localePath(lang, aboutPath)} className="btn btn-line">
                  {text.more}
                </Link>
              )}
            </div>
          </div>
        </div>

        <dl className={styles.stats}>
          {stats.map((stat) => (
            <div key={stat.label} className={styles.stat}>
              <dt>{stat.value}</dt>
              <dd>{stat.label}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
