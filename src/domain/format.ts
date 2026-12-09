const byteUnits = ["B", "KB", "MB", "GB", "TB", "PB"];
const wholeBytes = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const scaledBytes = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });

function formatBytes(n: number | null | undefined, base: 1000 | 1024): string {
  if (n == null || !Number.isFinite(n) || n < 0) return "—";
  let i = 0;
  while (i < byteUnits.length - 1 && n >= base ** (i + 1)) i++;
  return `${(i ? scaledBytes : wholeBytes).format(n / base ** i)} ${byteUnits[i]}`;
}
export const bytes = (n?: number | null) => formatBytes(n, 1024);
export const trafficBytes = (n: number | null | undefined, base: 1000 | 1024 = 1024) =>
  formatBytes(n, base);
export const rate = (n?: number | null) => (n == null ? "—" : `${bytes(n)}/s`);
export const pct = (used?: number, total?: number) =>
  used == null || total == null || total <= 0 ? null : (used / total) * 100;
export function duration(n?: number | null): string {
  if (n == null || !Number.isFinite(n)) return "—";
  return n >= 86400
    ? `${Math.floor(n / 86400)} 天`
    : n >= 3600
      ? `${Math.floor(n / 3600)} 小时`
      : n >= 60
        ? `${Math.floor(n / 60)} 分`
        : "不足 1 分";
}
export function expiry(days: number | null) {
  return days === null
    ? "未设到期"
    : days === 0
      ? "今天到期"
      : days < 0
        ? `已过期 ${-days} 天`
        : `${days} 天后到期`;
}
export function money(n?: number, currency = "CNY") {
  if (n === undefined) return "—";
  if (n === 0) return "免费";
  try {
    return new Intl.NumberFormat("zh-CN", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(n);
  } catch {
    return `${currency} ${n.toFixed(2)}`;
  }
}
export function cycle(v: string) {
  const names: Record<string, string> = {
    monthly: "月付",
    quarterly: "季付",
    semiannual: "半年付",
    yearly: "年付",
    biennial: "两年付",
    triennial: "三年付",
    once: "一次性",
  };
  const months = /^(\d+)m$/.exec(v)?.[1];
  return names[v] || (months ? `${months} 个月付` : v || "—");
}
