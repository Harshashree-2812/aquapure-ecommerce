const BADGE_STYLES: Record<string, string> = {
  placed: 'bg-sky-100 text-sky-800 ring-sky-200',
  confirmed: 'bg-indigo-100 text-indigo-800 ring-indigo-200',
  packed: 'bg-violet-100 text-violet-800 ring-violet-200',
  shipped: 'bg-amber-100 text-amber-800 ring-amber-200',
  delivered: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
  cancelled: 'bg-rose-100 text-rose-800 ring-rose-200',
  pending: 'bg-amber-100 text-amber-800 ring-amber-200',
  approved: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
  rejected: 'bg-rose-100 text-rose-800 ring-rose-200',
  paid: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
  failed: 'bg-rose-100 text-rose-800 ring-rose-200',
  scheduled: 'bg-sky-100 text-sky-800 ring-sky-200',
  in_progress: 'bg-indigo-100 text-indigo-800 ring-indigo-200',
  completed: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
  customer: 'bg-aqua-100 text-aqua-800 ring-aqua-200',
  dealer: 'bg-purple-100 text-purple-800 ring-purple-200',
};

export function StatusBadge({ value }: { value: string }) {
  const style = BADGE_STYLES[value] ?? 'bg-slate-100 text-slate-700 ring-slate-200';
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ring-1 ${style}`}
    >
      {value.replace(/_/g, ' ')}
    </span>
  );
}
