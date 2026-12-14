import { Breadcrumbs, type Crumb } from '@/components/Breadcrumbs';
import { Faq } from '@/components/Faq';
import { TopicTests } from '@/components/topics/TopicTests';
import { TopicToc } from '@/components/topics/TopicToc';
import { articlePath, articlesHubPathFor, type ArticleDefinition } from '@/lib/articles';
import type { Lang } from '@/lib/i18n';
import shared from '@/components/topics/TopicPage.module.css';
import { ArticleBody } from './ArticleBody';
import { ArticleCta } from './ArticleCta';
import { ArticleMeta } from './ArticleMeta';
import { ArticleRelated } from './ArticleRelated';

const t = {
  uk: {
    hub: 'Статті',
    faqEyebrow: 'Питання по темі',
    faqHeading: 'Часті запитання',
    faqLead: 'Те, про що найчастіше запитують у звʼязку з цією темою.',
  },
  ru: {
    hub: 'Статьи',
    faqEyebrow: 'Вопросы по теме',
    faqHeading: 'Частые вопросы',
    faqLead: 'То, о чём чаще всего спрашивают в связи с этой темой.',
  },
} satisfies Record<Lang, Record<string, string>>;

export function articleTrail(article: ArticleDefinition, lang: Lang): readonly Crumb[] {
  return [
    { name: t[lang].hub, path: articlesHubPathFor(lang) },
    { name: article.h1, path: articlePath(article.slug, lang) },
  ];
}

/**
 * Блоку цін і відгуків тут навмисно немає: стаття відповідає на питання
 * читача, який ще не обирає фахівця. Комерційну частину доносять секція
 * «Як влаштована робота зі мною» всередині тексту й блок CTA наприкінці.
 */
export function ArticlePage({ article, lang = 'uk' }: { article: ArticleDefinition; lang?: Lang }) {
  const text = t[lang];

  return (
    <>
      <article className={shared.page} aria-labelledby="article-title">
        <div className={`wrap ${shared.inner}`}>
          <header>
            <Breadcrumbs lang={lang} trail={articleTrail(article, lang)} />

            <h1 id="article-title" className={shared.title}>
              {article.h1}
              <span className="dot">.</span>
            </h1>

            <p className={`lead ${shared.lead}`}>{article.lead}</p>
            <ArticleMeta lang={lang} updatedAt={article.updatedAt} />
          </header>

          <TopicToc lang={lang} sections={article.sections} />
          <ArticleBody lang={lang} sections={article.sections} />
          <ArticleRelated lang={lang} article={article} />
          <TopicTests lang={lang} slugs={article.tests} />
          <ArticleCta lang={lang} message={article.ctaMessage} />
        </div>
      </article>

      <Faq
        lang={lang}
        items={article.faq}
        eyebrow={text.faqEyebrow}
        heading={text.faqHeading}
        lead={text.faqLead}
      />
    </>
  );
}
