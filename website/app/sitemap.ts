import type { MetadataRoute } from 'next';
import { links } from '@/lib/shared';
import { source } from '@/lib/source';

export const dynamic = 'force-static';

// The site is exported with trailing slashes, so each page lives at <path>/.
const url = (path: string) => `${links.site}${path.replace(/\/$/, '')}/`;

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: url('/'), changeFrequency: 'weekly', priority: 1 },
    ...source.getPages().map((page) => ({
      url: url(page.url),
      changeFrequency: 'weekly' as const,
      priority: page.slugs.length === 0 ? 0.8 : 0.6,
    })),
  ];
}
