/**
 * Перед продакшн-збіркою рахує, які адреси змінилися, і записує їх у
 * public/indexnow-pending.json. Сам нічого не надсилає.
 *
 * Чому не надсилає. Bing приходить за кілька секунд після сповіщення, а нова
 * версія відкривається на сайті лише після завершення деплою. Раніше адреси
 * йшли в Bing просто зі збірки: бот заставав 404 з noindex і запамʼятовував
 * «індексування заборонено» (так сталося з /articles/orthorexia). Тепер файл
 * виходить разом із деплоєм, а надсилає його scripts/indexnow-submit.ts із
 * GitHub Actions, коли сайт уже віддає саме цей коміт.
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
 * Якщо старий sitemap отримати не вдалося, записує всі адреси: зайвий раз
 * повідомити Bing безпечно, а пропустити нову сторінку — ні.
 *
 * Запускається в prebuild, щоб файл лежав у public/ ще до збірки. Локальна
 * збірка і превʼю його не створюють.
 *
 * Перевірка: VERCEL_ENV=production VERCEL_GIT_COMMIT_SHA=test npx tsx scripts/indexnow.ts
 */
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sitemap from '../app/sitemap';
import { indexNowKey } from '../lib/indexnow';
import { canonicalHost } from '../lib/site';

const PENDING_FILE = join(process.cwd(), 'public', 'indexnow-pending.json');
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

interface Change {
  url: string;
  reason: 'нова' | 'змінена' | 'видалена';
}

/** Адреси, про які варто повідомити Bing, з причиною для лога. */
export function diffSitemaps(
  previous: Map<string, Snapshot>,
  next: Map<string, Snapshot>,
): Change[] {
  const changes: Change[] = [];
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
  // Файл із попередньої збірки не має потрапити в цю: там чужий коміт.
  rmSync(PENDING_FILE, { force: true });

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

  const commit = process.env.VERCEL_GIT_COMMIT_SHA ?? null;
  if (!commit) {
    console.warn('IndexNow: немає VERCEL_GIT_COMMIT_SHA, GitHub Actions не впізнає деплой.');
  }

  const previous = await fetchLiveSitemap();
  let changes: Change[];
  if (previous) {
    changes = diffSitemaps(previous, next);
  } else {
    console.warn('IndexNow: старого sitemap немає, записую всі адреси.');
    changes = [...next.keys()].map((url) => ({ url, reason: 'змінена' }));
  }

  // Порожній список теж записуємо: за полем commit видно, що деплой уже на сайті.
  writeFileSync(
    PENDING_FILE,
    `${JSON.stringify({ commit, host: canonicalHost, key: indexNowKey, changes }, null, 2)}\n`,
  );
  for (const { url, reason } of changes) console.log(`IndexNow: ${reason} — ${url}`);
  console.log(`IndexNow: записано ${changes.length} адрес, надсилання — після деплою.`);
}

// Запуск лише як скрипт: тест імпортує parseSitemapXml і diffSitemaps без побічних дій.
if (process.argv[1]?.endsWith('indexnow.ts')) {
  main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
