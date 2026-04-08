import type { ReactNode } from 'react';

export interface HoverPoint {
  chartTitle: string;
  label: string;
  value: number;
}

export function Frame({
  title,
  subtitle,
  active,
  onClick,
  children,
}: {
  title: string;
  subtitle: string;
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-2xl border bg-white p-4 text-left shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md ${
        active
          ? 'border-red-500 shadow-md shadow-red-600/10 ring-2 ring-red-200/80'
          : 'border-red-200/80 hover:border-red-300/80'
      }`}
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-red-700">{title}</p>
      <p className="mt-0.5 text-[11px] text-red-900/60">{subtitle}</p>
      <div className="mt-2 h-28 rounded-lg border border-red-100 bg-[linear-gradient(to_right,rgba(153,27,27,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(153,27,27,0.06)_1px,transparent_1px)] bg-[size:14px_14px] p-2">
        {children}
      </div>
    </button>
  );
}

export function BarsChart({
  chartTitle,
  labels,
  values,
  colors,
  onHover,
}: {
  chartTitle: string;
  labels: string[];
  values: number[];
  colors: string[];
  onHover: (point: HoverPoint) => void;
}) {
  const max = Math.max(...values, 1);
  return (
    <div className="flex h-full items-end gap-2">
      {values.map((value, index) => (
        <button
          key={`${labels[index] ?? index}-${value}`}
          type="button"
          onMouseEnter={() =>
            onHover({
              chartTitle,
              label: labels[index] ?? `Point ${index + 1}`,
              value,
            })
          }
          className={`w-full max-w-5 rounded-t ${colors[index % colors.length]} transition hover:opacity-85`}
          style={{ height: `${Math.max(10, Math.round((value / max) * 92))}%` }}
          title={`${labels[index] ?? `Point ${index + 1}`}: ${value}`}
        />
      ))}
    </div>
  );
}

export function LineChart({
  chartTitle,
  labels,
  values,
  color,
  onHover,
}: {
  chartTitle: string;
  labels: string[];
  values: number[];
  color: string;
  onHover: (point: HoverPoint) => void;
}) {
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const range = Math.max(max - min, 1);
  const points = values
    .map((value, index) => {
      const x = (index / (values.length - 1 || 1)) * 100;
      const y = 100 - ((value - min) / range) * 100;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible">
      <polyline points={points} fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      {values.map((value, index) => {
        const x = (index / (values.length - 1 || 1)) * 100;
        const y = 100 - ((value - min) / range) * 100;
        return (
          <circle
            key={`${labels[index] ?? index}-${value}`}
            cx={x}
            cy={y}
            r="3.2"
            fill={color}
            className="cursor-pointer"
            onMouseEnter={() =>
              onHover({
                chartTitle,
                label: labels[index] ?? `Point ${index + 1}`,
                value,
              })
            }
          >
            <title>{`${labels[index] ?? `Point ${index + 1}`}: ${value}`}</title>
          </circle>
        );
      })}
    </svg>
  );
}

export function AreaChart({
  chartTitle,
  labels,
  values,
  onHover,
}: {
  chartTitle: string;
  labels: string[];
  values: number[];
  onHover: (point: HoverPoint) => void;
}) {
  const max = Math.max(...values, 1);
  const points = values
    .map((value, index) => {
      const x = (index / (values.length - 1 || 1)) * 100;
      const y = 100 - (value / max) * 90;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible">
      <polygon points={`0,100 ${points} 100,100`} fill="#60a5fa" opacity="0.75" />
      <polyline points={points} fill="none" stroke="#2563eb" strokeWidth="3" />
      {values.map((value, index) => {
        const x = (index / (values.length - 1 || 1)) * 100;
        const y = 100 - (value / max) * 90;
        return (
          <circle
            key={`${labels[index] ?? index}-${value}`}
            cx={x}
            cy={y}
            r="2.8"
            fill="#1d4ed8"
            className="cursor-pointer"
            onMouseEnter={() =>
              onHover({
                chartTitle,
                label: labels[index] ?? `Point ${index + 1}`,
                value,
              })
            }
          >
            <title>{`${labels[index] ?? `Point ${index + 1}`}: ${value}`}</title>
          </circle>
        );
      })}
    </svg>
  );
}
