import type { Metadata } from 'next';
import { TestPage, testMetadata, testParams } from '@/components/pages/TestPage';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return testParams('uk');
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return testMetadata(slug, 'uk');
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  return <TestPage slug={slug} lang="uk" />;
}
