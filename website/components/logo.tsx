import { asset } from '@/lib/shared';

export function Logo() {
  return (
    <span className="inline-flex items-center gap-2 font-semibold tracking-tight">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={asset('/icon.png')} alt="" width={24} height={24} className="rounded-md" />
      Live Server <span className="text-fd-primary">SE</span>
    </span>
  );
}
