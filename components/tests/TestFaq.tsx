import { AccordionList } from '@/components/AccordionList';
import type { Lang } from '@/lib/i18n';
import { testFaq } from '@/lib/tests/faq';
import type { TestDefinition } from '@/lib/tests/types';
import styles from './TestGuide.module.css';

const heading: Record<Lang, string> = { uk: 'Часті запитання', ru: 'Частые вопросы' };

/** Часті запитання під тестом. Ті самі пари йдуть у FAQPage — див. buildTestJsonLd. */
export function TestFaq({ test, lang = 'uk' }: { test: TestDefinition; lang?: Lang }) {
  return (
    <section className={styles.guide} aria-labelledby="test-faq-title">
      <h2 id="test-faq-title">{heading[lang]}</h2>
      <AccordionList items={testFaq(test, lang)} />
    </section>
  );
}
