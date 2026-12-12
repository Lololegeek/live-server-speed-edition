import { createGetUrl } from 'fumadocs-core/source';

export const appName = 'Live Server SE';
export const docsRoute = '/docs';
export const docsImageRoute = '/og/docs';
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

export const gitConfig = {
  user: 'Lololegeek',
  repo: 'live-server-speed-edition',
  branch: 'main',
};

export const links = {
  github: `https://github.com/${gitConfig.user}/${gitConfig.repo}`,
  marketplace: 'https://marketplace.visualstudio.com/items?itemName=Lololegeek.live-server-speed-edition',
  issues: `https://github.com/${gitConfig.user}/${gitConfig.repo}/issues`,
  site: `https://${gitConfig.user.toLowerCase()}.github.io/${gitConfig.repo}`,
};

/** Prefix for files in /public, which next/link does not rewrite. */
export const asset = (file: string) => `${basePath}${file}`;

const getImageUrl = createGetUrl(docsImageRoute);

export function getPageImageUrl(page: { slugs: string[]; locale?: string }) {
  const segments = [...page.slugs, 'image.png'];

  return { segments, url: getImageUrl(segments, page.locale) };
}
