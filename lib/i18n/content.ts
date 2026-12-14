import * as uk from '../content';
import type { ReviewTag } from '../content';
import * as ru from '../content.ru';
import type { Lang } from '.';

/**
 * Тексти головної для кожної мови. Обидва модулі експортують однаковий набір
 * імен і типів — присвоєння нижче перевіряє це на етапі компіляції, тож
 * пропущений у перекладі масив валить збірку, а не сторінку.
 */
export type SiteContent = typeof uk;

const byLang: Record<Lang, SiteContent> = { uk, ru };

export function getContent(lang: Lang): SiteContent {
  return byLang[lang];
}

/**
 * Відгуки для каруселі: з перекладеними підписами тегів. Без `tags` — усі,
 * з тегами — лише ті, що мають хоча б один зі вказаних (сторінки тем).
 */
export function reviewCards(lang: Lang, tags?: readonly ReviewTag[]) {
  const content = getContent(lang);
  const list = tags ? content.reviewsByTags(tags) : content.reviews;

  return list.map((review) => ({
    quote: review.quote,
    author: review.author,
    rating: review.rating,
    tags: review.tags.map((tag) => content.reviewTagLabel(tag)),
  }));
}
