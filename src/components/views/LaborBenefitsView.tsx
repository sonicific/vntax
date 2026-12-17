import React, { useMemo, useState } from 'react';
import { AlertTriangle, ArrowRightLeft } from 'lucide-react';
import { useTaxLab } from '../../context/TaxLabContext';
import {
  calcLeaveSalary,
  calcMaternityBenefit,
  calcOvertime,
  calcPensionEstimate,
  calcSeverance,
  calcUnemploymentBenefit,
  fmtMoney,
  type MaternityInput,
  type OvertimeInput,
  type PensionInput,
  type SeveranceInput,
  type UnemploymentInput,
} from '../../engine';
import type { PolicyYear, RegionIndex } from '../../policies';
import { CheckboxField, NumberField, SelectField } from '../common/FormControls';
import { MoneyInput } from '../common/MoneyInput';

type BenefitTab = 'overtime' | 'unemployment' | 'maternity' | 'severance' | 'leave' | 'pension';

const TABS: Array<{ id: BenefitTab; label: string }> = [
  { id: 'overtime', label: 'Ngày công & Tăng ca (OT)' },
  { id: 'unemployment', label: 'Trợ cấp thất nghiệp' },
  { id: 'maternity', label: 'Chế độ Thai sản' },
  { id: 'severance', label: 'Trợ cấp thôi việc' },
  { id: 'leave', label: 'Lương nghỉ phép' },
  { id: 'pension', label: 'Mô phỏng Lương hưu' },
];

