export function ErrorText({ message }: { message?: string }) {
  if (!message) return null;

  return (
    <div className="flex items-start gap-2.5 rounded-[var(--radius-sm)] border border-rose-200 bg-rose-50 px-4 py-3">
      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-rose-200 text-[10px] font-bold text-rose-700">
        !
      </span>
      <p className="text-sm text-rose-700">{message}</p>
    </div>
  );
}
