import { Cormorant_Garamond, Jost } from 'next/font/google';

/**
 * Шрифти — спільні для кореневих layout-ів усіх мовних версій. next/font
 * вимагає виклику на рівні модуля, тож окремий файл, а не функція в SiteShell.
 */
export const display = Cormorant_Garamond({
  subsets: ['latin', 'cyrillic'],
  weight: ['300', '400'],
  display: 'swap',
  variable: '--font-display',
});

export const body = Jost({
  subsets: ['latin', 'cyrillic'],
  weight: ['300', '400', '500'],
  display: 'swap',
  variable: '--font-body',
});
