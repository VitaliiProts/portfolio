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
    return anchorSectionIds.map((id) => ({
      source: `/${id}`,
      destination: `/#${id}`,
      permanent: true,
    }));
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
