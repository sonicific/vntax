import React, { useMemo, useState } from 'react';
import {
  calcOtherIncome,
  fmtMoney,
  HOUSEHOLD_SECTOR_RATES,
  type BusinessHouseholdSector,
  type OtherIncomeCategory,
} from '../../engine';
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
  const [category, setCategory] = useState<OtherIncomeCategory>('freelancer');
  const [period, setPeriod] = useState<'new' | 'old'>('new');
  const [value, setValue] = useState<number>(100_000_000);
  const [cost, setCost] = useState<number>(60_000_000);
  const [exempt, setExempt] = useState<boolean>(false);
  const [freelancerHasCommit, setFreelancerHasCommit] = useState<boolean>(false);
  const [freelancerRequest10, setFreelancerRequest10] = useState<boolean>(false);
  const [householdSector, setHouseholdSector] = useState<BusinessHouseholdSector>('service');
  const [foreignTaxPaid, setForeignTaxPaid] = useState<number>(12_000_000);
  const [vietnamTaxEstimate, setVietnamTaxEstimate] = useState<number>(18_000_000);

  const result = useMemo(
    () =>
      calcOtherIncome({
        category,
        period,
        value,
        cost,
        exempt,
        freelancerHasCommit,
        freelancerRequest10,
        householdSector,
        foreignTaxPaid,
        vietnamTaxEstimate,
      }),
    [
      category,
      period,
      value,
      cost,
      exempt,
      freelancerHasCommit,
      freelancerRequest10,
      householdSector,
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
          Thuế thu nhập ngoài tiền lương
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Bộ máy tính độc lập cho Freelancer, Cho thuê nhà, Hộ kinh doanh, Chứng khoán, Bất động sản, Chuyển nhượng vốn và Thu nhập nước ngoài.
        </p>
      </div>

      {/* Category Switcher */}
      <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#131c26]">
        {CATEGORY_GROUPS.map((group) => (
          <div key={group.title} className="flex flex-wrap items-center gap-2">
            <span className="w-40 shrink-0 text-xs font-semibold text-slate-500 dark:text-slate-400">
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
                    else if (item.id === 'rental' || item.id === 'household') setValue(240_000_000);
                    else if (item.id === 'property') setValue(2_500_000_000);
                    else setValue(100_000_000);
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

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Thời điểm áp dụng chính sách
            </label>
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value === 'old' ? 'old' : 'new')}
              className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm font-medium dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="new">Từ 01/07/2026 (Chính sách mới)</option>
              <option value="old">2025 – 30/06/2026 (Kỳ cũ)</option>
            </select>
          </div>

          <MoneyInput label={valueLabel} value={value} onChange={setValue} />

          {category === 'gain' && (
            <MoneyInput label="Giá vốn & chi phí chuyển nhượng hợp lệ" value={cost} onChange={setCost} />
          )}

          {category === 'household' && (
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Nhóm ngành nghề (Phụ lục I TT 40/2021)
              </label>
              <select
                value={householdSector}
                onChange={(e) => setHouseholdSector(e.target.value as BusinessHouseholdSector)}
                className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm font-medium dark:border-slate-700 dark:bg-slate-900"
              >
                {(Object.keys(HOUSEHOLD_SECTOR_RATES) as BusinessHouseholdSector[]).map((k) => {
                  const s = HOUSEHOLD_SECTOR_RATES[k];
                  return (
                    <option key={k} value={k}>
                      {s.label} ({(s.vat * 100).toLocaleString('vi-VN')}% GTGT + {(s.pit * 100).toLocaleString('vi-VN')}% TNCN)
                    </option>
                  );
                })}
              </select>
            </div>
          )}

          {category === 'freelancer' && (
            <div className="space-y-2 pt-1">
              <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={freelancerHasCommit}
                  onChange={(e) => setFreelancerHasCommit(e.target.checked)}
                  className="h-4 w-4 rounded accent-teal-700"
                />
                <span>Có bản cam kết mẫu 08/CK-TNCN hợp lệ (tạm không khấu trừ 10%)</span>
              </label>
              {period === 'new' && (
                <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={freelancerRequest10}
                    disabled={freelancerHasCommit}
                    onChange={(e) => setFreelancerRequest10(e.target.checked)}
                    className="h-4 w-4 rounded accent-teal-700"
                  />
                  <span>Yêu cầu khấu trừ 10% dù dưới ngưỡng 5 triệu/lần (từ 07/2026)</span>
                </label>
              )}
            </div>
          )}

          {category === 'foreignIncome' && (
            <div className="space-y-3">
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

          <label className="flex items-center gap-2 pt-1 text-xs text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={exempt}
              onChange={(e) => setExempt(e.target.checked)}
              className="h-4 w-4 rounded accent-teal-700"
            />
            <span>Xác nhận giao dịch thuộc diện miễn thuế toàn bộ theo luật</span>
          </label>
        </section>

        {/* Results */}
        <div className="space-y-5 xl:col-span-7">
          <section className="rounded-xl bg-gradient-to-br from-[#0d4d43] via-[#13695a] to-[#197c69] p-6 text-white">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-teal-100">Tổng thuế ước tính phải nộp</p>
                <div className="font-mono-num mt-1.5 text-3xl font-extrabold">
                  {result.unsupported ? 'Không hỗ trợ kỳ cũ' : fmtMoney(result.totalTax ?? 0)}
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
                  <div key={row.label} className="flex items-center justify-between py-2.5">
                    <dt className={row.highlight ? 'font-bold text-slate-900 dark:text-slate-100' : 'text-slate-600 dark:text-slate-400'}>
                      {row.label}
                    </dt>
                    <dd
                      className={`font-mono-num ${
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

          <section className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-300">
            <span className="font-bold text-slate-900 dark:text-slate-100">Ghi chú áp dụng: </span>
            {result.note}
          </section>
        </div>
      </div>
    </div>
  );
};
