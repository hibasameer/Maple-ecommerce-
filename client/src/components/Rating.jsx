// Compact star rating display (read-only).
export default function Rating({ value = 0, count, size = 'text-sm' }) {
  const full = Math.floor(value);
  const half = value - full >= 0.5;
  return (
    <div className={`flex items-center gap-1 ${size}`}>
      <span className="text-amber-400 leading-none">
        {'★'.repeat(full)}
        {half ? '⯨' : ''}
        <span className="text-slate-200">{'★'.repeat(5 - full - (half ? 1 : 0))}</span>
      </span>
      {count != null && <span className="text-slate-400 text-xs">({count})</span>}
    </div>
  );
}
