import { highlight } from '@/lib/highlight';
import { cn } from '@/lib/cn';
import { CopyButton } from './ui/copy-button';

export async function CodeBlock({
  code,
  lang = 'bash',
  title,
  copy = true,
  className,
}: {
  code: string;
  lang?: Parameters<typeof highlight>[1];
  title?: string;
  copy?: boolean;
  className?: string;
}) {
  const html = await highlight(code, lang);
  return (
    <div className={cn('group relative overflow-hidden rounded-xl border border-fd-border bg-fd-card', className)}>
      {title && (
        <div className="flex items-center gap-2 border-b border-fd-border px-4 py-2 font-mono text-xs text-fd-muted-foreground">
          <span className="size-2 rounded-full bg-fd-primary/70" />
          {title}
        </div>
      )}
      {copy && <CopyButton value={code.trim()} className="absolute right-2 top-2 z-10 bg-fd-card/80 backdrop-blur" />}
      <div
        className="shiki-block overflow-x-auto px-4 py-3 font-mono text-[13px] leading-relaxed [&_pre]:!bg-transparent"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  );
}
