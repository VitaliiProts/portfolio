import Link from 'next/link';
import type { Lang } from '@/lib/i18n';
import { getTest, questionsLabel, testPath } from '@/lib/tests';
import styles from './TopicPage.module.css';

const t = {
  uk: { heading: 'Перевірити себе', minutes: 'хв' },
  ru: { heading: 'Проверить себя', minutes: 'мин' },
} satisfies Record<Lang, Record<string, string>>;

export function TopicTests({ slugs, lang = 'uk' }: { slugs: readonly string[]; lang?: Lang }) {
  const text = t[lang];
  const items = slugs.map((slug) => getTest(slug, lang)).filter((test) => test !== undefined);

  if (items.length === 0) return null;

  return (
    <section className={styles.related} aria-labelledby="topic-tests-title">
      <h2 id="topic-tests-title">{text.heading}</h2>

      <ul>
        {items.map((test) => (
          <li key={test.slug}>
            <Link href={testPath(test.slug, lang)}>{test.title}</Link>
            {/* Один шаблонний рядок, а не кілька JSX-виразів: інакше перенос
                рядка відірвав би «~» від числа. Речення — те саме, що в llms.txt. */}
            <p>{`${test.summary} ${test.source}, ${questionsLabel(test.questions.length, lang)}, ~${test.estimatedMinutes} ${text.minutes}.`}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
