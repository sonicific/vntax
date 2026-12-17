import type { PolicyYear, RegionIndex } from '../policies';
import { isValidMoney } from './format';
import { DEFAULT_INSURANCE_RATES } from './insurance';
import { calcSalary } from './salary';
import type { SalaryInput, SalaryResult } from './types';

export interface BulkPayrollRowResult {
  id: string;
  department: string;
  deps: number;
  input: SalaryInput;
  result: SalaryResult;
  warnings: string[];
}

export interface DepartmentSummary {
  department: string;
  headcount: number;
  totalGross: number;
  totalEmpIns: number;
  totalTax: number;
  totalNet: number;
  totalEmployerCost: number;
}

export interface BulkPayrollOutput {
  ok: boolean;
  errorMessage?: string;
  rows: BulkPayrollRowResult[];
  departments: DepartmentSummary[];
  totals: {
    headcount: number;
    gross: number;
    empIns: number;
    tax: number;
    net: number;
    employerCost: number;
    warningCount: number;
    belowMinWageCount: number;
  };
}

export const BULK_SAMPLE_CSV = `Mã,Gross,NPT,Căn cứ BH,Thưởng,PC thường xuyên,Phòng ban
NV001,30000000,0,30000000,0,0,Kỹ thuật
NV002,48000000,1,45000000,5000000,3000000,Kỹ thuật
NV003,22000000,0,,2000000,2000000,Kinh doanh
NV004,35000000,2,35000000,8000000,0,Kinh doanh
NV005,16000000,0,,0,1500000,Vận hành`;