export const LaborBenefitsView: React.FC = () => {
  const { salaryInput, salaryResult, setSalaryInput, setActiveView, showToast } = useTaxLab();
  const [tab, setTab] = useState<BenefitTab>('overtime');

  // 1. Overtime state
  const [ot, setOt] = useState<OvertimeInput>({
    salary: salaryResult.gross || 30_000_000,
    days: 26,
    paidDays: 26,
    hoursPerDay: 8,
    hourlyOverride: 0,
    year: salaryInput.year,
    nightHours: 0,
    weekOt: 8,
    restOt: 4,
    holidayOt: 0,
    nightWeekOt: 0,
    nightWeekAfterDayOt: 0,
    nightRestOt: 0,
    nightHolidayOt: 0,
    eligibleExempt: true,
    useSpecialOtCap: false,
  });
  const otRes = useMemo(() => calcOvertime(ot), [ot]);

  // 2. Unemployment state
  const [unemp, setUnemp] = useState<UnemploymentInput>({
    avgSalary6m: 15_000_000,
    monthsPaid: 36,
    region: salaryInput.region,
    year: salaryInput.year,
    eligible: true,
  });
  const unempRes = useMemo(() => calcUnemploymentBenefit(unemp), [unemp]);

  // 3. Maternity state
  const [mat, setMat] = useState<MaternityInput>({
    avgSalary6m: 18_000_000,
    monthsPaidLast12m: 12,
    babiesCount: 1,
    year: salaryInput.year,
    month: salaryInput.month,
    birthType: 'normal',
    parentRole: 'mother',
    isSecondChild: false,
    motherNotEligible: false,
  });
  const matRes = useMemo(() => calcMaternityBenefit(mat), [mat]);

  // 4. Severance state
  const [sev, setSev] = useState<SeveranceInput>({
    avgSalary6m: 25_000_000,
    totalYearsWorked: 5,
    yearsWithUi: 3,
    reason: 'resignation_or_expiry',
  });
  const sevRes = useMemo(() => calcSeverance(sev), [sev]);

  // 5. Leave salary state
  const [leaveSalary, setLeaveSalary] = useState({
    monthlySalary: salaryResult.gross || 30_000_000,
    standardDays: 26,
    unusedLeaveDays: 6,
  });
  const leaveRes = useMemo(() => calcLeaveSalary(leaveSalary), [leaveSalary]);

  // 6. Pension state
  const [pension, setPension] = useState<PensionInput>({
    avgAdjustedSalary: 16_000_000,
    yearsPaid: 25,
    gender: 'male',
    earlyRetireYears: 0,
  });
  const pensionRes = useMemo(() => calcPensionEstimate(pension), [pension]);

  const transferOtToSalary = () => {
    if (!otRes.valid) return;
    setSalaryInput((prev) => ({
      ...prev,
      mode: 'gross',
      year: ot.year,
      amount: otRes.baseSalary,
      bonus: otRes.taxablePart,
      exempt: otRes.exemptPart,
      baseMode: prev.baseMode === 'salary' ? 'custom' : prev.baseMode,
      base: prev.baseMode === 'salary' ? salaryResult.insurance.base : prev.base,
    }));
    setActiveView('salary');
    showToast('Đã chuyển lương theo ngày công và tiền OT sang bảng lương.');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
          Bảo hiểm &amp; Quyền lợi người lao động
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Tính tiền làm thêm giờ (OT), trợ cấp thất nghiệp, chế độ thai sản, trợ cấp thôi việc, lương nghỉ phép và mô phỏng lương hưu theo Luật BHXH 41/2024 &amp; Luật Việc làm 2025.
        </p>
      </div>

      {/* Segmented Navigation Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-[#131c26]">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              tab === t.id
                ? 'bg-teal-700 text-white dark:bg-teal-600'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: Overtime & Working Days */}
      {tab === 'overtime' && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 xl:col-span-6 dark:border-slate-800 dark:bg-[#131c26]">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Ngày công &amp; Giờ làm thêm (Điều 98 BLLĐ, NĐ 145/2020)
            </h2>
            <div className="grid grid-cols-1 gap-x-3.5 gap-y-4 sm:grid-cols-2">
              <MoneyInput
                className="sm:col-span-2"
                label="Lương tháng theo hợp đồng"
                value={ot.salary}
                onChange={(v) => setOt((p) => ({ ...p, salary: v }))}
              />
              {(
                [
                  ['days', 'Ngày công chuẩn', 1, 31, 1, 'ngày'],
                  ['paidDays', 'Ngày công hưởng lương', 0, 31, 0.5, 'ngày'],
                  ['hoursPerDay', 'Giờ làm chuẩn / ngày', 1, 12, 0.5, 'giờ'],
                ] as const
              ).map(([k, label, min, max, step, suffix]) => (
                <NumberField
                  key={k}
                  label={label}
                  min={min}
                  max={max}
                  step={step}
                  suffix={suffix}
                  value={ot[k]}
                  onChange={(v) => setOt((p) => ({ ...p, [k]: v }))}
                />
              ))}
              <MoneyInput
                label="Lương giờ thực trả (0 = tự tính)"
                value={ot.hourlyOverride}
                onChange={(v) => setOt((p) => ({ ...p, hourlyOverride: v }))}
              />

              <SelectField<PolicyYear>
                className="sm:col-span-2"
                label="Năm tính miễn thuế OT"
                value={ot.year}
                onChange={(v) => setOt((p) => ({ ...p, year: v }))}
                options={[
                  { value: 2027, label: '2027 (miễn 100% OT trong trần giờ luật lao động)' },
                  { value: 2026, label: '2026 (miễn 100% OT trong trần giờ luật lao động)' },
                  { value: 2025, label: '2025 (chỉ miễn phần chênh lệch tăng thêm)' },
                ]}
              />

              {(
                [
                  ['nightHours', 'Giờ làm đêm thường (+30%)'],
                  ['weekOt', 'OT ngày thường ban ngày (150%)'],
                  ['restOt', 'OT ngày nghỉ tuần ban ngày (200%)'],
                  ['holidayOt', 'OT ngày lễ, Tết ban ngày (300%)'],
                  ['nightWeekOt', 'OT đêm ngày thường (200%)'],
                  ['nightWeekAfterDayOt', 'OT đêm ngày thường (có OT ngày: 210%)'],
                  ['nightRestOt', 'OT đêm ngày nghỉ tuần (270%)'],
                  ['nightHolidayOt', 'OT đêm ngày lễ, Tết (390%)'],
                ] as const
              ).map(([k, label]) => (
                <NumberField
                  key={k}
                  label={label}
                  min={0}
                  max={744}
                  step={0.5}
                  suffix="giờ"
                  value={ot[k]}
                  onChange={(v) => setOt((p) => ({ ...p, [k]: v }))}
                />
              ))}
            </div>

            <div className="space-y-2.5 pt-1">
              <CheckboxField
                checked={ot.eligibleExempt}
                onChange={(v) => setOt((p) => ({ ...p, eligibleExempt: v }))}
                label="Xác nhận giờ làm thêm & ca đêm có bảng chấm công, trả lương đúng quy định"
              />
              <CheckboxField
                checked={Boolean(ot.useSpecialOtCap)}
                onChange={(v) => setOt((p) => ({ ...p, useSpecialOtCap: v }))}
                label="Ngành nghề đặc thù được phép tăng ca tối đa 60 giờ/tháng (mặc định chuẩn 40 giờ/tháng)"
                description="Phần giờ làm thêm vượt trần Bộ luật Lao động không được miễn thuế TNCN."
              />
            </div>
          </section>

          <div className="space-y-5 xl:col-span-6">
            <section className="rounded-xl bg-gradient-to-br from-[#0d4d43] via-[#13695a] to-[#197c69] p-6 text-white">
              <p className="text-xs font-semibold text-teal-100">Tổng lương ước tính (Công + OT + Ca đêm)</p>
              <div className="font-mono-num mt-1.5 text-3xl font-extrabold">
                {otRes.valid ? fmtMoney(otRes.grossTotal) : 'Dữ liệu vượt giới hạn'}
              </div>
              {otRes.valid && (
                <p className="mt-1.5 text-xs text-teal-100/90">
                  Đơn giá giờ: {fmtMoney(otRes.hourlyRate)} · Tổng giờ OT: {otRes.totalOtHours} giờ (trần luật {otRes.monthlyOtCap} giờ/tháng)
                </p>
              )}
            </section>

            {otRes.valid ? (
              <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131c26]">
                <dl className="divide-y divide-slate-100 text-xs dark:divide-slate-800/80">
                  {[
                    ['Lương theo ngày công thực tế', otRes.baseSalary],
                    ['Tiền làm thêm giờ (OT)', otRes.otPay],
                    ['Phụ trội làm đêm thường (+30%)', otRes.nightPay],
                    ...(otRes.excessOtHours > 0
                      ? [
                          [`Giờ OT trong trần / vượt trần (${otRes.monthlyOtCap}h)`, `${otRes.withinLimitOtHours}h / ${otRes.excessOtHours}h`],
                        ]
                      : []),
                    ['Phần OT / làm đêm chịu thuế TNCN', otRes.taxablePart],
                    ['Phần OT / làm đêm được miễn thuế TNCN', otRes.exemptPart, true],
                    ['Tổng thu nhập Gross tháng', otRes.grossTotal, true],
                  ].map(([label, val, highlight]) => (
                    <div key={String(label)} className="flex items-center justify-between py-2.5">
                      <dt className={highlight ? 'font-bold text-slate-900 dark:text-slate-100' : 'text-slate-600 dark:text-slate-400'}>
                        {String(label)}
                      </dt>
                      <dd className={`font-mono-num ${highlight ? 'font-bold text-teal-700 dark:text-teal-400' : 'font-medium'}`}>
                        {typeof val === 'number' ? fmtMoney(val) : String(val)}
                      </dd>
                    </div>
                  ))}
                </dl>

                {otRes.warnings.length > 0 && (
                  <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
                    {otRes.warnings.join(' ')}
                  </div>
                )}

                <button
                  type="button"
                  onClick={transferOtToSalary}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 dark:bg-teal-600"
                >
                  <ArrowRightLeft className="h-3.5 w-3.5" />
                  <span>Chuyển sang bảng lương Gross → Net</span>
                </button>
              </section>
            ) : (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
                <AlertTriangle className="mr-1.5 inline h-4 w-4" />
                {otRes.errorMessage}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: Unemployment Benefit */}
      {tab === 'unemployment' && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 xl:col-span-5 dark:border-slate-800 dark:bg-[#131c26]">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Thông số Bảo hiểm thất nghiệp (Luật Việc làm 74/2025)
            </h2>
            <MoneyInput
              label="Bình quân lương đóng BHTN 6 tháng gần nhất"
              value={unemp.avgSalary6m}
              onChange={(v) => setUnemp((p) => ({ ...p, avgSalary6m: v }))}
            />
            <div className="grid grid-cols-1 gap-x-3.5 gap-y-4 sm:grid-cols-2">
              <NumberField
                label="Số tháng đóng chưa hưởng"
                min={0}
                max={600}
                step={1}
                suffix="tháng"
                value={unemp.monthsPaid}
                onChange={(v) => setUnemp((p) => ({ ...p, monthsPaid: Math.floor(v) }))}
              />
              <SelectField<PolicyYear>
                label="Năm chính sách"
                value={unemp.year}
                onChange={(v) => setUnemp((p) => ({ ...p, year: v }))}
                options={[
                  { value: 2027, label: '2027 (LTTV mới NĐ 399)' },
                  { value: 2026, label: '2026' },
                  { value: 2025, label: '2025' },
                ]}
              />
              <SelectField<RegionIndex>
                className="sm:col-span-2"
                label="Vùng lương tối thiểu tháng cuối đóng"
                value={unemp.region}
                onChange={(v) => setUnemp((p) => ({ ...p, region: v }))}
                options={[
                  { value: 0, label: 'Vùng I' },
                  { value: 1, label: 'Vùng II' },
                  { value: 2, label: 'Vùng III' },
                  { value: 3, label: 'Vùng IV' },
                ]}
              />
            </div>
            <div className="pt-1">
              <CheckboxField
                checked={unemp.eligible}
                onChange={(v) => setUnemp((p) => ({ ...p, eligible: v }))}
                label="Xác nhận đủ điều kiện Điều 38 Luật Việc làm 2025 (chấm dứt HĐ đúng luật, nộp hồ sơ trong 3 tháng)."
              />
            </div>
          </section>

          <div className="space-y-5 xl:col-span-7">
            <section className="rounded-xl bg-gradient-to-br from-[#0d4d43] via-[#13695a] to-[#197c69] p-6 text-white">
              <p className="text-xs font-semibold text-teal-100">Tổng trợ cấp thất nghiệp dự kiến</p>
              <div className="font-mono-num mt-1.5 text-3xl font-extrabold">{fmtMoney(unempRes.totalBenefit)}</div>
              <p className="mt-1.5 text-xs text-teal-100/90">
                {fmtMoney(unempRes.monthlyBenefit)} / tháng × {unempRes.durationMonths} tháng (miễn thuế TNCN)
              </p>
            </section>
            <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131c26]">
              <dl className="divide-y divide-slate-100 text-xs dark:divide-slate-800/80">
                {[
                  ['Lương tối thiểu vùng áp dụng', fmtMoney(unempRes.minWage)],
                  ['Trần trợ cấp hàng tháng (5× LTTV)', fmtMoney(unempRes.cap)],
                  ['Số tháng đóng BHTN', `${unempRes.paidMonths} tháng`],
                  ['Số tháng được hưởng', `${unempRes.durationMonths} tháng`],
                  ['Mức hưởng hàng tháng (60% BQ, có trần)', fmtMoney(unempRes.monthlyBenefit)],
                  ['Tổng tiền hưởng dự kiến', fmtMoney(unempRes.totalBenefit)],
                ].map(([label, val]) => (
                  <div key={label} className="flex items-center justify-between py-2.5">
                    <dt className="text-slate-600 dark:text-slate-400">{label}</dt>
                    <dd className="font-mono-num font-bold text-slate-900 dark:text-slate-100">{val}</dd>
                  </div>
                ))}
              </dl>
              {unempRes.warnings.length > 0 && (
                <p className="mt-3 text-xs text-amber-700 dark:text-amber-400">{unempRes.warnings.join(' ')}</p>
              )}
            </section>
          </div>
        </div>
      )}

      {/* TAB 3: Maternity Benefit */}
      {tab === 'maternity' && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 xl:col-span-5 dark:border-slate-800 dark:bg-[#131c26]">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Chế độ Thai sản (Luật BHXH 41/2024 &amp; Luật Dân số 2025)
            </h2>
            <SelectField<'mother' | 'father'>
              label="Đối tượng hưởng chế độ"
              value={mat.parentRole ?? 'mother'}
              onChange={(v) => setMat((p) => ({ ...p, parentRole: v }))}
              options={[
                { value: 'mother', label: 'Lao động nữ sinh con (Mẹ)' },
                { value: 'father', label: 'Lao động nam có vợ sinh con (Cha)' },
              ]}
            />
            <MoneyInput
              label="Bình quân lương đóng BHXH 6 tháng trước sinh"
              value={mat.avgSalary6m}
              onChange={(v) => setMat((p) => ({ ...p, avgSalary6m: v }))}
            />
            <div className="grid grid-cols-1 gap-x-3.5 gap-y-4 sm:grid-cols-2">
              <NumberField
                label="Tháng đóng trong 12T trước sinh"
                min={0}
                max={12}
                step={1}
                stepper
                value={mat.monthsPaidLast12m}
                onChange={(v) => setMat((p) => ({ ...p, monthsPaidLast12m: Math.floor(v) }))}
              />
              <NumberField
                label="Số con sinh lần này"
                min={1}
                max={5}
                step={1}
                stepper
                value={mat.babiesCount}
                onChange={(v) => setMat((p) => ({ ...p, babiesCount: Math.max(1, Math.floor(v)) }))}
              />
              <SelectField<string>
                label="Thời điểm sinh"
                value={mat.year === 2027 ? '2027-H1' : `${mat.year}-${mat.month >= 7 ? 'H2' : 'H1'}`}
                onChange={(val) => {
                  const [y, h] = val.split('-');
                  setMat((p) => ({
                    ...p,
                    year: Number(y) as PolicyYear,
                    month: Number(y) === 2027 ? 3 : h === 'H2' ? 8 : 3,
                  }));
                }}
                options={[
                  { value: '2027-H1', label: '2027 (Luật Dân số · 2,53tr*)' },
                  { value: '2026-H2', label: 'Từ 07/2026 (Luật Dân số · 2,53tr)' },
                  { value: '2026-H1', label: 'H1/2026 (2,34 triệu)' },
                  { value: '2025-H2', label: '2025 (2,34 triệu)' },
                ]}
              />
              <SelectField<'normal' | 'csection_or_twins'>
                label="Hình thức sinh"
                value={mat.birthType}
                onChange={(v) => setMat((p) => ({ ...p, birthType: v }))}
                options={[
                  { value: 'normal', label: 'Sinh thường (mẹ dưỡng sức 5d / cha 5d)' },
                  { value: 'csection_or_twins', label: 'Sinh mổ / phẫu thuật (mẹ 7d / cha 7d)' },
                ]}
              />
            </div>
            <div className="space-y-2.5 pt-1">
              <CheckboxField
                checked={Boolean(mat.isSecondChild)}
                onChange={(v) => setMat((p) => ({ ...p, isSecondChild: v }))}
                label="Sinh con thứ hai (đang có 1 con đẻ còn sống — Luật Dân số 2025 từ 01/07/2026)"
                description="Mẹ nghỉ 7 tháng (thay vì 6 tháng); cha nghỉ 10 ngày làm việc (thay vì 5–7 ngày)."
              />
              {mat.parentRole === 'father' && (
                <CheckboxField
                  checked={Boolean(mat.motherNotEligible)}
                  onChange={(v) => setMat((p) => ({ ...p, motherNotEligible: v }))}
                  label="Chỉ có cha tham gia BHXH (cha nhận trợ cấp 1 lần 2× mức tham chiếu/con)"
                />
              )}
            </div>
          </section>

          <div className="space-y-5 xl:col-span-7">
            <section className="rounded-xl bg-gradient-to-br from-[#0d4d43] via-[#13695a] to-[#197c69] p-6 text-white">
              <p className="text-xs font-semibold text-teal-100">
                Tổng quyền lợi thai sản ước tính ({matRes.parentRole === 'father' ? 'Lao động nam' : 'Lao động nữ'} · miễn thuế TNCN)
              </p>
              <div className="font-mono-num mt-1.5 text-3xl font-extrabold">{fmtMoney(matRes.grandTotal)}</div>
              <p className="mt-1.5 text-xs text-teal-100/90">
                Thời gian nghỉ hưởng chế độ:{' '}
                {matRes.parentRole === 'father'
                  ? `${matRes.leaveWorkingDays} ngày làm việc`
                  : `${matRes.leaveMonths} tháng`}{' '}
                · Mức tham chiếu {fmtMoney(matRes.refLevel)}
              </p>
            </section>
            <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131c26]">
              <dl className="divide-y divide-slate-100 text-xs dark:divide-slate-800/80">
                {[
                  [
                    matRes.parentRole === 'father'
                      ? `Tiền chế độ thai sản cho cha (${matRes.leaveWorkingDays} ngày làm việc = BQ/24 × ngày)`
                      : `Tiền chế độ thai sản cho mẹ (100% BQ × ${matRes.leaveMonths} tháng)`,
                    matRes.maternityTotal,
                  ],
                  ['Trợ cấp một lần khi sinh con (2× mức tham chiếu/con)', matRes.oneTimeGrant],
                  ['Trợ cấp dưỡng sức phục hồi sức khỏe sau sinh (ước tính)', matRes.recoveryGrant],
                  ['Tổng cộng ước tính', matRes.grandTotal],
                ].map(([label, val]) => (
                  <div key={String(label)} className="flex items-center justify-between py-2.5">
                    <dt className="text-slate-600 dark:text-slate-400">{String(label)}</dt>
                    <dd className="font-mono-num font-bold text-slate-900 dark:text-slate-100">{fmtMoney(Number(val))}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{matRes.note}</p>
            </section>
          </div>
        </div>
      )}

      {/* TAB 4: Severance */}
      {tab === 'severance' && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 xl:col-span-5 dark:border-slate-800 dark:bg-[#131c26]">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Trợ cấp thôi việc / Mất việc làm (Điều 46–47 BLLĐ)
            </h2>
            <MoneyInput
              label="Tiền lương bình quân theo HĐLĐ 6 tháng liền kề"
              value={sev.avgSalary6m}
              onChange={(v) => setSev((p) => ({ ...p, avgSalary6m: v }))}
            />
            <div className="grid grid-cols-1 gap-x-3.5 gap-y-4 sm:grid-cols-2">
              <NumberField
                label="Tổng số năm làm việc"
                min={0}
                max={50}
                step={0.5}
                suffix="năm"
                value={sev.totalYearsWorked}
                onChange={(v) => setSev((p) => ({ ...p, totalYearsWorked: v }))}
              />
              <NumberField
                label="Số năm đã đóng BHTN"
                min={0}
                max={50}
                step={0.5}
                suffix="năm"
                value={sev.yearsWithUi}
                onChange={(v) => setSev((p) => ({ ...p, yearsWithUi: v }))}
              />
            </div>
            <SelectField<'resignation_or_expiry' | 'restructure_redundancy'>
              label="Loại trợ cấp"
              value={sev.reason}
              onChange={(v) => setSev((p) => ({ ...p, reason: v }))}
              options={[
                { value: 'resignation_or_expiry', label: 'Trợ cấp thôi việc (0,5 tháng lương / năm)' },
                {
                  value: 'restructure_redundancy',
                  label: 'Trợ cấp mất việc làm do tái cơ cấu (1 tháng / năm, tối thiểu 2T)',
                },
              ]}
            />
          </section>

          <div className="space-y-5 xl:col-span-7">
            <section className="rounded-xl bg-gradient-to-br from-[#0d4d43] via-[#13695a] to-[#197c69] p-6 text-white">
              <p className="text-xs font-semibold text-teal-100">Trợ cấp dự kiến được nhận</p>
              <div className="font-mono-num mt-1.5 text-3xl font-extrabold">
                {sevRes.eligible ? fmtMoney(sevRes.allowance) : 'Chưa đủ điều kiện (0 ₫)'}
              </div>
              <p className="mt-1.5 text-xs text-teal-100/90">
                {sevRes.eligible
                  ? `Số năm tính trợ cấp (đã làm tròn theo NĐ 145/2020): ${sevRes.eligibleYears} năm · Hệ số ${sevRes.ratePerYear} tháng/năm`
                  : 'Cần làm việc thường xuyên đủ từ 12 tháng trở lên mới phát sinh quyền hưởng.'}
              </p>
            </section>
            <section className="rounded-xl border border-slate-200 bg-white p-5 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-[#131c26] dark:text-slate-300">
              {sevRes.note}
            </section>
          </div>
        </div>
      )}

      {/* TAB 5: Leave Salary */}
      {tab === 'leave' && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 xl:col-span-5 dark:border-slate-800 dark:bg-[#131c26]">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Thanh toán tiền lương ngày phép năm chưa nghỉ (Điều 113 BLLĐ)
            </h2>
            <MoneyInput
              label="Tiền lương tháng theo HĐLĐ"
              value={leaveSalary.monthlySalary}
              onChange={(v) => setLeaveSalary((p) => ({ ...p, monthlySalary: v }))}
            />
            <div className="grid grid-cols-1 gap-x-3.5 gap-y-4 sm:grid-cols-2">
              <NumberField
                label="Ngày công chuẩn / tháng"
                min={1}
                max={31}
                step={1}
                suffix="ngày"
                value={leaveSalary.standardDays}
                onChange={(v) => setLeaveSalary((p) => ({ ...p, standardDays: Math.max(1, v) }))}
              />
              <NumberField
                label="Số ngày phép còn dư"
                min={0}
                max={60}
                step={0.5}
                suffix="ngày"
                value={leaveSalary.unusedLeaveDays}
                onChange={(v) => setLeaveSalary((p) => ({ ...p, unusedLeaveDays: v }))}
              />
            </div>
          </section>

          <div className="space-y-5 xl:col-span-7">
            <section className="rounded-xl bg-gradient-to-br from-[#0d4d43] via-[#13695a] to-[#197c69] p-6 text-white">
              <p className="text-xs font-semibold text-teal-100">Tiền thanh toán phép năm chưa sử dụng</p>
              <div className="font-mono-num mt-1.5 text-3xl font-extrabold">{fmtMoney(leaveRes.totalPay)}</div>
              <p className="mt-1.5 text-xs text-teal-100/90">
                Đơn giá 1 ngày phép: {fmtMoney(leaveRes.dailyRate)} × {leaveSalary.unusedLeaveDays} ngày
              </p>
            </section>
            <section className="rounded-xl border border-slate-200 bg-white p-5 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-[#131c26] dark:text-slate-300">
              Từ 01/01/2026 (Khoản 8 Điều 4 Luật 109/2025), tiền lương trả cho những ngày chưa nghỉ phép năm theo quy định pháp luật được miễn thuế TNCN. Từ 01/03/2027, tổng số ngày nghỉ lễ hưởng nguyên lương hằng năm tăng từ 11 lên 13 ngày (bổ sung 24/11 và 27/07).
            </section>
          </div>
        </div>
      )}

      {/* TAB 6: Pension Simulator */}
      {tab === 'pension' && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 xl:col-span-5 dark:border-slate-800 dark:bg-[#131c26]">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Mô phỏng lương hưu hằng tháng (Luật BHXH 41/2024)
            </h2>
            <MoneyInput
              label="Mức bình quân tiền lương đóng BHXH (đã trượt giá)"
              value={pension.avgAdjustedSalary}
              onChange={(v) => setPension((p) => ({ ...p, avgAdjustedSalary: v }))}
            />
            <div className="grid grid-cols-1 gap-x-3.5 gap-y-4 sm:grid-cols-2">
              <NumberField
                label="Số năm đóng BHXH"
                min={0}
                max={50}
                step={1}
                suffix="năm"
                value={pension.yearsPaid}
                onChange={(v) => setPension((p) => ({ ...p, yearsPaid: Math.floor(v) }))}
              />
              <SelectField<'male' | 'female'>
                label="Giới tính"
                value={pension.gender}
                onChange={(v) => setPension((p) => ({ ...p, gender: v }))}
                options={[
                  { value: 'male', label: 'Nam (20 năm = 45%; 15–19 năm = 40%+1%/năm)' },
                  { value: 'female', label: 'Nữ (15 năm = 45%, thêm 2%/năm)' },
                ]}
              />
              <NumberField
                className="sm:col-span-2"
                label="Số năm nghỉ hưu sớm trước tuổi (trừ 2%/năm)"
                min={0}
                max={10}
                step={1}
                stepper
                value={pension.earlyRetireYears}
                onChange={(v) => setPension((p) => ({ ...p, earlyRetireYears: Math.floor(v) }))}
              />
            </div>
          </section>

          <div className="space-y-5 xl:col-span-7">
            <section className="rounded-xl bg-gradient-to-br from-[#0d4d43] via-[#13695a] to-[#197c69] p-6 text-white">
              <p className="text-xs font-semibold text-teal-100">Lương hưu dự kiến / tháng (miễn thuế TNCN)</p>
              <div className="font-mono-num mt-1.5 text-3xl font-extrabold">
                {pensionRes.eligible ? fmtMoney(pensionRes.monthlyPension) : 'Chưa đủ 15 năm đóng BHXH'}
              </div>
              <p className="mt-1.5 text-xs text-teal-100/90">
                Tỷ lệ hưởng thực tế: {pensionRes.finalRatePct}% (cơ bản {pensionRes.baseRatePct}% − giảm sớm {pensionRes.penaltyPct}%)
              </p>
            </section>
            <section className="rounded-xl border border-slate-200 bg-white p-5 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-[#131c26] dark:text-slate-300">
              {pensionRes.note}
            </section>
          </div>
        </div>
      )}
    </div>
  );
};
