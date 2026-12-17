import { DEFAULT_INSURANCE_RATES } from '../engine/insurance';
import { getDefaultPolicyPeriod } from '../policies';
import type { AnnualConfig, AnnualMonthRow, PayslipMetadata, SalaryInput } from '../engine/types';

const DEFAULT_PERIOD = getDefaultPolicyPeriod();
const nextPayMonth = DEFAULT_PERIOD.month === 12 ? 1 : DEFAULT_PERIOD.month + 1;
const nextPayYear = DEFAULT_PERIOD.month === 12 ? DEFAULT_PERIOD.year + 1 : DEFAULT_PERIOD.year;

export const DEFAULT_SALARY_INPUT: SalaryInput = {
  ...DEFAULT_INSURANCE_RATES,
  mode: 'gross',
  amount: 30_000_000,
  year: DEFAULT_PERIOD.year,
  month: DEFAULT_PERIOD.month,
  regime: 'long',
  region: 0,
  deps: 0,
  bonus: 0,
  allow: 0,
  regAllow: 0,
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
  baseMode: 'salary',
  base: 15_000_000,
  si: true,
  hi: true,
  ui: true,
  union: true,
  acc: true,
  customRacc: false,
  customRef: 0,
  customMin: 0,
};

export const DEFAULT_ANNUAL_CONFIG: AnnualConfig = {
  ayear: DEFAULT_PERIOD.year,
  aself: 12,
  adeps: 0,
  aother: 0,
  amed: 0,
  aedu: 0,
  acredit: 0,
  apaid: 0,
  delegated: false,
};

export function createEmptyAnnualRows(): AnnualMonthRow[] {
  return Array.from({ length: 12 }, () => [0, 0, 0, 0]);
}

export const DEFAULT_PAYSLIP_META: PayslipMetadata = {
  companyName: 'Công ty TNHH Công nghệ Minh Việt',
  companyTaxId: '0109876543',
  companyAddress: 'Tầng 12, Tòa nhà VietTower, Quận Cầu Giấy, Hà Nội',
  employeeName: 'Nguyễn Minh Quân',
  employeeCode: `NV-${DEFAULT_PERIOD.year}-018`,
  department: 'Kỹ thuật phần mềm',
  position: 'Kỹ sư Phần mềm Cấp cao',
  bankAccount: 'Vietcombank · **** 4821',
  payPeriod: `Tháng ${String(DEFAULT_PERIOD.month).padStart(2, '0')}/${DEFAULT_PERIOD.year}`,
  payDate: `05/${String(nextPayMonth).padStart(2, '0')}/${nextPayYear}`,
  note: 'Phiếu lương bảo mật. Mọi thắc mắc về ngày công hoặc khấu trừ vui lòng liên hệ Bộ phận Nhân sự trong vòng 05 ngày làm việc.',
};
