# Аудит сайту під ШІ-пошуковики

Дата перевірки: 22.09.2026. Перевірено код репозиторію і продакшн
https://www.psykristel.com (через `curl`).

Мета — посилити трафік із ChatGPT, Perplexity, Claude, Gemini і Google AI Overviews.
За даними Amplitude, ChatGPT уже приводить відвідувачів (`utm_source=chatgpt.com`), і
вони конвертуються краще, ніж платна реклама.

## Коротко

Сайт уже добре підготовлений для ШІ-пошуковиків. Критична проблема одна — кризова
лінія 7333. Її видалили в коміті `d67088a` («removed free session block») разом зі
згадками про безкоштовну консультацію. У тому ж коміті зник і кризовий тригер тесту
PHQ-9: якщо людина відповідає, що думає про самоушкодження, результат тесту зараз про
це ніяк не реагує. Решта — помилки в JSON-LD, метадані внутрішніх сторінок і прогалини
в текстах.

## Що вже в порядку

- **Canonical** уже `https://www.psykristel.com`, його задає `lib/site.ts` через
  `canonicalHost`.
- **JSON-LD є**: `Person`, `ProfessionalService`, `FAQPage` на головній; на темах —
  `WebPage`, `BreadcrumbList`, `FAQPage`. На головній розмічені всі 8 питань FAQ,
  стільки ж, скільки `<summary>` у блоці.
- **Ботів не блокує ніщо.** GPTBot, ChatGPT-User, OAI-SearchBot, PerplexityBot,
  Perplexity-User, ClaudeBot, Claude-User, Claude-SearchBot, anthropic-ai,
  Google-Extended, Googlebot, Bingbot, Applebot-Extended отримують 200 і повний HTML із
  JSON-LD. `robots.txt` дозволяє всіх, sitemap актуальний (усі опубліковані теми й
  тести). `llms.txt` уже є: 34 КБ, будується з тих самих даних, що й сторінки.
- **SSR у порядку.** `ssr: false` і `dynamic()` ніде немає. Каруселі з `'use client'`
  теж рендеряться на сервері, а відповіді FAQ у `<details>` є в HTML.
  `grep -c "анорексія"` дає 7 точних збігів, по основі «анорексі» — 14.
- **Семантика:** один `<h1>` на сторінку, ієрархія h2→h3 правильна, є `<main>`,
  `<nav>`, `<article>`, `<section>`, `<dl>` для цифр.
- **Конкретика в тексті є:** «8+ років практики», «1 600 ₴» (з нерозривним пробілом,
  тому звичайний grep «1 600» дає 0), «гештальт», «центрі Києва».
- **Title і description** не згадують безкоштовну консультацію.

---

## Критичні

### 1. Кризова лінія 7333 і кризовий тригер PHQ-9

**Поточний стан.** У `d67088a` видалено:

- `site.crisisLine` у `lib/site.ts`;
- компонент `components/CrisisBar.tsx` (і `CrisisBar.module.css`) та його підключення
  в `app/layout.tsx`;
- абзац із лінією в `components/Privacy.tsx`;
- `flag: 'crisis'` на 9-му питанні та `crisisOnAlert` у `lib/tests/phq9.ts`;
- поле `crisis` у `lib/tests/scoring.ts` і `lib/tests/types.ts`;
- кризовий блок у `components/tests/TestResult.tsx` і стиль `.crisis` у
  `components/tests/Test.module.css`;
- дві перевірки в `scripts/check-tests.ts`.

Схоже, це побічний ефект прибирання слова «безкоштовно»: у тексті лінії було
«(безкоштовно, цілодобово)».

**Що зробити:**

- повернути всі ці фрагменти з `d67088a^`;
- банер покращити: посилання `tel:7333`, назва лінії, номери 103 і 112 для загрози
  життю;
- додати лінію в розділ «Важливо» в `app/llms.txt/route.ts` (рядки 98–103);
- лишити перевірки PHQ-9 у `check-tests.ts`, щоб збірка падала, якщо тригер знову
  зникне.

Перед публікацією звірити актуальний номер і умови лінії на сайті Lifeline Ukraine.

Чернетка банера:

