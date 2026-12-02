import type { MetadataRoute } from 'next';
import { site } from '@/lib/site';

export default function robots(): MetadataRoute.Robots {
  if (!site.isIndexable) {
    return { rules: [{ userAgent: '*', disallow: '/' }] };
  }

  return {
    rules: [{ userAgent: '*', allow: '/' }],
    // Директиву Host розуміє лише Яндекс; Google і Bing її ігнорують.
    sitemap: `${site.url}/sitemap.xml`,
  };
}
