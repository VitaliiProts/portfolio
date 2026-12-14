'use client';

import { useEffect, useRef, useState } from 'react';
import type { NavItem } from '@/lib/content';
import type { Lang } from '@/lib/i18n';
import { bookingLinkFor } from '@/lib/site';
import { BurgerIcon, CloseIcon } from './icons';
import { LangSwitcher } from './LangSwitcher';
import { Logo } from './Logo';
import { SocialLinks } from './SocialLinks';
import { TelegramLink } from './TelegramLink';
import styles from './Header.module.css';

const t: Record<Lang, { nav: string; cta: string; open: string; close: string }> = {
  uk: { nav: 'Основна навігація', cta: 'Записатися', open: 'Відкрити меню', close: 'Закрити меню' },
  ru: { nav: 'Основная навигация', cta: 'Записаться', open: 'Открыть меню', close: 'Закрыть меню' },
};

type Props = {
  lang: Lang;
  /** Пункти меню вже з мовними адресами — готуються на сервері. */
  items: readonly NavItem[];
  paths: Readonly<Record<Lang, readonly string[]>>;
};

export function Header({ lang, items, paths }: Props) {
  const [open, setOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const text = t[lang];

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    // Меню існує лише на вузьких екранах — на ширших закриваємо, щоб стан не «залипав».
    const desktop = window.matchMedia('(min-width: 1101px)');
    const onBreakpoint = () => desktop.matches && setOpen(false);

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    desktop.addEventListener('change', onBreakpoint);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
      desktop.removeEventListener('change', onBreakpoint);
    };
  }, [open]);

  return (
    <header className={styles.head} ref={headerRef}>
      <div className={`wrap ${styles.inner}`}>
        <Logo lang={lang} />

        <nav
          id="primary-nav"
          className={`${styles.nav} ${open ? styles.navOpen : ''}`}
          aria-label={text.nav}
        >
          {items.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => {
                setOpen(false);
                // Плавно прокручуємо лише до якорів головної (`/#pricing`,
                // `/ru#pricing`), коли ми саме на ній. Решта — звичайний перехід.
                const [path, id] = item.href.split('#');
                if (!id || window.location.pathname !== path) return;
                const el = document.getElementById(id);
                if (el) {
                  e.preventDefault();
                  el.scrollIntoView({ behavior: 'smooth' });
                  window.history.pushState(null, '', item.href);
                }
              }}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <LangSwitcher lang={lang} paths={paths} />

        <SocialLinks placement="header" lang={lang} />

        <TelegramLink className={styles.cta} href={bookingLinkFor(lang)} source="header_cta">
          {text.cta}
        </TelegramLink>

        <button
          type="button"
          className={styles.burger}
          aria-label={open ? text.close : text.open}
          aria-expanded={open}
          aria-controls="primary-nav"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <CloseIcon /> : <BurgerIcon />}
        </button>
      </div>
    </header>
  );
}