export function runBulkPayroll(
  rawText: string,
  year: PolicyYear,
  month: number,
  region: RegionIndex
): BulkPayrollOutput {
  const trimmed = rawText.trim();
  const emptyTotals = {
    headcount: 0,
    gross: 0,
    empIns: 0,
    tax: 0,
    net: 0,
    employerCost: 0,
    warningCount: 0,
    belowMinWageCount: 0,
  };

  if (!trimmed || rawText.length > 200_000) {
    return {
      ok: false,
      errorMessage: 'Nhập 1–500 dòng dữ liệu hợp lệ (tối đa 200 KB).',
      rows: [],
      departments: [],
      totals: emptyTotals,
    };
  }

  const lines = trimmed.split(/\r?\n/).filter((line) => line.trim() !== '');
  if (lines.length > 501) {
    return {
      ok: false,
      errorMessage: 'Tối đa 500 nhân sự mỗi lô tính.',
      rows: [],
      departments: [],
      totals: emptyTotals,
    };
  }

  const firstDelim = lines[0].includes('\t') ? '\t' : ',';
  const firstCell = lines[0].split(firstDelim)[0].trim().toLowerCase();
  const hasHeader =
    lines.length > 1 &&
    /^(mã|ma|id|name|tên|ten|nhân viên|nhan vien|employee|stt)$/.test(firstCell);
  const dataLines = hasHeader ? lines.slice(1) : lines;

  if (!dataLines.length) {
    return {
      ok: false,
      errorMessage: 'Không có dòng dữ liệu sau dòng tiêu đề.',
      rows: [],
      departments: [],
      totals: emptyTotals,
    };
  }

  const seen = new Set<string>();
  const rows: BulkPayrollRowResult[] = [];
  const errors: number[] = [];

  dataLines.forEach((line, idx) => {
    const delim = line.includes('\t') ? '\t' : ',';
    const parts = line.split(delim).map((p) => p.trim());
    const [id, g, dep, customBase = '', bonus = '0', regAllow = '0', deptRaw = 'Chung'] = parts;

    const isDigits = (v: string) => /^\d+$/.test(v) && isValidMoney(v);
    const isOptionalDigits = (v: string) => v === '' || isDigits(v);

    if (
      parts.length < 3 ||
      parts.length > 7 ||
      !id ||
      id.length > 100 ||
      seen.has(id) ||
      !isDigits(g) ||
      !isDigits(dep) ||
      Number(dep) > 100 ||
      !isOptionalDigits(customBase) ||
      !isOptionalDigits(bonus) ||
      !isOptionalDigits(regAllow) ||
      Number(g) + Number(bonus || 0) + Number(regAllow || 0) > 1e13
    ) {
      errors.push(idx + 1 + (hasHeader ? 1 : 0));
      return;
    }

    seen.add(id);
    const grossNum = Number(g);
    const bonusNum = Number(bonus || 0);
    const regAllowNum = Number(regAllow || 0);
    const baseNum = customBase ? Number(customBase) : 0;
    const dept = (deptRaw || 'Chung').slice(0, 60);

    const salaryInput: SalaryInput = {
      ...DEFAULT_INSURANCE_RATES,
      mode: 'gross',
      amount: grossNum,
      year,
      month,
      regime: 'long',
      region,
      deps: Number(dep),
      bonus: bonusNum,
      allow: 0,
      regAllow: regAllowNum,
      mealAllowance: 0,
      exempt: 0,
      benefit: 0,
      housing: 0,
      benefitExtra: 0,
      pension: 0,
      professional: 0,
      voluntary: 0,
      charity: 0,
      deduct: 0,
      unionfee: 0,
      othercut: 0,
      self: true,
      commit: false,
      request10: false,
      baseMode: customBase ? 'custom' : 'salary',
      base: baseNum,
      si: true,
      hi: true,
      ui: true,
      union: true,
      acc: true,
      customRef: 0,
      customMin: 0,
    };

    const result = calcSalary(salaryInput, grossNum);
    const rowWarnings: string[] = [];
    if (result.insurance.base < result.insurance.minWage) {
      rowWarnings.push('Căn cứ BH dưới LTTV');
    }
    if (result.insurance.base > result.insurance.ref * 20) {
      rowWarnings.push('Vượt trần BHXH/BHYT');
    }
    if (result.insurance.base > result.insurance.minWage * 20) {
      rowWarnings.push('Vượt trần BHTN');
    }
    if (result.net < 0) {
      rowWarnings.push('Net âm');
    }

    rows.push({
      id,
      department: dept,
      deps: Number(dep),
      input: salaryInput,
      result,
      warnings: rowWarnings,
    });
  });

  if (errors.length > 0) {
    return {
      ok: false,
      errorMessage: `Dữ liệu lỗi ở dòng ${errors.slice(0, 20).join(', ')}${errors.length > 20 ? '…' : ''} (mã trùng, sai số hoặc quá 7 cột).`,
      rows: [],
      departments: [],
      totals: emptyTotals,
    };
  }

  const deptMap = new Map<string, DepartmentSummary>();
  let gross = 0;
  let empIns = 0;
  let tax = 0;
  let net = 0;
  let employerCost = 0;
  let warningCount = 0;
  let belowMinWageCount = 0;

  rows.forEach((row) => {
    gross += row.result.gross;
    empIns += row.result.insurance.empTotal;
    tax += row.result.tax;
    net += row.result.net;
    employerCost += row.result.cost;
    warningCount += row.warnings.length;
    if (row.result.insurance.base < row.result.insurance.minWage) belowMinWageCount++;

    const existing = deptMap.get(row.department) ?? {
      department: row.department,
      headcount: 0,
      totalGross: 0,
      totalEmpIns: 0,
      totalTax: 0,
      totalNet: 0,
      totalEmployerCost: 0,
    };
    existing.headcount += 1;
    existing.totalGross += row.result.gross;
    existing.totalEmpIns += row.result.insurance.empTotal;
    existing.totalTax += row.result.tax;
    existing.totalNet += row.result.net;
    existing.totalEmployerCost += row.result.cost;
    deptMap.set(row.department, existing);
  });

  return {
    ok: true,
    rows,
    departments: [...deptMap.values()],
    totals: {
      headcount: rows.length,
      gross,
      empIns,
      tax,
      net,
      employerCost,
      warningCount,
      belowMinWageCount,
    },
  };
}
