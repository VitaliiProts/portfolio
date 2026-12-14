import { type Lang, localeInfo } from '@/lib/i18n';
import { scaleGuides } from '@/lib/tests/scoring';
import type { TestDefinition } from '@/lib/tests/types';
import styles from './TestGuide.module.css';

const t = {
  uk: {
    heading: 'Як читати результат',
    multiple: (count: number) =>
      `Тест рахує ${count} окремі показники. Для кожного — свої діапазони балів:`,
    single: 'Сума балів потрапляє в один із діапазонів:',
    style: 'Тип привʼязаності',
    threshold: (value: string) =>
      `Тип визначається поєднанням двох показників: середній бал ${value} і вище вважається високим.`,
    behavior: 'Окремо від суми балів тест питає про поведінкові маркери.',
  },
  ru: {
    heading: 'Как читать результат',
    multiple: (count: number) =>
      `Тест считает ${count} отдельных показателя. Для каждого — свои диапазоны баллов:`,
    single: 'Сумма баллов попадает в один из диапазонов:',
    style: 'Тип привязанности',
    threshold: (value: string) =>
      `Тип определяется сочетанием двух показателей: средний балл ${value} и выше считается высоким.`,
    behavior: 'Отдельно от суммы баллов тест спрашивает о поведенческих маркерах.',
  },
} satisfies Record<Lang, unknown>;

/**
 * Як читати результат — статичний текст під тестом. Рендериться на сервері,
 * тому його бачать пошуковики й мовні моделі, які не запускають сам тест.
 */
export function TestGuide({ test, lang = 'uk' }: { test: TestDefinition; lang?: Lang }) {
  const text = t[lang];
  const guides = scaleGuides(test);
  const multiple = guides.length > 1;

  return (
    <section className={styles.guide} aria-labelledby="test-guide-title">
      <h2 id="test-guide-title">{text.heading}</h2>
      <p className={styles.lead}>{multiple ? text.multiple(guides.length) : text.single}</p>

      {guides.map((guide) => (
        <div key={guide.id} className={styles.scale}>
          {multiple && <h3>{guide.title}</h3>}
          <ul>
            {guide.ranges.map((item) => (
              <li key={item.id}>
                <p className={styles.range}>
                  <b>{item.range}</b> — {item.label}
                </p>
                <p>{item.text}</p>
              </li>
            ))}
          </ul>
        </div>
      ))}

      {test.quadrant && (
        <div className={styles.scale}>
          <h3>{text.style}</h3>
          <p className={styles.lead}>
            {text.threshold(test.quadrant.threshold.toLocaleString(localeInfo[lang].intl))}
          </p>
          <ul>
            {Object.entries(test.quadrant.styles).map(([key, style]) => (
              <li key={key}>
                <p className={styles.range}>
                  <b>{style.label}</b>
                </p>
                <p>{style.text}</p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {test.behaviorNote && (
        <p className={styles.note}>
          {text.behavior} {test.behaviorNote}
        </p>
      )}
    </section>
  );
}
