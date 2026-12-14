import type { Metadata } from 'next';
import { About } from '@/components/About';
import { Certificates } from '@/components/Certificates';
import { Contact } from '@/components/Contact';
import { Faq } from '@/components/Faq';
import { Hero } from '@/components/Hero';
import { JsonLd } from '@/components/JsonLd';
import { Pricing } from '@/components/Pricing';
import { Privacy } from '@/components/Privacy';
import { Reviews } from '@/components/Reviews';
import { Services } from '@/components/Services';
import { Topics } from '@/components/Topics';
import type { Lang } from '@/lib/i18n';
import { getContent, reviewCards } from '@/lib/i18n/content';
import { buildJsonLd } from '@/lib/jsonLd';
import { rootMetadata } from '@/lib/rootMetadata';

/**
 * Головна бере title, description, canonical і hreflang із кореневих метаданих
 * мови: окремо їх не дублюємо, лише явно повторюємо alternates, бо саме тут
 * hreflang найважливіший.
 */
export function homeMetadata(lang: Lang): Metadata {
  const root = rootMetadata(lang);
  return { alternates: root.alternates };
}

export function HomePage({ lang }: { lang: Lang }) {
  const { services, faq } = getContent(lang);

  return (
    <>
      <Hero lang={lang} />
      <About lang={lang} />
      <Services lang={lang} items={services} />
      <Certificates lang={lang} />
      <Topics lang={lang} />
      <Pricing lang={lang} />
      <Contact lang={lang} />
      <Reviews lang={lang} items={reviewCards(lang)} />
      <Faq lang={lang} items={faq} />
      <Privacy lang={lang} />
      <JsonLd data={buildJsonLd(lang)} />
    </>
  );
}
