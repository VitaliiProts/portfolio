import type { Metadata } from 'next';
import { ArticleRoute, articleMetadata, articleParams } from '@/components/pages/ArticleRoute';

type Props = { params: Promise<{ slug: string }> };

/** Невідомий slug має падати в 404 на збірці, а не рендеритись у рантаймі. */
export const dynamicParams = false;

export function generateStaticParams() {
  return articleParams('uk');
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return articleMetadata(slug, 'uk');
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  return <ArticleRoute slug={slug} lang="uk" />;
}
