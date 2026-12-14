import type { TopicDefinition } from '../types';
import { anorexiaRu } from './anorexia';
import { anxietyAndPanicAttacksRu } from './anxiety-and-panic-attacks';
import { bingeEatingRu } from './binge-eating';
import { bulimiaRu } from './bulimia';
import { eatingDisordersRu } from './eating-disorders';
import { teensRu } from './teens';

/**
 * Русские версии тем — те же slug, что и в украинском реестре. Порядок
 * повторяет украинский. Тема без перевода просто отсутствует в списке: тогда
 * страницы `/ru/<slug>` нет, а переключатель языка ведёт на главную `/ru`.
 */
export const topicsRu: readonly TopicDefinition[] = [
  eatingDisordersRu,
  anorexiaRu,
  bulimiaRu,
  bingeEatingRu,
  anxietyAndPanicAttacksRu,
  teensRu,
];
