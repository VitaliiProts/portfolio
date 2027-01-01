/**
 * Надсилає в Bing адреси з /indexnow-pending.json, коли деплой уже на сайті.
 * Запускає .github/workflows/indexnow.yml після кожного пушу в main.
 *
 * 1. Чекає, поки сайт віддасть файл саме цього коміту.
 * 2. Перевіряє, що нові й змінені сторінки відповідають 200 і без noindex.
 * 3. Надсилає перевірені адреси одним запитом IndexNow.
 *
 * Без імпортів із проєкту: Node 24 запускає файл напряму, тож у GitHub Actions
 * не треба ставити залежності.
 *
 * Повторно надіслати список поточного деплою: Actions → IndexNow → Run workflow
 * або вручну: node scripts/indexnow-submit.ts --current
 * Перевірка без надсилання: INDEXNOW_DRY_RUN=1
 */
interface Pending {
  commit: string | null;
  host: string;
  key: string;
  changes: { url: string; reason: string }[];
}

const SITE = process.env.INDEXNOW_SITE ?? 'https://www.psykristel.com';
const ENDPOINT = process.env.INDEXNOW_ENDPOINT ?? 'https://api.indexnow.org/indexnow';
const POLL_MS = Number(process.env.INDEXNOW_POLL_MS ?? 10_000);
const WAIT_MS = Number(process.env.INDEXNOW_WAIT_MS ?? 20 * 60_000);
const PAGE_ATTEMPTS = 3;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Свіжа відповідь повз кеш браузера й CDN. */
async function get(url: string): Promise<Response> {
  return fetch(url, {
    cache: 'no-store',
    redirect: 'manual',
    signal: AbortSignal.timeout(15_000),
  });
}

async function readPending(): Promise<Pending | null> {
  try {
    const response = await get(`${SITE}/indexnow-pending.json?t=${Date.now()}`);
    return response.ok ? ((await response.json()) as Pending) : null;
  } catch {
    return null; // Тимчасова помилка мережі: спробуємо в наступному колі.
  }
}

async function waitForCommit(commit: string): Promise<Pending | null> {
  const deadline = Date.now() + WAIT_MS;
  const first = await readPending();
  let current = first;
  while (current?.commit !== commit) {
    if (Date.now() >= deadline) {
      // Vercel міг пропустити цей коміт і зібрати одразу наступний. Тоді зміни
      // вже в його списку: він порівнював із тією самою старою версією сайту.
      if (current && current.commit !== first?.commit) {
        console.log(`IndexNow: на сайті вже новіший коміт ${current.commit}, зміни надішле він.`);
        return null;
      }
      throw new Error(
        `IndexNow: за ${Math.round(WAIT_MS / 60_000)} хв коміт ${commit} не зʼявився на сайті. ` +
          'Найчастіше це означає, що збірка на Vercel не пройшла.',
      );
    }
    await sleep(POLL_MS);
    current = (await readPending()) ?? current;
  }
  return current;
}

/** Причина, чому сторінку рано показувати боту, або null, якщо все гаразд. */
async function problemWith(url: string): Promise<string | null> {
  try {
    const response = await get(url);
    if (response.status !== 200) return `HTTP ${response.status}`;
    if (/noindex/i.test(response.headers.get('x-robots-tag') ?? '')) return 'X-Robots-Tag: noindex';
    const robots = (await response.text()).match(/<meta[^>]+name="robots"[^>]*>/i)?.[0] ?? '';
    return /noindex/i.test(robots) ? 'meta robots: noindex' : null;
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}

async function main(): Promise<void> {
  const useCurrent = process.argv.includes('--current');
  const commit = process.env.GITHUB_SHA;
  if (!useCurrent && !commit) throw new Error('IndexNow: немає GITHUB_SHA');

  const pending = useCurrent ? await readPending() : await waitForCommit(commit ?? '');
  if (!pending) {
    if (useCurrent) throw new Error(`IndexNow: ${SITE}/indexnow-pending.json недоступний`);
    return;
  }
  console.log(`IndexNow: на сайті коміт ${pending.commit}, адрес у списку: ${pending.changes.length}.`);

  const ready: string[] = [];
  const failed: string[] = [];
  for (const { url, reason } of pending.changes) {
    // Видалену адресу надсилаємо як є: Bing має побачити саме 404 чи редирект.
    let problem = reason === 'видалена' ? null : await problemWith(url);
    for (let attempt = 1; problem && attempt < PAGE_ATTEMPTS; attempt += 1) {
      await sleep(POLL_MS);
      problem = await problemWith(url);
    }
    if (problem) failed.push(`${url} (${problem})`);
    else ready.push(url);
    console.log(`IndexNow: ${problem ? 'ПРОПУЩЕНО' : reason} — ${url}${problem ? ` (${problem})` : ''}`);
  }

  if (ready.length === 0) {
    console.log('IndexNow: надсилати нічого.');
  } else if (process.env.INDEXNOW_DRY_RUN) {
    console.log(`IndexNow: пробний запуск, надіслав би ${ready.length} адрес.`);
  } else {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host: pending.host,
        key: pending.key,
        keyLocation: `https://${pending.host}/${pending.key}.txt`,
        urlList: ready,
      }),
      signal: AbortSignal.timeout(30_000),
    });
    if (!response.ok) {
      throw new Error(`IndexNow: Bing відповів HTTP ${response.status}. ${await response.text()}`);
    }
    console.log(`IndexNow: надіслано ${ready.length} адрес (HTTP ${response.status}).`);
  }

  if (failed.length > 0) {
    throw new Error(`IndexNow: не готові до індексації: ${failed.join(', ')}`);
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
