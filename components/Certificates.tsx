import Image from 'next/image';
import type { Lang } from '@/lib/i18n';
import { getContent } from '@/lib/i18n/content';
import styles from './Certificates.module.css';

const t = {
  uk: {
    eyebrow: 'Освіта та підвищення кваліфікації',
    title: 'Сертифікати',
    lead: 'Документи про навчання з гештальт-терапії, РХП, психіатрії, тривоги та роботи з травмою.',
  },
  ru: {
    eyebrow: 'Образование и повышение квалификации',
    title: 'Сертификаты',
    lead: 'Документы об обучении гештальт-терапии, работе с РПП, психиатрии, тревогой и травмой.',
  },
} satisfies Record<Lang, Record<string, string>>;

export function Certificates({ lang = 'uk' }: { lang?: Lang }) {
  const text = t[lang];
  const { certificates } = getContent(lang);

  return (
    <section className={styles.certs} id="certs" aria-labelledby="certs-title">
      <div className="wrap">
        <div className={styles.head}>
          <p className="eyebrow">{text.eyebrow}</p>
          <h2 id="certs-title">
            {text.title}
            <span className="dot">.</span>
          </h2>
          <p className="lead">{text.lead}</p>
        </div>

        <div className={styles.grid}>
          {certificates.map((cert) => (
            <figure key={cert.src} className={styles.cert}>
              <a href={cert.src} target="_blank" rel="noopener noreferrer">
                <Image
                  src={cert.src}
                  alt={cert.alt}
                  fill
                  sizes="(max-width: 900px) 90vw, (max-width: 1100px) 45vw, 30vw"
                />
              </a>
              <figcaption>
                <b>{cert.title}</b>
                {cert.meta}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
