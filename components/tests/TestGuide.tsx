import { scaleGuides } from '@/lib/tests/scoring';
import type { TestDefinition } from '@/lib/tests/types';
import styles from './TestGuide.module.css';

/**
 * Як читати результат — статичний текст під тестом. Рендериться на сервері,
 * тому його бачать пошуковики й мовні моделі, які не запускають сам тест.
 */
export function TestGuide({ test }: { test: TestDefinition }) {
  const guides = scaleGuides(test);
  const multiple = guides.length > 1;

  return (
    <section className={styles.guide} aria-labelledby="test-guide-title">
      <h2 id="test-guide-title">Як читати результат</h2>
      <p className={styles.lead}>
        {multiple
          ? `Тест рахує ${guides.length} окремі показники. Для кожного — свої діапазони балів:`
          : 'Сума балів потрапляє в один із діапазонів:'}
      </p>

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
          <h3>Тип привʼязаності</h3>
          <p className={styles.lead}>
            Тип визначається поєднанням двох показників: середній бал{' '}
            {test.quadrant.threshold.toLocaleString('uk-UA')} і вище вважається високим.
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
          Окремо від суми балів тест питає про поведінкові маркери. {test.behaviorNote}
        </p>
      )}
    </section>
  );
}
