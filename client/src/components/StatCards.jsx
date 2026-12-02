export default function StatCards({ items }) {
  return (
    <section
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      aria-label="Summary statistics"
    >
      {items.map((item) => {
        const hasValue = item.value !== null && item.value !== undefined && item.value !== '';

        return (
          <div key={item.label} className="paper-sheet p-5 flex flex-col justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#655e54]">
              {item.label}
            </p>
            <p className="font-mono-num text-3xl font-bold text-[#221f1b] leading-none">
              {hasValue ? item.value : '—'}
              {hasValue && item.unit && (
                <span className="text-xs font-normal text-[#655e54] ml-1.5">
                  {item.unit}
                </span>
              )}
            </p>
            {item.hint && (
              <p className="text-xs text-[#655e54]">{item.hint}</p>
            )}
          </div>
        );
      })}
    </section>
  );
}
