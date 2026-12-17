import { Analytics } from '@vercel/analytics/next';
import { type Lang, langs, localeInfo, localePath } from '@/lib/i18n';
import { getContent } from '@/lib/i18n/content';
import { pathsFor } from '@/lib/i18n/routes';
import { Amplitude } from './Amplitude';
import { CrisisBar } from './CrisisBar';
import { Footer } from './Footer';
import { GoogleTag } from './GoogleTag';
import { Header } from './Header';
import { StickyCta } from './StickyCta';
import { TelegramClickTracker } from './TelegramClickTracker';

const skipLink: Record<Lang, string> = { uk: 'Перейти до вмісту', ru: 'Перейти к содержанию' };

/**
 * Кореневий каркас сторінки для мовної версії. Кожна мова має власний
 * кореневий layout (`app/(uk)`, `app/(ru)`), бо `<html lang>` — частина
 * кореневої розмітки, а не сторінки; спільне винесено сюди.
 */
export function SiteShell({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  const { navItems } = getContent(lang);
  const items = navItems.map((item) => ({ href: localePath(lang, item.href), label: item.label }));
  const paths = Object.fromEntries(langs.map((item) => [item, pathsFor(item)])) as Record<
    Lang,
    readonly string[]
  >;

  return (
    <html lang={localeInfo[lang].htmlLang}>
      {/* Кореневий <head> layout-а, а не next/head: правило лінтера не знає, що
          SiteShell рендерить кореневу розмітку замість app/layout.tsx. */}
      {/* eslint-disable-next-line @next/next/no-head-element */}
      <head>
        {/* Шрифти з власного домену (app/fonts.css); кирилиця — основний набір. */}
        <link
          rel="preload"
          href="/fonts/jost-cyrillic-400-normal.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/cormorant-garamond-cyrillic-300-normal.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link rel="dns-prefetch" href="https://t.me" />
        <link rel="dns-prefetch" href="https://www.instagram.com" />
      </head>
      {/* Розширення браузера дописують атрибути до <body> до гідратації. */}
      <body suppressHydrationWarning>
        <a className="skip-link" href="#main">
          {skipLink[lang]}
        </a>
        <Header lang={lang} items={items} paths={paths} />
        <main id="main">{children}</main>
        <StickyCta lang={lang} />
        <Footer lang={lang} />
        <CrisisBar lang={lang} />
        <TelegramClickTracker />
        <GoogleTag />
        <Amplitude />
        <Analytics />
      </body>
    </html>
  );
}
