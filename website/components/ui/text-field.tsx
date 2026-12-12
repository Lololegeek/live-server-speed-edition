'use client';

export function TextField({
  id,
  value,
  onChange,
  error,
  placeholder,
  disabled,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  placeholder?: string;
  disabled?: boolean;
}) {
  return (
    <div>
      <input
        id={id}
        value={value}
        disabled={disabled}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 w-full rounded-lg border border-fd-border bg-fd-background px-3 font-mono text-sm outline-none transition-colors focus:border-fd-primary disabled:opacity-50 aria-[invalid=true]:border-red-500"
      />
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}
