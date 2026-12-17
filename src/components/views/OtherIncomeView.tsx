import React, { useMemo, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import {
  calcOtherIncome,
  fmtMoney,
  HOUSEHOLD_SECTOR_RATES,
  type BusinessHouseholdSector,
  type HouseholdTaxMethod,
  type OtherIncomeCategory,
} from '../../engine';
import { getDefaultPolicyPeriod, getPolicy, type PolicyYear } from '../../policies';
import { CheckboxField, SelectField } from '../common/FormControls';
import { MoneyInput } from '../common/MoneyInput';

const CATEGORY_GROUPS: Array<{
  title: string;
  items: Array<{ id: OtherIncomeCategory; label: string }>;
}> = [
  {
    title: 'Kinh doanh & Tự do',
    items: [
      { id: 'freelancer', label: 'Freelancer / Dịch vụ độc lập' },
      { id: 'rental', label: 'Cho thuê nhà / Tài sản' },
      { id: 'household', label: 'Hộ kinh doanh cá thể' },
      { id: 'foreignIncome', label: 'Thu nhập từ nước ngoài' },
    ],
  },
  {
    title: 'Đầu tư & Chuyển nhượng',
    items: [
      { id: 'stock', label: 'Chuyển nhượng chứng khoán' },
      { id: 'property', label: 'Chuyển nhượng bất động sản' },
      { id: 'gain', label: 'Chuyển nhượng vốn (biết giá vốn)' },
      { id: 'gainUnknown', label: 'Chuyển nhượng vốn (không rõ giá vốn)' },
      { id: 'capital', label: 'Đầu tư vốn / Cổ tức' },
      { id: 'fund', label: 'Lợi tức quỹ đầu tư CK / BĐS' },
    ],
  },
  {
    title: 'Tài sản số & Tài sản mới',
    items: [
      { id: 'digitalAsset', label: 'Tài sản số (từ 07/2026)' },
      { id: 'domainVn', label: 'Tên miền ".vn" (từ 07/2026)' },
      { id: 'carbonCredit', label: 'Tín chỉ carbon (từ 07/2026)' },
      { id: 'licensePlate', label: 'Biển số trúng đấu giá (từ 07/2026)' },
    ],
  },
  {
    title: 'Khác (theo từng lần / hợp đồng)',
    items: [
      { id: 'prize', label: 'Trúng thưởng' },
      { id: 'gift', label: 'Thừa kế / Quà tặng' },
      { id: 'royalty', label: 'Bản quyền' },
      { id: 'franchise', label: 'Nhượng quyền thương mại' },
    ],
  },
];

export const OtherIncomeView: React.FC = () => {
  const defaultPeriod = useMemo(() => getDefaultPolicyPeriod(), []);

  const [category, setCategory] = useState<OtherIncomeCategory>('rental');
  const [year, setYear] = useState<PolicyYear>(defaultPeriod.year);
  const [month, setMonth] = useState<number>(defaultPeriod.month);
  const [value, setValue] = useState<number>(1_200_000_000);
  const [cost, setCost] = useState<number>(60_000_000);
  const [exempt, setExempt] = useState<boolean>(false);
  const [freelancerHasCommit, setFreelancerHasCommit] = useState<boolean>(false);
  const [freelancerRequest10, setFreelancerRequest10] = useState<boolean>(false);
  const [householdSector, setHouseholdSector] = useState<BusinessHouseholdSector>('service');
  const [householdMethod, setHouseholdMethod] = useState<HouseholdTaxMethod>('revenue');
  const [householdExpense, setHouseholdExpense] = useState<number>(700_000_000);
  const [applyPitReduction30, setApplyPitReduction30] = useState<boolean>(true);
  const [foreignTaxPaid, setForeignTaxPaid] = useState<number>(12_000_000);
  const [vietnamTaxEstimate, setVietnamTaxEstimate] = useState<number>(18_000_000);

  const policy = useMemo(() => getPolicy(year, month, 0), [year, month]);

  const result = useMemo(
    () =>
      calcOtherIncome({
        category,
        year,
        month,
        value,
        cost: category === 'household' ? householdExpense : cost,
        exempt,
        freelancerHasCommit,
        freelancerRequest10,
        householdSector,
        householdMethod,
        applyPitReduction30,
        foreignTaxPaid,
        vietnamTaxEstimate,
      }),
    [
      category,
      year,
      month,
      value,
      cost,
      exempt,
      freelancerHasCommit,
      freelancerRequest10,
      householdSector,
      householdMethod,
      householdExpense,
      applyPitReduction30,
      foreignTaxPaid,
      vietnamTaxEstimate,
    ]
  );

  const valueLabel =
    category === 'freelancer'
      ? 'Thu nhập mỗi lần chi trả'
      : category === 'rental' || category === 'household'
        ? 'Tổng doanh thu cả năm dương lịch'
        : category === 'foreignIncome'
          ? 'Thu nhập phát sinh ở nước ngoài (quy đổi VNĐ)'
          : 'Giá chuyển nhượng / giá trị giao dịch';

  const mustUseProfitMethod =
    category === 'household' && year >= 2026 && value > policy.householdRevenueMethodCap;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
          Thuế thu nhập ngoài tiền lương
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Cập nhật ngưỡng miễn thuế 1 tỷ/năm (NĐ 141/2026), giảm 30% thuế TNCN kinh doanh 2026–2027 (NQ 43/2026 &amp; NĐ 398/2026), phương pháp lợi nhuận hộ kinh doanh và 4 nhóm tài sản mới từ 01/07/2026.
        </p>
      </div>

      {/* Category Switcher */}
      <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#131c26]">
        {CATEGORY_GROUPS.map((group) => (
          <div key={group.title} className="flex flex-wrap items-center gap-2">
            <span className="w-44 shrink-0 text-xs font-semibold text-slate-500 dark:text-slate-400">
              {group.title}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {group.items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setCategory(item.id);
                    setExempt(false);
                    if (item.id === 'freelancer') setValue(15_000_000);
                    else if (item.id === 'rental' || item.id === 'household') {
                      setValue(1_200_000_000);
                      setHouseholdExpense(700_000_000);
                    } else if (item.id === 'property') setValue(2_500_000_000);
                    else if (item.id === 'digitalAsset') setValue(500_000_000);
                    else if (
                      item.id === 'domainVn' ||
                      item.id === 'carbonCredit' ||
                      item.id === 'licensePlate'
                    ) {
                      setValue(80_000_000);
                    } else setValue(100_000_000);
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    category === item.id
                      ? 'bg-teal-700 text-white dark:bg-teal-600'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Input Form */}
        <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 xl:col-span-5 dark:border-slate-800 dark:bg-[#131c26]">
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">Thông số giao dịch</h2>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <SelectField<PolicyYear>
              label="Năm tính thuế"
              value={year}
              onChange={setYear}
              options={[
                { value: 2027, label: '2027 (ngưỡng 1 tỷ · giảm 30%)' },
                { value: 2026, label: '2026 (ngưỡng 1 tỷ · giảm 30%)' },
                { value: 2025, label: '2025 (ngưỡng 100 triệu)' },
              ]}
            />
            <SelectField<number>
              label="Tháng phát sinh"
              value={month}
              onChange={setMonth}
              options={Array.from({ length: 12 }, (_, i) => ({
                value: i + 1,
                label: `Tháng ${i + 1}${year === 2026 && i + 1 === 7 ? ' (mốc mới H2)' : ''}`,
              }))}
            />
          </div>

          <MoneyInput label={valueLabel} value={value} onChange={setValue} />

          {category === 'gain' && (
            <MoneyInput label="Giá vốn & chi phí chuyển nhượng hợp lệ" value={cost} onChange={setCost} />
          )}

          {category === 'household' && (
            <>
              <SelectField<BusinessHouseholdSector>
                label="Nhóm ngành nghề (Phụ lục I TT 40/2021)"
                value={householdSector}
                onChange={setHouseholdSector}
                options={(Object.keys(HOUSEHOLD_SECTOR_RATES) as BusinessHouseholdSector[]).map((k) => {
                  const s = HOUSEHOLD_SECTOR_RATES[k];
                  return {
                    value: k,
                    label: `${s.label} (${(s.vat * 100).toLocaleString('vi-VN')}% GTGT + ${(s.pit * 100).toLocaleString('vi-VN')}% TNCN)`,
                  };
                })}
              />

              {year >= 2026 && (
                <SelectField<HouseholdTaxMethod>
                  label="Phương pháp tính thuế TNCN (từ 01/01/2026)"
                  value={mustUseProfitMethod ? 'profit' : householdMethod}
                  disabled={mustUseProfitMethod}
                  onChange={setHouseholdMethod}
                  options={[
                    { value: 'revenue', label: 'Theo tỷ lệ % doanh thu vượt 1 tỷ (DT ≤ 3 tỷ)' },
                    { value: 'profit', label: 'Theo lợi nhuận (Doanh thu − Chi phí): 15% / 17% / 20%' },
                  ]}
                />
              )}

              {year >= 2026 && (householdMethod === 'profit' || mustUseProfitMethod) && (
                <MoneyInput
                  label="Chi phí sản xuất kinh doanh hợp lệ cả năm"
                  value={householdExpense}
                  onChange={setHouseholdExpense}
                  hint="Thu nhập tính thuế = Doanh thu − Chi phí hợp lệ có hóa đơn, chứng từ."
                />
              )}
            </>
          )}

          {(category === 'household' || category === 'rental') && year >= 2026 && (
            <div className="pt-1">
              <CheckboxField
                checked={applyPitReduction30}
                onChange={setApplyPitReduction30}
                label="Áp dụng giảm 30% thuế TNCN kinh doanh (NQ 43/2026 & NĐ 398/2026)"
                description="Áp dụng năm 2026–2027 khi tổng doanh thu năm ≤ 10 tỷ đồng (chỉ giảm phần TNCN, không giảm GTGT)."
              />
            </div>
          )}

          {category === 'freelancer' && (
            <div className="space-y-2.5 pt-1">
              <CheckboxField
                checked={freelancerHasCommit}
                onChange={setFreelancerHasCommit}
                label="Có bản cam kết mẫu 08/CK-TNCN hợp lệ (tạm không khấu trừ 10%)"
              />
              {policy.late && (
                <CheckboxField
                  checked={freelancerRequest10}
                  disabled={freelancerHasCommit}
                  onChange={setFreelancerRequest10}
                  label="Yêu cầu khấu trừ 10% dù dưới ngưỡng 5 triệu/lần (từ 07/2026)"
                />
              )}
            </div>
          )}

          {category === 'foreignIncome' && (
            <div className="space-y-3.5">
              <MoneyInput
                label="Số thuế đã nộp tại nước ngoài (có chứng từ)"
                value={foreignTaxPaid}
                onChange={setForeignTaxPaid}
              />
              <MoneyInput
                label="Số thuế tính theo quy định Việt Nam phân bổ"
                value={vietnamTaxEstimate}
                onChange={setVietnamTaxEstimate}
              />
            </div>
          )}

          <div className="pt-1">
            <CheckboxField
              checked={exempt}
              onChange={setExempt}
              label="Xác nhận giao dịch thuộc diện miễn thuế toàn bộ theo luật"
            />
          </div>
        </section>

        {/* Results */}
        <div className="space-y-5 xl:col-span-7">
          <section className="rounded-xl bg-gradient-to-br from-[#0d4d43] via-[#13695a] to-[#197c69] p-6 text-white">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-teal-100">Tổng thuế ước tính phải nộp</p>
                <div className="font-mono-num mt-1.5 text-3xl font-extrabold">
                  {result.unsupported ? 'Chưa áp dụng ở kỳ này' : fmtMoney(result.totalTax ?? 0)}
                </div>
                <p className="mt-1.5 text-xs text-teal-100/90">{result.formulaLabel}</p>
              </div>
              <div className="text-right text-xs">
                <div className="font-bold text-white">{result.rateLabel}</div>
                <div className="mt-1 text-teal-100">{result.legalRef}</div>
              </div>
            </div>
          </section>

          {result.lines.length > 0 && (
            <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131c26]">
              <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-slate-100">
                Chi tiết tính thuế
              </h3>
              <dl className="divide-y divide-slate-100 text-xs dark:divide-slate-800/80">
                {result.lines.map((row) => (
                  <div key={row.label} className="flex items-center justify-between gap-4 py-2.5">
                    <dt
                      className={
                        row.highlight
                          ? 'font-bold text-slate-900 dark:text-slate-100'
                          : 'text-slate-600 dark:text-slate-400'
                      }
                    >
                      {row.label}
                    </dt>
                    <dd
                      className={`font-mono-num shrink-0 ${
                        row.highlight ? 'font-bold text-teal-700 dark:text-teal-400' : 'font-medium'
                      }`}
                    >
                      {typeof row.value === 'number' ? fmtMoney(row.value) : row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {result.warnings && result.warnings.length > 0 && (
            <section className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs leading-relaxed text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
              <div className="mb-1 flex items-center gap-1.5 font-bold">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                <span>Lưu ý nghiệp vụ</span>
              </div>
              <ul className="list-disc space-y-1 pl-4">
                {result.warnings.map((w, idx) => (
                  <li key={idx}>{w}</li>
                ))}
              </ul>
            </section>
          )}

          <section className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-300">
            <p>
              <span className="font-bold text-slate-900 dark:text-slate-100">Ghi chú áp dụng: </span>
              {result.note}
            </p>
            <p className="mt-2 border-t border-slate-200 pt-2 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
              Lưu ý về chuyển nhượng vàng miếng: Luật 109/2025/QH15 có quy định nguyên tắc, tuy nhiên NĐ 253/2026/NĐ-CP chưa quy định thu thuế vàng miếng (chờ Nghị định hướng dẫn riêng của Chính phủ) nên công cụ không tự đặt thuế suất.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};
