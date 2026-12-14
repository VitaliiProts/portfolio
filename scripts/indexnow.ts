/**
 * Після продакшн-збірки на Vercel надсилає Bing адреси з sitemap.
 * ChatGPT шукає через індекс Bing, тож нові статті потрапляють туди без
 * ручного «Запроса на индексирование».
 *
 * Локальна збірка і превʼю нічого не надсилають. Помилка мережі не валить
 * деплой: сайт уже зібраний, а Bing можна сповістити наступним деплоєм.
 *
 * Запуск: npx tsx scripts/indexnow.ts
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import sitemap from '../app/sitemap';
import { indexNowKey } from '../lib/indexnow';
import { canonicalHost } from '../lib/site';

const ENDPOINT = 'https://api.indexnow.org/indexnow';

function keyFileMatches(): boolean {
  const path = join(process.cwd(), 'public', `${indexNowKey}.txt`);
  const content = readFileSync(path, 'utf8').trim();
  return content === indexNowKey;
}

async function main(): Promise<void> {
  if (process.env.VERCEL_ENV !== 'production') {
    console.log('IndexNow: пропущено (не продакшн-збірка).');
    return;
  }

  if (!keyFileMatches()) {
    throw new Error('IndexNow: вміст public/<ключ>.txt не збігається з lib/indexnow.ts');
  }

  const urlList = sitemap().map((entry) => entry.url);
  if (urlList.length === 0) {
    throw new Error('IndexNow: sitemap порожній');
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

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
