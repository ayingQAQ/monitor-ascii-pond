import type { History } from "../data/api";
import { withGaps } from "./nodes";
export type LatencyRow = {
  ts: number;
  [key: string]: number | null | undefined;
};
export function latencyComparison(data: History | null) {
  // The shared rows define the axis/tooltip times; each line retains its own
  // samples and gaps so probes with different intervals do not break each other.
  const timestamps = new Map<number, LatencyRow>();
  const grouped = new Map<number, History["ping"]>();
  for (const point of data?.ping ?? []) {
    const group = grouped.get(point.task_id);
    if (group) group.push(point);
    else grouped.set(point.task_id, [point]);
  }
  const ids = [...grouped.keys()];
  const series = ids.map((id, index) => {
    const key = `probe_${id}`;
    const points = grouped.get(id)!.sort((a, b) => a.ts - b.ts);
    // Hub omits zero-loss entries from its window map. Older responses may omit the map.
    const loss = data?.loss[id] ?? (data?.hasWindowLoss && points.every((p) => p.latency !== null && !p.loss) ? 0 : undefined);
    const rows = withGaps(points, data?.step).map((p) => {
      const row: LatencyRow = {
        ts: p.ts,
        [key]: "latency" in p ? p.latency : null,
        [`${key}_low`]: "band" in p ? p.band?.[0] : undefined,
        [`${key}_high`]: "band" in p ? p.band?.[1] : undefined,
      };
      timestamps.set(p.ts, { ...timestamps.get(p.ts), ...row });
      return row;
    });
    return {
      key,
      label: data?.probes[id] || `探测 ${id}`,
      color: `var(--probe-${(index % 6) + 1})`,
      data: rows,
      range: [`${key}_low`, `${key}_high`] as [string, string],
      description:
        loss === undefined
          ? "窗口丢包 —"
          : `窗口丢包 ${loss.toLocaleString("zh-CN", { maximumFractionDigits: 2 })}%`,
      allLost: points.length > 0 && points.every((p) => p.latency === null),
    };
  });
  return { rows: [...timestamps.values()].sort((a, b) => a.ts - b.ts), series };
}
