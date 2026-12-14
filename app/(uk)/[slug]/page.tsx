import type { Metadata } from 'next';
import { TopicRoute, topicMetadata, topicParams } from '@/components/pages/TopicRoute';

type Props = { params: Promise<{ slug: string }> };

/** Невідомий slug має падати в 404 на збірці, а не рендеритись у рантаймі. */
export const dynamicParams = false;

export function generateStaticParams() {
  return topicParams('uk');
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return topicMetadata(slug, 'uk');
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  return <TopicRoute slug={slug} lang="uk" />;
}
