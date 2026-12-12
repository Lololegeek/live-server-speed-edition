import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { Logo } from '@/components/logo';
import { links } from './shared';

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: <Logo />,
    },
    githubUrl: links.github,
    links: [
      { text: 'Docs', url: '/docs' },
      { text: 'CLI', url: '/docs/cli' },
    ],
  };
}