```tsx
import { site } from '@/lib/site';
import styles from './CrisisBar.module.css';

export function CrisisBar() {
  return (
    <aside className={styles.crisis} aria-label="Невідкладна допомога">
      Якщо стан гострий і допомога потрібна просто зараз — Лінія запобігання самогубствам{' '}
      <a href={`tel:${site.crisisLine}`}>
        <b>{site.crisisLine}</b>
      </a>{' '}
      (цілодобово, дзвінок безкоштовний). Якщо є загроза життю —{' '}
      <a href="tel:103">103</a> або <a href="tel:112">112</a>.
    </aside>
  );
}
```

---

## Важливі

### 2. JSON-LD на головній (`lib/jsonLd.ts`, рядки 13–86)

**Невалідні властивості.** Три поля не належать до типу `ProfessionalService`,
валідатор schema.org їх не розпізнає:

- `provider` (рядок 49) — це властивість `Service`; для організації правильно
  `founder` або `employee`;
- `availableLanguage` (рядок 51) — властивість `ContactPoint` і `Service`; для
  організації правильно `knowsLanguage`;
- `serviceType` (рядки 52–57) — властивість `Service`.

**Чого бракує в `Person`:** `hasCredential`, `knowsLanguage`, `worksFor`,
`workLocation`. У `sameAs` немає профілю на qui.help.

**Про поля з брифу.** `areaServed` і `availableLanguage` у `Person` не існують, тому
замість них — `workLocation` і `knowsLanguage`. На `MedicalBusiness` не переходимо:
психолог — не медичний заклад. Код уже свідомо відмовився від `MedicalWebPage` з тієї
ж причини (коментар у рядках 154–157).

**Чого бракує в `ProfessionalService`:** `address` (Київ), `contactPoint` із Telegram.

**На головній немає вузлів** `WebSite` і `WebPage` з `dateModified`.

### 3. JSON-LD на сторінках тем (`lib/jsonLd.ts`, рядки 88 і 158–196)

- Немає окремого `Service` для кожного напряму.
- `author` — анонімний `Person` без `@id`, тому ШІ не звʼязує автора з фахівцем із
  головної.

### 4. Внутрішні сторінки втрачають частину Open Graph і Twitter-мети

**Де:** `app/[slug]/page.tsx` (рядки 26–31), `app/tests/[slug]/page.tsx`
(рядки 32–37), `app/tests/page.tsx` (рядки 13–19).

**Поточний стан.** Next.js не зливає вкладений `openGraph`, а замінює його цілком.
Тому на `/anorexia`, `/tests` та інших сторінках немає `og:image`, `og:site_name` і
`og:locale`. А `twitter:title` і `twitter:description` скрізь лишаються від головної:
«Психолог з РХП — Крістель Кравець».

**Що зробити:** один спільний хелпер `pageMetadata()`, код нижче.

### 5. FAQ на головній не відповідає на питання, які найчастіше ставлять ШІ (`lib/content.ts`, рядки 232–273)

- Усі 8 питань — про РХП, оплату і конфіденційність.
- Немає окремих коротких відповідей на питання: скільки коштує сесія, де проходять
  очні сесії, яка освіта, чи працюєте з тривогою і панічними атаками, чи працюєте з
  підлітками.
- ШІ найохочіше цитує саме пари «питання → абзац». Чернетки — нижче; їх має погодити
  Крістель.

### 6. `llms.txt` (`app/llms.txt/route.ts`)

- У розділі «Коротко» (рядки 32–45) немає «8+ років у психотерапії»: масив `stats` у
  файл узагалі не потрапляє.
- Рядок 43, «перенесення безкоштовне», варто замінити на «перенесення без втрат».
  Інакше модель може склеїти це зі старою безкоштовною консультацією.
- Немає кризової лінії (див. пункт 1) і дати оновлення.

### 7. Домен без www редиректить через 307 (тимчасовий редирект)

`curl -sI https://psykristel.com/` повертає `HTTP/2 307`.

**Що зробити:** це не код, а налаштування домену у Vercel (Domains →
`psykristel.com` → Redirect to `www`). Статус треба змінити на 308 Permanent.

### 8. Сторінка `/teens` — чернетка (`lib/topics/teens.ts:34`, `published: false`)

