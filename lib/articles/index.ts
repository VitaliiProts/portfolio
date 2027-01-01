import { isLangVisible, type Lang, localePath } from '../i18n';
import { anxietyWhenToGetHelp } from './anxiety-when-to-get-help';
import { anxiousAttachment } from './anxious-attachment';
import { attachmentStyles } from './attachment-styles';
import { beckDepressionTest } from './beck-depression-test';
import { depressionSigns } from './depression-signs';
import { bingeEatingVsOvereating } from './binge-eating-vs-overeating';
import { eatingDisorderLovedOne } from './eating-disorder-loved-one';
import { anorexiaConsequences } from './anorexia-consequences';
import { anorexiaInTeens } from './anorexia-in-teens';
import { atypicalAnorexia } from './atypical-anorexia';
import { bulimiaSignsCauses } from './bulimia-signs-causes';
import { eatingDisorderRelapse } from './eating-disorder-relapse';
import { eatingDisordersTypesSigns } from './eating-disorders-types-signs';
import { emotionalEating } from './emotional-eating';
import { eveningOvereating } from './evening-overeating';
import { howToStopBulimia } from './how-to-stop-bulimia';
import { gestaltTherapy } from './gestalt-therapy';
import { howToChoosePsychologist } from './how-to-choose-psychologist';
import { intrusiveThoughts } from './intrusive-thoughts';
import { orthorexia } from './orthorexia';
import { panicAttackWhatToDo } from './panic-attack-what-to-do';
import { psychologistPsychotherapistPsychiatrist } from './psychologist-psychotherapist-psychiatrist';
import { anxietyDepression } from './anxiety-depression';
import { gad7Results } from './gad-7-results';
import { ocd } from './ocd';
import { eatingDisorderTreatment } from './eating-disorder-treatment';
import { generalizedAnxietyDisorder } from './generalized-anxiety-disorder';
import { anxietyDisorders } from './anxiety-disorders';
import { panicAttackCauses } from './panic-attack-causes';
import { ocdInChildren } from './ocd-in-children';
import { avoidantAttachment } from './avoidant-attachment';
import { anxiousAvoidantAttachment } from './anxious-avoidant-attachment';
import { eatingDisorderRecovery } from './eating-disorder-recovery';
import { articlesRu } from './ru';
import { teenAnxiety } from './teen-anxiety';
import type { ArticleDefinition } from './types';

/** Порядок визначає видачу на хабі, у sitemap і llms.txt. */
export const articles: readonly ArticleDefinition[] = [
  gestaltTherapy,
  bingeEatingVsOvereating,
  anxietyWhenToGetHelp,
  panicAttackWhatToDo,
  intrusiveThoughts,
  teenAnxiety,
  eatingDisordersTypesSigns,
  bulimiaSignsCauses,
  howToStopBulimia,
  anorexiaInTeens,
  atypicalAnorexia,
  anorexiaConsequences,
  emotionalEating,
  eveningOvereating,
  eatingDisorderRelapse,
  orthorexia,
  anxiousAttachment,
  attachmentStyles,
  eatingDisorderLovedOne,
  psychologistPsychotherapistPsychiatrist,
  howToChoosePsychologist,
  beckDepressionTest,
  depressionSigns,
  anxietyDepression,
  gad7Results,
  ocd,
  eatingDisorderTreatment,
  generalizedAnxietyDisorder,
  anxietyDisorders,
  panicAttackCauses,
  ocdInChildren,
  avoidantAttachment,
  anxiousAvoidantAttachment,
  eatingDisorderRecovery,
];

const byLang: Record<Lang, readonly ArticleDefinition[]> = { uk: articles, ru: articlesRu };

/** Повний реєстр мови, разом із чернетками, — для перевірок і перемикача. */
export function articlesFor(lang: Lang): readonly ArticleDefinition[] {
  return byLang[lang];
}

/** Нейтральний шлях хаба; мовну адресу дає articlesHubPathFor(). */
export const articlesHubPath = '/articles';

export function articlesHubPathFor(lang: Lang): string {
  return localePath(lang, articlesHubPath);
}

export function articlePath(slug: string, lang: Lang = 'uk'): string {
  return localePath(lang, `${articlesHubPath}/${slug}`);
}

/**
 * Та сама логіка, що й для тем: чернетки ховаємо лише на проді, бо локально й
 * на превʼю статтю треба відкривати до публікації. Превʼю цілком віддає
 * X-Robots-Tag: noindex, тож в індекс чернетка не потрапить.
 */
export function visibleArticles(lang: Lang = 'uk'): readonly ArticleDefinition[] {
  if (!isLangVisible(lang)) return [];
  const isProduction = process.env.VERCEL_ENV === 'production';
  const list = byLang[lang];
  return isProduction ? list.filter((article) => article.published) : list;
}

export function getArticle(slug: string, lang: Lang = 'uk'): ArticleDefinition | undefined {
  return visibleArticles(lang).find((article) => article.slug === slug);
}

/** Статті кластера, оголошені в related, у порядку реєстру й без невидимих. */
export function relatedArticles(
  article: ArticleDefinition,
  lang: Lang = 'uk',
): readonly ArticleDefinition[] {
  return visibleArticles(lang).filter(
    (item) => item.slug !== article.slug && article.related.includes(item.slug),
  );
}

/**
 * Зворотний бік перелінковки: стаття називає теми, а сторінка теми питає, які
 * статті на неї посилаються. Так звʼязок лишається в одному місці — у самій
 * статті, — і не доводиться тримати синхронними два списки.
 */
export function articlesForTopic(slug: string, lang: Lang = 'uk'): readonly ArticleDefinition[] {
  return visibleArticles(lang).filter((article) => article.topics.includes(slug));
}

/**
 * Те саме для тестів: стаття оголошує, які методики згадує, а сторінка тесту
 * питає, кому вона потрібна. Без цього підкластер привʼязаності лишався б без
 * входу — теми «стосунки» на сайті ще немає, а /tests/attachment уже є.
 */
export function articlesForTest(slug: string, lang: Lang = 'uk'): readonly ArticleDefinition[] {
  return visibleArticles(lang).filter((article) => article.tests.includes(slug));
}

export type { ArticleBlock, ArticleDefinition, ArticleSection } from './types';
export { INLINE_LINK_PATTERN, REQUIRED_LAST_SECTION_ID } from './types';
