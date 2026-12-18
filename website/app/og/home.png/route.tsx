import { generateOGImage } from 'fumadocs-ui/og';
import { appName } from '@/lib/shared';

export const revalidate = false;

// Social preview for the home page; docs pages get theirs from /og/docs.
export function GET() {
  return generateOGImage({
    title: 'Live Server Speed Edition',
    description: 'Live reload for static sites, PHP and JavaScript dev servers, in VS Code or from the terminal.',
    site: appName,
  });
}
