import { Breadcrumbs, type Crumb } from '@/components/Breadcrumbs';
import { Faq } from '@/components/Faq';
import { Pricing } from '@/components/Pricing';
import { Reviews } from '@/components/Reviews';
import type { Lang } from '@/lib/i18n';
import { reviewCards } from '@/lib/i18n/content';
import { getTopic, type TopicDefinition, topicPath } from '@/lib/topics';
import { TopicArticles } from './TopicArticles';
import { TopicBody } from './TopicBody';
import { TopicCta } from './TopicCta';
import { TopicRelated } from './TopicRelated';
import { TopicTests } from './TopicTests';
import { TopicToc } from './TopicToc';
import styles from './TopicPage.module.css';

const t = {
  uk: {
    reviewsEyebrow: 'Досвід клієнтів',
    reviewsHeading: 'Що кажуть клієнти',
    faqEyebrow: 'Питання по темі',
    faqHeading: 'Часті запитання',
    faqLead: 'Те, про що найчастіше запитують перед першою сесією.',
  },
  ru: {
    reviewsEyebrow: 'Опыт клиентов',
    reviewsHeading: 'Что говорят клиенты',
    faqEyebrow: 'Вопросы по теме',
    faqHeading: 'Частые вопросы',
    faqLead: 'То, о чём чаще всего спрашивают перед первой сессией.',
  },
} satisfies Record<Lang, Record<string, string>>;

export function topicTrail(topic: TopicDefinition, lang: Lang): readonly Crumb[] {
  const parent = topic.parent ? getTopic(topic.parent, lang) : undefined;
  const own = { name: topic.h1, path: topicPath(topic.slug, lang) };

  return parent ? [{ name: parent.h1, path: topicPath(parent.slug, lang) }, own] : [own];
}

export function TopicPage({ topic, lang = 'uk' }: { topic: TopicDefinition; lang?: Lang }) {
  const text = t[lang];
  const topicReviews = reviewCards(lang, topic.reviewTags);

  return (
    <>
      <article className={styles.page} aria-labelledby="topic-title">
        <div className={`wrap ${styles.inner}`}>
          <Breadcrumbs lang={lang} trail={topicTrail(topic, lang)} />

          <h1 id="topic-title" className={styles.title}>
            {topic.h1}
            <span className="dot">.</span>
          </h1>

          <p className={`lead ${styles.lead}`}>{topic.lead}</p>

          <TopicToc lang={lang} sections={topic.sections} />
          <TopicBody sections={topic.sections} />
          <TopicRelated lang={lang} topic={topic} />
          <TopicArticles lang={lang} slug={topic.slug} />
          <TopicTests lang={lang} slugs={topic.tests} />
          <TopicCta lang={lang} message={topic.ctaMessage} />
        </div>
      </article>

      {topicReviews.length > 0 && (
        <Reviews
          lang={lang}
          items={topicReviews}
          eyebrow={text.reviewsEyebrow}
          heading={text.reviewsHeading}
        />
      )}

      <Faq
        lang={lang}
        items={topic.faq}
        eyebrow={text.faqEyebrow}
        heading={text.faqHeading}
        lead={text.faqLead}
      />

      {/* Наявний блок цін без змін: його тарифи мають власні ctaSource,
          і підміна посилань зламала б аналітику. Тему доносить TopicCta вище. */}
      <Pricing lang={lang} />
    </>
  );
}
