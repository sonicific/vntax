import type { ResolvedPolicy } from '../policies';
import { roundVnd } from './format';
import type { ProgressiveBandResult } from './types';

export function calcProgressiveBands(
  taxableBase: number,
  policy: ResolvedPolicy,
  multiplier = 1
): ProgressiveBandResult[] {
  let prev = 0;
  const safeX = Math.max(0, taxableBase);
  return policy.bands.map((band, i) => {
    const hi = Number.isFinite(band.limit) ? band.limit * multiplier : Infinity;
    const portion = Math.max(0, Math.min(safeX, hi) - prev);
    const out: ProgressiveBandResult = {
      index: i + 1,
      lo: prev,
      hi,
      rate: band.rate,
      portion,
      tax: portion * band.rate,
    };
    prev = hi;
    return out;
  });
}

/**
 * Làm tròn từng bậc thuế và phân bổ chênh lệch làm tròn về bậc cao nhất có phát sinh
 * để tổng tiền thuế các bậc luôn khớp tuyệt đối với tổng thuế hiển thị.
 */
export function settleBands(bands: ProgressiveBandResult[]): ProgressiveBandResult[] {
  const out = bands.map((b) => ({ ...b, tax: roundVnd(b.tax) }));
  const exactTotal = roundVnd(bands.reduce((sum, b) => sum + b.tax, 0));
  const assignedTotal = out.reduce((sum, b) => sum + b.tax, 0);
  let diff = exactTotal - assignedTotal;
  if (diff !== 0) {
    for (let i = out.length - 1; i >= 0 && diff !== 0; i--) {
      if (out[i].portion > 0) {
        out[i].tax += diff;
        diff = 0;
      }
    }
  }
  return out;
}
