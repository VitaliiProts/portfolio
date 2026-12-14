import type { NextConfig } from 'next';
import { anchorSectionIds, canonicalHost } from './lib/site';

/**
 * Канонічний хост разом з apex-версією, яка на нього редиректить. Патерн
 * будуємо від apex, бо `canonicalHost` уже містить `www.` — інакше вийшло б
 * `(www\.)?www\.psykristel\.com` і apex помилково потрапляв би під noindex.
 */
const apexHost = canonicalHost.replace(/^www\./, '');
const knownHostPattern = `(www\\.)?${apexHost.replace(/\./g, '\\.')}`;

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  /**
   * Старі шляхи секцій (`/pricing`, `/faq` тощо) колись віддавали копію головної.
   * Тепер вони постійно редиректять на якір головної: зовнішні посилання й
   * закладки не ламаються, а в індексі лишається один URL замість восьми.
   */
  async redirects() {
    // Ті самі редиректи для російської версії: `/ru/pricing` → `/ru#pricing`.
    return ['', '/ru'].flatMap((prefix) =>
      anchorSectionIds.map((id) => ({
        source: `${prefix}/${id}`,
        destination: `${prefix || '/'}#${id}`,
        permanent: true,
      })),
    );
  },
  experimental: {
    // Два кореневі layout-и (uk, ru) — спільний 404 для невідомих адрес
    // можливий лише через app/global-not-found.tsx.
    globalNotFound: true,
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        ],
      },
      {
        // Усе, що не канонічний домен (адреси *.vercel.app, прев'ю, майбутні
        // аліаси), лишається поза індексом — щоб у пошуку був один сайт.
        source: '/:path*',
        missing: [{ type: 'host', value: knownHostPattern }],
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
    ];
  },
};

export default nextConfig;
