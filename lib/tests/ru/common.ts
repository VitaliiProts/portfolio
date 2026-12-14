import type { Choice } from '../types';

/**
 * Общая шкала частоты GAD-7 и PHQ-9 — формулировки официального русского
 * перевода опросников PHQ (свободны для использования без разрешения).
 */
export const frequencyChoicesRu: readonly Choice[] = [
  { label: 'Ни разу', value: 0 },
  { label: 'Несколько дней', value: 1 },
  { label: 'Более половины дней', value: 2 },
  { label: 'Почти каждый день', value: 3 },
];
