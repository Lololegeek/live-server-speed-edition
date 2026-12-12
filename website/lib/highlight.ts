import 'server-only';
import { codeToHtml } from 'shiki';

/** Highlights code at build time with light and dark themes, so no highlighter ships to the browser. */
export function highlight(code: string, lang: 'bash' | 'json' | 'md' | 'js' | 'ts' | 'text' | 'powershell' = 'bash') {
  return codeToHtml(code.trim(), {
    lang,
    themes: { light: 'github-light', dark: 'vitesse-dark' },
    defaultColor: false,
  });
}
