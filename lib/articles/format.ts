import { type Lang, localeInfo } from '../i18n';

/**
 * Дата для читача. Формат розкладаємо через Intl, а не руками: назви місяців
 * в українській тут у родовому відмінку («28 вересня»), і власний список
 * рано чи пізно розійшовся б із цим.
 */
export function formatArticleDate(iso: string, lang: Lang = 'uk'): string {
  return new Intl.DateTimeFormat(localeInfo[lang].intl, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${iso}T00:00:00Z`));
}
