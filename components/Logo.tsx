'use client';

import Link from 'next/link';
import { type Lang, localePath } from '@/lib/i18n';
import { siteText } from '@/lib/site';

const homeAria: Record<Lang, string> = { uk: 'на головну', ru: 'на главную' };

export function Logo({ lang = 'uk' }: { lang?: Lang }) {
  const home = localePath(lang, '/');
  const text = siteText[lang];

  return (
    <Link
      href={home}
      className="logo"
      aria-label={`${text.shortName} — ${homeAria[lang]}`}
      onClick={(e) => {
        if (window.location.pathname === home) {
          e.preventDefault();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }}
    >
      <b>{text.shortName}</b>
      <small>{text.role}</small>
    </Link>
  );
}
