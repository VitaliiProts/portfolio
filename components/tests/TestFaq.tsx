import { AccordionList } from '@/components/AccordionList';
import { testFaq } from '@/lib/tests/faq';
import type { TestDefinition } from '@/lib/tests/types';
import styles from './TestGuide.module.css';

/** Часті запитання під тестом. Ті самі пари йдуть у FAQPage — див. buildTestJsonLd. */
export function TestFaq({ test }: { test: TestDefinition }) {
  return (
    <section className={styles.guide} aria-labelledby="test-faq-title">
      <h2 id="test-faq-title">Часті запитання</h2>
      <AccordionList items={testFaq(test)} />
    </section>
  );
}