Підліткова терапія заявлена як спеціалізація, але окремої сторінки в індексі немає.
Перед публікацією Крістель має підтвердити правила практики з коментаря в рядках
16–25: вікова межа, межі конфіденційності.

---

## Бажані

- **`components/Contact.tsx:23`** — блок `<div className={styles.info}>` замінити на
  `<address>` і додати в CSS `font-style: normal`.
- **`components/AccordionList.tsx:19`** — відповідь лежить прямо в
  `<div className="panel">`; загорнути текст у `<p>`.
- **`components/Pricing.tsx:23`** — картки тарифів зробити `<article>` замість `<div>`.
- **`app/layout.tsx:70–77`** — OG-зображення вертикальне (933×1400) і у форматі webp.
  Для `summary_large_image` краще окремий JPG 1200×630.
- **`app/layout.tsx:34–35`** — у description додати конкретику. Варіант: «Психолог з
  РХП Крістель Кравець: терапія анорексії, булімії, переїдання, тривоги й панічних
  атак. Гештальт-підхід, 8+ років практики. Онлайн і в центрі Києва.»
- **`components/topics/TopicPage.tsx`** — показувати видиму дату «Оновлено» через
  `<time dateTime={topic.updatedAt}>`. Це сигнал свіжості і для людей, і для ботів.
- **`components/Services.tsx:23–27`** — неузгоджені відмінки: «допомагаю з …
  тривожні стани та тривожні розлади, депресія». Правильно: «тривожними станами й
  розладами, депресією». Це речення ШІ може процитувати дослівно.
- **Bing Webmaster Tools + IndexNow.** Верифікації не видно ні в мета-тегах, ні через
  файл `BingSiteAuth.xml` (404). Пункт уже є в `docs/seo-growth-roadmap.md`. Для
  ChatGPT Search це важливо, бо він значною мірою спирається на індекс Bing.
- **Не додавати `AggregateRating`** із власних відгуків: Google вважає це
  self-serving розміткою і може накласти санкції.

---

## Код

### `lib/site.ts` — нові поля в `site`

Адресу psihologi.top додати, коли там виправлять «в навчанні» (див.
`docs/profile-facts.md`).

```ts
  crisisLine: '7333',
  sameAs: [
    'https://www.instagram.com/psy_kristel',
    'https://t.me/Krav_Kristel',
    'https://www.qui.help/psychologists/details/kristel-kravets',
  ],
```

### `lib/jsonLd.ts` — головна

```ts
import { certificates, faq, plans } from './content';
import { prices, site } from './site';

const personId = `${site.url}/#kristel`;
const practiceId = `${site.url}/#practice`;
const websiteId = `${site.url}/#website`;

const kyivAddress = {
  '@type': 'PostalAddress',
  addressLocality: 'Київ',
  addressCountry: 'UA',
} as const;

const areaServed = [
  { '@type': 'City', name: 'Київ' },
  { '@type': 'Country', name: 'Україна' },
] as const;

/** Вбудований, а не лише @id: сторінку теми бот може прочитати, не бачивши головної. */
const author = {
  '@type': 'Person',
  '@id': personId,
  name: site.shortName,
  jobTitle: site.jobTitle,
  url: site.url,
} as const;

