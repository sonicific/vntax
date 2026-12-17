export const MAX_MONEY = 1e13;

export function clamp(x: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, x));
}

export function roundVnd(n: number): number {
  return Math.round(n || 0);
}

export function fmtNumber(n: number): string {
  return Math.round(n || 0).toLocaleString('vi-VN');
}

export function fmtMoney(n: number): string {
  return `${fmtNumber(n)} ₫`;
}

export function fmtPercent(n: number, digits = 1): string {
  return `${n.toLocaleString('vi-VN', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })}%`;
}

export function isValidMoney(v: unknown): boolean {
  if (typeof v === 'number') {
    return Number.isFinite(v) && v >= 0 && Number.isInteger(v) && v <= MAX_MONEY;
  }
  const str = String(v ?? '').trim();
  if (str === '') return true;
  if (!/^(?:\d+|\d{1,3}(?:[., ]\d{3})+)$/.test(str)) return false;
  const num = Number(str.replace(/[.,\s]/g, ''));
  return Number.isFinite(num) && num >= 0 && num <= MAX_MONEY;
}

export function parseMoney(v: unknown): number {
  if (!isValidMoney(v)) return 0;
  if (typeof v === 'number') return v;
  return Number(String(v ?? '').replace(/[.,\s]/g, '')) || 0;
}

export function downloadFile(filename: string, content: string, mimeType: string): void {
  const url = URL.createObjectURL(new Blob([content], { type: mimeType }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportCsv(filename: string, rows: Array<Array<string | number>>): void {
  const escapeCell = (v: string | number) => {
    let s = String(v ?? '');
    if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s)) {
      s = `'${s}`;
    }
    return `"${s.replace(/"/g, '""')}"`;
  };
  const body = `\ufeff${rows.map((r) => r.map(escapeCell).join(',')).join('\r\n')}`;
  downloadFile(filename, body, 'text/csv;charset=utf-8');
}
