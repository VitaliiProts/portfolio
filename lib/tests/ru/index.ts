import type { TestDefinition } from '../types';
import { besRu } from './bes';
import { dass21Ru } from './dass21';
import { eat26Ru } from './eat26';
import { ecrRRu } from './ecrR';
import { gad7Ru } from './gad7';
import { phq9Ru } from './phq9';
import { ybocsRu } from './ybocs';

/**
 * Русские версии тестов — те же slug и та же логика подсчёта, что в
 * украинском реестре: меняются только тексты вопросов, вариантов и
 * интерпретаций. Порядок повторяет украинский.
 */
export const testsRu: readonly TestDefinition[] = [
  gad7Ru,
  phq9Ru,
  ybocsRu,
  dass21Ru,
  besRu,
  ecrRRu,
  eat26Ru,
];