export function buildJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': websiteId,
        url: site.url,
        name: site.name,
        inLanguage: site.lang,
        publisher: { '@id': personId },
      },
      {
        '@type': 'WebPage',
        '@id': `${site.url}/#webpage`,
        url: site.url,
        name: 'Психолог з РХП — терапія анорексії, булімії, тривоги',
        inLanguage: site.lang,
        isPartOf: { '@id': websiteId },
        about: { '@id': personId },
        dateModified: site.updatedAt,
      },
      {
        '@type': 'Person',
        '@id': personId,
        name: site.shortName,
        jobTitle: site.jobTitle,
        description:
          'Психолог, гештальт-терапевт у процесі сертифікації, фахівець з розладів харчової поведінки. 8+ років у психотерапії. Працює з дорослими та підлітками онлайн і в центрі Києва.',
        image: `${site.url}${site.ogImage}`,
        url: site.url,
        sameAs: site.sameAs,
        worksFor: { '@id': practiceId },
        workLocation: { '@type': 'Place', address: kyivAddress },
        knowsLanguage: site.lang,
        knowsAbout: [
          'Розлади харчової поведінки',
          'Анорексія',
          'Булімія',
          'Компульсивне переїдання',
          'Тривожні розлади',
          'Панічні атаки',
          'Підліткова психотерапія',
          'Гештальт-терапія',
          'Тілесно-орієнтована терапія',
        ],
        alumniOf: [
          {
            '@type': 'CollegeOrUniversity',
            name: 'Київський національний університет імені Тараса Шевченка',
          },
          { '@type': 'EducationalOrganization', name: 'Київський Гештальт Університет' },
        ],
        // Гештальт-сертифікат навмисно не тут: він ще в процесі, а hasCredential — це вже отримане.
        hasCredential: [
          {
            '@type': 'EducationalOccupationalCredential',
            name: 'Бакалавр, спеціальність «Психологія»',
            credentialCategory: 'degree',
            educationalLevel: 'Бакалавр',
            recognizedBy: {
              '@type': 'CollegeOrUniversity',
              name: 'Київський національний університет імені Тараса Шевченка',
            },
          },
          ...certificates.map((cert) => ({
            '@type': 'EducationalOccupationalCredential',
            name: cert.title,
            credentialCategory: 'certificate',
            description: cert.meta,
            image: `${site.url}${cert.src}`,
          })),
        ],
      },
      {
        '@type': 'ProfessionalService',
        '@id': practiceId,
        name: `${site.shortName} — психологічна практика`,
        url: site.url,
        image: `${site.url}${site.ogImage}`,
        description:
          'Індивідуальна та підліткова психотерапія з фокусом на РХП, тривозі та панічних атаках. Гештальт-підхід. Сесії онлайн і очно в центрі Києва.',
        founder: { '@id': personId },
        employee: { '@id': personId },
        address: kyivAddress,
        areaServed,
        knowsLanguage: site.lang,
        priceRange: `₴${prices.individual}-₴${prices.teenPair}`,
        currenciesAccepted: 'UAH',
        sameAs: [site.instagramUrl, site.telegramUrl],
        contactPoint: {
          '@type': 'ContactPoint',
          contactType: 'Запис на консультацію',
          url: site.telegramUrl,
          availableLanguage: site.lang,
          areaServed,
        },
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'Сесії психолога',
          itemListElement: plans.map((plan) => ({
            '@type': 'Offer',
            price: String(plan.price),
            priceCurrency: 'UAH',
            itemOffered: {
              '@type': 'Service',
              name: plan.title,
              serviceType: 'Психотерапія',
              provider: { '@id': practiceId },
              areaServed,
            },
          })),
        },
      },
      {
        '@type': 'FAQPage',
        '@id': `${site.url}/#faq`,
        mainEntity: faq.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: { '@type': 'Answer', text: item.answer },
        })),
      },
    ],
  };
}
```

### Сторінки тем — `Service` для кожного напряму

У `lib/topics/types.ts` додається поле
`service: { name: string; price: keyof typeof prices }`. Значення для кожної теми:

| Тема | `name` | `price` |
| --- | --- | --- |
| `eating-disorders` | Терапія розладів харчової поведінки | `eatingDisorder` |
| `anorexia` | Терапія анорексії | `eatingDisorder` |
| `bulimia` | Терапія булімії | `eatingDisorder` |
| `binge-eating` | Терапія компульсивного переїдання | `eatingDisorder` |
| `anxiety-and-panic-attacks` | Терапія тривоги та панічних атак | `individual` |
| `teens` | Підліткова терапія та сесії з батьками | `teenPair` |

Вузол, який додається в `@graph` у `buildTopicJsonLd`:

```ts
      {
        '@type': 'Service',
        '@id': `${url}#service`,
        name: topic.service.name,
        serviceType: 'Психотерапія',
        description: topic.description,
        url,
        provider: { '@id': practiceId },
        areaServed,
        availableChannel: [
          {
            '@type': 'ServiceChannel',
            name: 'Онлайн: відеозвʼязок або месенджер',
            serviceUrl: site.telegramUrl,
            availableLanguage: site.lang,
          },
          {
            '@type': 'ServiceChannel',
            name: 'Очно в центрі Києва',
            serviceLocation: { '@type': 'Place', address: kyivAddress },
            availableLanguage: site.lang,
          },
        ],
        offers: {
          '@type': 'Offer',
          price: String(prices[topic.service.price]),
          priceCurrency: 'UAH',
        },
      },
