/**
 * Після продакшн-збірки на Vercel надсилає Bing лише ті адреси, що змінилися.
 * ChatGPT шукає через індекс Bing, тож нові статті потрапляють туди без
 * ручного «Запроса на индексирование».
 *
 * Як визначається «змінилося». Під час збірки на сайті ще працює попередній
 * деплой, тож скрипт завантажує його sitemap.xml і порівнює з новим:
 * - нова адреса — її не було в старому sitemap;
 * - змінена — інший lastmod або інший набір мовних версій (hreflang);
 * - видалена — була в старому sitemap, а в новому зникла (Bing перевірить і
 *   прибере її з індексу).
 * Правка тексту без оновлення `updatedAt` сюди не потрапить — дата в даних
 * сторінки і є сигналом «оновлено» і для sitemap, і для Bing.
 *
 * Якщо старий sitemap отримати не вдалося, надсилає всі адреси: зайвий раз
 * повідомити Bing безпечно, а пропустити нову сторінку — ні.
 *
 * Локальна збірка і превʼю нічого не надсилають. Помилка мережі не валить
 * деплой: сайт уже зібраний, а Bing можна сповістити наступним деплоєм.
 *
 * Запуск: npx tsx scripts/indexnow.ts
 * Перевірка без надсилання: INDEXNOW_DRY_RUN=1 VERCEL_ENV=production npx tsx scripts/indexnow.ts
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import sitemap from '../app/sitemap';
import { indexNowKey } from '../lib/indexnow';
import { canonicalHost } from '../lib/site';

const ENDPOINT = 'https://api.indexnow.org/indexnow';
const LIVE_SITEMAP = `https://${canonicalHost}/sitemap.xml`;

/** Те, що порівнюємо між старим і новим sitemap. */
interface Snapshot {
  lastmod: number | null;
  /** Мовні версії сторінки, відсортовані: «ru https://…|uk https://…». */
  alternates: string;
}

function keyFileMatches(): boolean {
  const path = join(process.cwd(), 'public', `${indexNowKey}.txt`);
  const content = readFileSync(path, 'utf8').trim();
  return content === indexNowKey;
}

function toTime(value: string | Date | undefined): number | null {
  if (value === undefined) return null;
  const time = new Date(value).getTime();
  return Number.isNaN(time) ? null : time;
}

function alternatesKey(pairs: [string, string][]): string {
  return pairs
    .map(([lang, href]) => `${lang} ${href}`)
    .sort()
    .join('|');
}

function decodeXml(value: string): string {
  return value
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');
}

/** Новий sitemap — з даних цієї збірки. */
function currentSnapshot(): Map<string, Snapshot> {
  const result = new Map<string, Snapshot>();
  for (const entry of sitemap()) {
    const languages = entry.alternates?.languages ?? {};
    const pairs = Object.entries(languages).filter(
      (pair): pair is [string, string] => typeof pair[1] === 'string',
    );
    result.set(entry.url, {
      lastmod: toTime(entry.lastModified),
      alternates: alternatesKey(pairs),
    });
  }
  return result;
}

/** Старий sitemap — з XML, який віддає сайт, що зараз у продакшні. */
export function parseSitemapXml(xml: string): Map<string, Snapshot> {
  const result = new Map<string, Snapshot>();
  for (const match of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const block = match[1] ?? '';
    const loc = block.match(/<loc>([\s\S]*?)<\/loc>/)?.[1];
    if (!loc) continue;
    const lastmod = block.match(/<lastmod>([\s\S]*?)<\/lastmod>/)?.[1];
    const pairs: [string, string][] = [];
    for (const [tag] of block.matchAll(/<xhtml:link\b[^>]*>/g)) {
      const lang = tag.match(/hreflang="([^"]*)"/)?.[1];
      const href = tag.match(/href="([^"]*)"/)?.[1];
      if (lang && href) pairs.push([lang, decodeXml(href)]);
    }
    result.set(decodeXml(loc.trim()), {
      lastmod: toTime(lastmod?.trim()),
      alternates: alternatesKey(pairs),
    });
  }
  return result;
}

/** Адреси, про які варто повідомити Bing, з причиною для лога. */
export function diffSitemaps(
  previous: Map<string, Snapshot>,
  next: Map<string, Snapshot>,
): { url: string; reason: 'нова' | 'змінена' | 'видалена' }[] {
  const changes: { url: string; reason: 'нова' | 'змінена' | 'видалена' }[] = [];
  for (const [url, now] of next) {
    const before = previous.get(url);
    if (!before) changes.push({ url, reason: 'нова' });
    else if (before.lastmod !== now.lastmod || before.alternates !== now.alternates) {
      changes.push({ url, reason: 'змінена' });
    }
  }
  for (const url of previous.keys()) {
    if (!next.has(url)) changes.push({ url, reason: 'видалена' });
  }
  return changes;
}

async function fetchLiveSitemap(): Promise<Map<string, Snapshot> | null> {
  try {
    const response = await fetch(LIVE_SITEMAP, { signal: AbortSignal.timeout(15_000) });
    if (!response.ok) {
      console.warn(`IndexNow: ${LIVE_SITEMAP} відповів HTTP ${response.status}.`);
      return null;
    }
    const parsed = parseSitemapXml(await response.text());
    return parsed.size > 0 ? parsed : null;
  } catch (error) {
    console.warn(`IndexNow: не вдалося завантажити ${LIVE_SITEMAP}.`, error);
    return null;
  }
}

async function main(): Promise<void> {
  if (process.env.VERCEL_ENV !== 'production') {
    console.log('IndexNow: пропущено (не продакшн-збірка).');
    return;
  }

  if (!keyFileMatches()) {
    throw new Error('IndexNow: вміст public/<ключ>.txt не збігається з lib/indexnow.ts');
  }

  const next = currentSnapshot();
  if (next.size === 0) {
    throw new Error('IndexNow: sitemap порожній');
  }

  const previous = await fetchLiveSitemap();
  let urlList: string[];
  if (previous) {
    const changes = diffSitemaps(previous, next);
    for (const { url, reason } of changes) console.log(`IndexNow: ${reason} — ${url}`);
    urlList = changes.map((change) => change.url);
  } else {
    console.warn('IndexNow: старого sitemap немає, надсилаю всі адреси.');
    urlList = [...next.keys()];
  }

  if (urlList.length === 0) {
    console.log('IndexNow: змін у sitemap немає, нічого не надсилаю.');
    return;
  }

  if (process.env.INDEXNOW_DRY_RUN) {
    console.log(`IndexNow: пробний запуск, надіслав би ${urlList.length} адрес.`);
    return;
  }

  let response: Response;
  try {
    response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host: canonicalHost,
        key: indexNowKey,
        keyLocation: `https://${canonicalHost}/${indexNowKey}.txt`,
        urlList,
      }),
    });
  } catch (error) {
    console.warn('IndexNow: не вдалося звʼязатися з Bing, деплой не зупиняю.', error);
    return;
  }

  if (response.ok || response.status === 202) {
    console.log(`IndexNow: надіслано ${urlList.length} адрес (HTTP ${response.status}).`);
    return;
  }

  const body = await response.text();
  console.warn(`IndexNow: Bing відповів HTTP ${response.status}. ${body}`);
}

// Запуск лише як скрипт: тест імпортує parseSitemapXml і diffSitemaps без побічних дій.
if (process.argv[1]?.endsWith('indexnow.ts')) {
  main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