```

### Хелпер метаданих — новий файл `lib/metadata.ts`

Використовується на трьох сторінках із пункту 4.

```ts
import type { Metadata } from 'next';
import { site } from './site';

/** Next.js замінює вкладений openGraph цілком, тож спільні поля треба передавати щоразу. */
export function pageMetadata({
  title,
  description,
  path,
  type = 'article',
}: {
  title: string;
  description: string;
  path: string;
  type?: 'article' | 'website';
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type,
      url: path,
      title,
      description,
      siteName: site.name,
      locale: site.locale,
      images: [{ url: site.ogImage, width: 933, height: 1400, alt: `Психолог ${site.shortName}` }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [site.ogImage] },
  };
}
```

### Нові питання FAQ для `lib/content.ts`

Лише факти, які вже є на сайті; тексти треба погодити з Крістель.

```ts
  {
    question: 'Скільки коштує сесія психолога?',
    answer: `Індивідуальна сесія і терапія РХП — ${formatPrice(prices.individual)} за 50–60 хвилин, онлайн або очно в центрі Києва. Спільна сесія підлітка з батьками — ${formatPrice(prices.teenPair)}. Оплата — за добу до зустрічі.`,
  },
  {
    question: 'Де проходять очні сесії і як працювати онлайн?',
    answer: 'Очні сесії — у кабінеті в центрі Києва. Онлайн працюю через відеозвʼязок або зручний месенджер. Сесії проходять українською мовою.',
  },
  {
    question: 'Яка у вас освіта і досвід?',
    answer: 'Я маю бакалаврат з психології (КНУ ім. Тараса Шевченка) і завершила шестирічну програму гештальт-терапії в Київському Гештальт Університеті, зараз у процесі сертифікації. У психотерапії я понад 8 років. Маю більше 150 годин супервізії і пройшла окреме навчання з терапії РХП, з психіатрії та з роботи з панічними атаками.',
  },
  {
    question: 'Чи працюєте ви з тривогою та панічними атаками?',
    answer: 'Так. Працюю з тривожними розладами, ОКР, фобіями й панічними атаками в гештальт-підході. Разом розбираємо, що відбувається з тілом і думками під час нападу, і шукаємо способи допомогти собі в моменті.',
  },
```

Для «шестирічної програми» і «8 років» тут дотримано правило з
`docs/profile-facts.md`: ці цифри не стоять поруч без пояснення. Питання про підлітків
свідомо не додане, поки не зафіксована вікова межа.

---

## Порядок впровадження

1. Кризова лінія: `site.ts`, `CrisisBar`, `layout`, `Privacy`, PHQ-9 разом із
   перевірками в `check-tests.ts`, `llms.txt`. Окремий коміт.
2. JSON-LD головної і тем, поле `service` у `TopicDefinition`, `sameAs`.
3. `pageMetadata()` на трьох сторінках.
4. FAQ і `llms.txt`: «8+ років», «без втрат», дата оновлення.
5. Семантичні дрібниці: `<address>`, `<p>` у FAQ, `<article>` у тарифах, видима дата
   на темах.
6. Перевірка: `npm run lint`, `npm run typecheck`, `npm run build` (разом із
   `check:tests` і `check:topics`), а також JSON-LD через validator.schema.org на
   локальній збірці.

Поза кодом: редирект 307→308 у Vercel і підключення Bing Webmaster Tools.

## Відкриті питання

- **Адреса кабінету:** наскільки детально її показувати в розмітці й тексті — лише
  «центр Києва», район або метро, чи повну адресу.
- **Нові питання FAQ:** Крістель має погодити чотири чернетки вище, бо вони написані
  від її імені.
- **Вікова межа для підлітків:** потрібна для FAQ і для публікації `/teens`.
