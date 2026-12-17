import React, { useState } from 'react';
import {
  AlertTriangle,
  BookmarkPlus,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  History,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import { useTaxLab } from '../../context/TaxLabContext';
import {
  DEFAULT_INSURANCE_RATES,
  exportCsv,
  fmtMoney,
  fmtNumber,
  INSURANCE_RATE_FIELDS,
  isSolveAcceptable,
  SOLVE_STATUS_META,
  type InsuranceBaseMode,
  type SalaryInput,
  type TaxRegime,
} from '../../engine';
import type { PolicyYear, RegionIndex } from '../../policies';
import { AuditTrailPanel } from '../common/AuditTrailPanel';
import { MoneyInput } from '../common/MoneyInput';

export const SalaryView: React.FC = () => {
  const {
    salaryInput,
    setSalaryInput,
    resetSalaryInput,
    salaryResult,
    prefs,
    toggleBasicMode,
    saveScenario,
    saveToHistory,
    setActiveView,
    clearBulkPayslipSelection,
    showToast,
  } = useTaxLab();

  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [scenarioName, setScenarioName] = useState('');
  const [showAdvancedDeduct, setShowAdvancedDeduct] = useState(false);
  const [showCustomRates, setShowCustomRates] = useState(false);

  const patch = <K extends keyof SalaryInput>(key: K, value: SalaryInput[K]) => {
    setSalaryInput((prev) => ({ ...prev, [key]: value }));
  };

  const switchMode = (newMode: 'gross' | 'net') => {
    if (salaryInput.mode === newMode) return;
    setSalaryInput((prev) => ({
      ...prev,
      mode: newMode,
      amount:
        isSolveAcceptable(salaryResult.solveStatus)
          ? newMode === 'net'
            ? Math.max(0, salaryResult.net)
            : salaryResult.gross
          : prev.amount,
    }));
  };

  const applyPreset = (preset: string) => {
    if (!preset) return;
    setSalaryInput((prev) => {
      const noIns = preset === 'none' || preset === 'freelance';
      return {
        ...prev,
        ...DEFAULT_INSURANCE_RATES,
        customRef: 0,
        customMin: 0,
        baseMode: noIns ? 'none' : 'salary',
        si: !noIns,
        hi: !noIns,
        ui: !noIns && preset !== 'foreign',
        union: !noIns,
        acc: !noIns,
        regime: preset === 'standard' ? 'long' : preset === 'freelance' ? 'short' : prev.regime,
        commit: false,
        request10: false,
      };
    });
    showToast('Đã áp dụng cấu hình mẫu — hãy kiểm tra lại điều kiện thực tế.');
  };

  const handleExportCsv = () => {
    const d = salaryResult;
    exportCsv(`taxlab-luong-${salaryInput.year}-T${salaryInput.month}.csv`, [
      ['Khoản mục', 'Số tiền (VNĐ)'],
      ['Kỳ tính thuế', `Tháng ${salaryInput.month}/${salaryInput.year} (${d.policy.policyVersion})`],
      ['Gross cơ bản', d.gross],
      ['Phụ cấp thường xuyên (đóng BH)', d.regAllow],
      ['Thưởng & phụ cấp khác', salaryInput.bonus + salaryInput.allow],
      ['Tiền mặt miễn thuế', salaryInput.exempt],
      ['Tổng tiền mặt', d.cash],
      ['Thu nhập chịu thuế', d.taxable],
      ['BHXH NLĐ', d.insurance.esi],
      ['BHYT NLĐ', d.insurance.ehi],
      ['BHTN NLĐ', d.insurance.eui],
      ['Giảm trừ gia cảnh', d.family],
      ['Thu nhập tính thuế', d.taxableBase],
      ['Thuế TNCN', d.tax],
      ['Khấu trừ khác', d.cut],
      ['Thực nhận Net', d.net],
      ['BHXH + BHYT + BHTN + TNLĐ + KPCĐ (DN)', d.insurance.erTotal],
      ['Tổng chi phí Doanh nghiệp', d.cost],
    ]);
    showToast('Đã xuất bảng lương CSV.');
  };

  const handleCopySummary = async () => {
    const d = salaryResult;
    const text = [
      `TaxLab VN — Bảng lương Tháng ${salaryInput.month}/${salaryInput.year} (${d.policy.policyVersion})`,
      `Gross cơ bản: ${fmtMoney(d.gross)}`,
      `Tổng tiền mặt: ${fmtMoney(d.cash)}`,
      `BH người lao động: ${fmtMoney(d.insurance.empTotal)}`,
      `Thuế TNCN: ${fmtMoney(d.tax)}`,
      `Thực nhận Net: ${fmtMoney(d.net)}`,
      `Tổng chi phí DN: ${fmtMoney(d.cost)}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      showToast('Đã sao chép tóm tắt bảng lương.');
    } catch {
      showToast('Không thể sao chép clipboard.');
    }
  };

  const d = salaryResult;
  const solveMeta = SOLVE_STATUS_META[d.solveStatus];
  const empNominalRate =
    (salaryInput.si ? salaryInput.esi : 0) +
    (salaryInput.hi ? salaryInput.ehi : 0) +
    (salaryInput.ui ? salaryInput.eui : 0);

  const distPieces = [
    { label: 'Thực nhận (Net)', value: Math.max(0, d.net), color: 'bg-teal-600 dark:bg-teal-500' },
    { label: 'BH người lao động', value: d.insurance.empTotal, color: 'bg-sky-600 dark:bg-sky-500' },
    { label: 'Thuế TNCN', value: d.tax, color: 'bg-amber-500 dark:bg-amber-400' },
    { label: 'Khấu trừ khác', value: d.cut, color: 'bg-slate-400 dark:bg-slate-500' },
  ];
  const distSum = distPieces.reduce((a, p) => a + p.value, 0) || 1;
  const highestBand = d.bands.filter((b) => b.portion > 0).at(-1);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
            Tính lương Gross ↔ Net, Thuế TNCN &amp; Bảo hiểm
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Chính sách {d.policy.policyVersion} · Biểu thuế {d.policy.bands.length} bậc · Giảm trừ bản thân{' '}
            {fmtMoney(d.policy.selfDeduction)} · NPT {fmtMoney(d.policy.dependentDeduction)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleBasicMode}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-teal-600 hover:text-teal-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>{prefs.basic ? 'Chế độ Cơ bản' : 'Chế độ Chuyên gia'}</span>
          </button>
          <button
            type="button"
            onClick={resetSalaryInput}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Đặt lại</span>
          </button>
        </div>
      </div>

      {/* Main 2-column Split */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* LEFT COLUMN: Inputs */}
        <div className="space-y-5 xl:col-span-5">
          {/* Income Card */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131c26]">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Thông tin thu nhập &amp; kỳ tính
              </h2>
              <div className="inline-flex rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800/80">
                <button
                  type="button"
                  onClick={() => switchMode('gross')}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    salaryInput.mode === 'gross'
                      ? 'bg-white text-teal-800 shadow-xs dark:bg-slate-900 dark:text-teal-300'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  Gross → Net
                </button>
                <button
                  type="button"
                  onClick={() => switchMode('net')}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    salaryInput.mode === 'net'
                      ? 'bg-white text-teal-800 shadow-xs dark:bg-slate-900 dark:text-teal-300'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  Net → Gross
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <MoneyInput
                id="salary-amount"
                className="sm:col-span-2"
                label={
                  salaryInput.mode === 'gross'
                    ? 'Lương Gross cơ bản / tháng'
                    : 'Lương Net thực nhận mong muốn / tháng'
                }
                value={salaryInput.amount}
                onChange={(v) => patch('amount', v)}
                helpKey="amount"
                hint={
                  salaryInput.mode === 'gross'
                    ? 'Lương trước thuế & bảo hiểm, chưa bao gồm thưởng/phụ cấp bên dưới.'
                    : 'Số tiền mặt cuối cùng muốn nhận sau mọi khoản bảo hiểm & thuế.'
                }
              />

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Năm chính sách
                </label>
                <select
                  value={salaryInput.year}
                  onChange={(e) => patch('year', (Number(e.target.value) === 2025 ? 2025 : 2026) as PolicyYear)}
                  className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm font-medium text-slate-900 focus:border-teal-700 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100"
                >
                  <option value={2026}>2026 (5 bậc · 15,5tr)</option>
                  <option value={2025}>2025 (7 bậc · 11tr)</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Tháng tính lương
                </label>
                <select
                  value={salaryInput.month}
                  onChange={(e) => patch('month', Number(e.target.value))}
                  className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm font-medium text-slate-900 focus:border-teal-700 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100"
                >
                  {Array.from({ length: 12 }, (_, i) => (
                    <option key={i + 1} value={i + 1}>
                      Tháng {i + 1} {salaryInput.year === 2026 && i + 1 === 7 ? '(mốc mới H2)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Đối tượng &amp; phương pháp khấu trừ
                </label>
                <select
                  value={salaryInput.regime}
                  onChange={(e) => patch('regime', e.target.value as TaxRegime)}
                  className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm font-medium text-slate-900 focus:border-teal-700 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100"
                >
                  <option value="long">Cá nhân cư trú · HĐLĐ từ 3 tháng (lũy tiến)</option>
                  <option value="short">Cá nhân cư trú · Không HĐ / HĐ dưới 3 tháng (10%)</option>
                  <option value="foreign">Cá nhân không cư trú · Thuế toàn phần 20%</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Vùng lương tối thiểu
                </label>
                <select
                  value={salaryInput.region}
                  onChange={(e) => patch('region', Number(e.target.value) as RegionIndex)}
                  className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm font-medium text-slate-900 focus:border-teal-700 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100"
                >
                  <option value={0}>Vùng I ({fmtNumber(d.policy.minimumWage[0])} ₫)</option>
                  <option value={1}>Vùng II ({fmtNumber(d.policy.minimumWage[1])} ₫)</option>
                  <option value={2}>Vùng III ({fmtNumber(d.policy.minimumWage[2])} ₫)</option>
                  <option value={3}>Vùng IV ({fmtNumber(d.policy.minimumWage[3])} ₫)</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Người phụ thuộc hợp lệ
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  disabled={salaryInput.regime !== 'long'}
                  value={salaryInput.deps}
                  onChange={(e) => patch('deps', Math.max(0, Math.min(100, Math.floor(Number(e.target.value) || 0))))}
                  className="tnum rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm font-medium text-slate-900 focus:border-teal-700 focus:bg-white focus:outline-none disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100"
                />
              </div>

              <MoneyInput
                label="Thưởng / hoa hồng chịu thuế"
                value={salaryInput.bonus}
                onChange={(v) => patch('bonus', v)}
              />
              <MoneyInput
                label="Phụ cấp thường xuyên (đóng BH)"
                value={salaryInput.regAllow}
                onChange={(v) => patch('regAllow', v)}
                helpKey="regAllow"
              />
              <MoneyInput
                label="Phụ cấp chịu thuế (không đóng BH)"
                value={salaryInput.allow}
                onChange={(v) => patch('allow', v)}
              />

              {!prefs.basic && (
                <>
                  <MoneyInput
                    label="Khoản miễn thuế (tiền mặt)"
                    value={salaryInput.exempt}
                    onChange={(v) => patch('exempt', v)}
                  />
                  <MoneyInput
                    label="Lợi ích hiện vật chịu thuế"
                    value={salaryInput.benefit}
                    onChange={(v) => patch('benefit', v)}
                  />
                  <MoneyInput
                    label="Tiền nhà, điện nước DN trả thay"
                    value={salaryInput.housing}
                    onChange={(v) => patch('housing', v)}
                    helpKey="housing"
                  />
                  <MoneyInput
                    className="sm:col-span-2"
                    label="Chi phí phúc lợi DN khác (không chịu thuế)"
                    value={salaryInput.benefitExtra}
                    onChange={(v) => patch('benefitExtra', v)}
                  />
                </>
              )}
            </div>

            {!prefs.basic && (
              <div className="mt-4 border-t border-slate-200 pt-3 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAdvancedDeduct((s) => !s)}
                  className="text-xs font-semibold text-teal-700 hover:underline dark:text-teal-400"
                >
                  {showAdvancedDeduct ? '▾ Ẩn giảm trừ & khấu trừ bổ sung' : '▸ Mở giảm trừ & khấu trừ bổ sung'}
                </button>

                {showAdvancedDeduct && (
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <MoneyInput
                      label="Hưu trí / nhân thọ đủ ĐK"
                      value={salaryInput.pension}
                      onChange={(v) => patch('pension', v)}
                      disabled={salaryInput.regime !== 'long'}
                    />
                    <MoneyInput
                      label="BH trách nhiệm nghề nghiệp"
                      value={salaryInput.professional}
                      onChange={(v) => patch('professional', v)}
                      disabled={salaryInput.regime !== 'long'}
                    />
                    <MoneyInput
                      label="BHXH / BHYT tự nguyện (2026)"
                      value={salaryInput.voluntary}
                      onChange={(v) => patch('voluntary', v)}
                      disabled={salaryInput.regime !== 'long' || salaryInput.year === 2025}
                    />
                    <MoneyInput
                      label="Đóng góp từ thiện đủ ĐK"
                      value={salaryInput.charity}
                      onChange={(v) => patch('charity', v)}
                      disabled={salaryInput.regime !== 'long'}
                    />
                    <MoneyInput
                      label="Giảm trừ hợp lệ khác"
                      value={salaryInput.deduct}
                      onChange={(v) => patch('deduct', v)}
                      disabled={salaryInput.regime !== 'long'}
                    />
                    <MoneyInput
                      label="Đoàn phí công đoàn (NLĐ)"
                      value={salaryInput.unionfee}
                      onChange={(v) => patch('unionfee', v)}
                    />
                    <MoneyInput
                      className="sm:col-span-2"
                      label="Khấu trừ tiền mặt khác (tạm ứng, phí...)"
                      value={salaryInput.othercut}
                      onChange={(v) => patch('othercut', v)}
                    />

                    <div className="space-y-2 pt-1 sm:col-span-2">
                      <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                        <input
                          type="checkbox"
                          checked={salaryInput.self}
                          disabled={salaryInput.regime !== 'long'}
                          onChange={(e) => patch('self', e.target.checked)}
                          className="h-4 w-4 rounded accent-teal-700"
                        />
                        <span>Áp dụng giảm trừ bản thân tại nơi trả lương tháng này</span>
                      </label>
                      <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                        <input
                          type="checkbox"
                          checked={salaryInput.commit}
                          disabled={salaryInput.regime !== 'short'}
                          onChange={(e) => patch('commit', e.target.checked)}
                          className="h-4 w-4 rounded accent-teal-700"
                        />
                        <span>Có cam kết hợp lệ tạm không khấu trừ 10%</span>
                      </label>
                      <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                        <input
                          type="checkbox"
                          checked={salaryInput.request10}
                          disabled={salaryInput.regime !== 'short' || salaryInput.commit || !d.policy.late}
                          onChange={(e) => patch('request10', e.target.checked)}
                          className="h-4 w-4 rounded accent-teal-700"
                        />
                        <span>Yêu cầu khấu trừ 10% dù dưới ngưỡng 5 triệu (từ 07/2026)</span>
                      </label>
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Insurance Card */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131c26]">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Bảo hiểm &amp; Chi phí doanh nghiệp
              </h2>
              <span className="font-mono-num text-xs font-semibold text-teal-700 dark:text-teal-400">
                NLĐ {empNominalRate.toLocaleString('vi-VN')}%
              </span>
            </div>

            <div className="space-y-3.5">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Chọn nhanh theo tình huống
                </label>
                <select
                  defaultValue=""
                  onChange={(e) => {
                    applyPreset(e.target.value);
                    e.target.value = '';
                  }}
                  className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm font-medium text-slate-900 focus:border-teal-700 focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100"
                >
                  <option value="">Áp dụng mẫu cấu hình nhanh…</option>
                  <option value="standard">Lao động Việt Nam, đủ BH bắt buộc</option>
                  <option value="freelance">Cư trú, dịch vụ độc lập / không HĐ</option>
                  <option value="foreign">Lao động nước ngoài (BHXH + BHYT, không BHTN)</option>
                  <option value="none">Không đóng bảo hiểm tại đơn vị này</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Căn cứ đóng bảo hiểm
                </label>
                <select
                  value={salaryInput.baseMode}
                  onChange={(e) => patch('baseMode', e.target.value as InsuranceBaseMode)}
                  className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm font-medium text-slate-900 focus:border-teal-700 focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100"
                >
                  <option value="salary">Tự động: Lương cơ bản + Phụ cấp thường xuyên</option>
                  <option value="custom">Mức lương đóng bảo hiểm riêng</option>
                  <option value="none">Không đóng bảo hiểm tại đây</option>
                </select>
              </div>

              {salaryInput.baseMode === 'custom' && (
                <MoneyInput
                  label="Mức lương đóng BH riêng"
                  value={salaryInput.base}
                  onChange={(v) => patch('base', v)}
                  helpKey="baseMode"
                />
              )}

              <div className="grid grid-cols-2 gap-2 pt-1 sm:grid-cols-3">
                {(
                  [
                    ['si', 'BHXH'],
                    ['hi', 'BHYT'],
                    ['ui', 'BHTN'],
                    ['union', 'Kinh phí CĐ (DN)'],
                    ['acc', 'TNLĐ-BNN (DN)'],
                  ] as const
                ).map(([k, label]) => (
                  <label key={k} className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={salaryInput[k]}
                      disabled={salaryInput.baseMode === 'none'}
                      onChange={(e) => patch(k, e.target.checked)}
                      className="h-4 w-4 rounded accent-teal-700"
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>

              {!prefs.basic && (
                <div className="border-t border-slate-200 pt-3 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setShowCustomRates((s) => !s)}
                    className="text-xs font-semibold text-teal-700 hover:underline dark:text-teal-400"
                  >
                    {showCustomRates ? '▾ Ẩn tùy chỉnh tỷ lệ & trần' : '▸ Tùy chỉnh tỷ lệ đóng & trần'}
                  </button>
                  {showCustomRates && (
                    <div className="mt-3 grid grid-cols-2 gap-3">
                      {INSURANCE_RATE_FIELDS.map((f) => (
                        <div key={f.key} className="flex flex-col gap-1">
                          <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                            {f.label} (%)
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={100}
                            step={0.01}
                            value={salaryInput[f.key]}
                            onChange={(e) => patch(f.key, Math.max(0, Math.min(100, Number(e.target.value) || 0)))}
                            className="tnum rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-900/60"
                          />
                        </div>
                      ))}
                      <MoneyInput
                        label="Mức tham chiếu riêng (0 = tự động)"
                        value={salaryInput.customRef}
                        onChange={(v) => patch('customRef', v)}
                      />
                      <MoneyInput
                        label="LTTV riêng (0 = tự động)"
                        value={salaryInput.customMin}
                        onChange={(v) => patch('customMin', v)}
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Action Bar */}
              <div className="flex flex-wrap gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    clearBulkPayslipSelection();
                    setActiveView('payslip');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500"
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>Tạo phiếu lương</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setScenarioName(`Phương án Gross ${(d.gross / 1e6).toFixed(1)}tr (${salaryInput.year})`);
                    setShowSaveDialog(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-teal-600 hover:text-teal-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  <BookmarkPlus className="h-3.5 w-3.5" />
                  <span>Lưu kịch bản</span>
                </button>
                <button
                  type="button"
                  onClick={() => saveToHistory()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-teal-600 hover:text-teal-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  <History className="h-3.5 w-3.5" />
                  <span>Lưu lịch sử</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>CSV</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopySummary()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>Sao chép</span>
                </button>
              </div>

              {showSaveDialog && (
                <div className="flex flex-wrap items-center gap-2 rounded-lg border border-teal-200 bg-teal-50/50 p-3 dark:border-teal-900 dark:bg-teal-950/30">
                  <input
                    type="text"
                    value={scenarioName}
                    onChange={(e) => setScenarioName(e.target.value)}
                    placeholder="Nhập tên kịch bản…"
                    className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-teal-700 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      saveScenario(scenarioName);
                      setShowSaveDialog(false);
                    }}
                    className="rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800"
                  >
                    Lưu
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowSaveDialog(false)}
                    className="rounded-lg px-2 py-1.5 text-xs font-medium text-slate-600 hover:underline dark:text-slate-400"
                  >
                    Hủy
                  </button>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN: Results & Breakdown */}
        <div className="space-y-5 xl:col-span-7">
          {/* Focal Anchor Net Hero */}
          <section className="rounded-xl bg-gradient-to-br from-[#0d4d43] via-[#13695a] to-[#197c69] p-6 text-white">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-teal-100">
                  Thực nhận tiền mặt hàng tháng (Net)
                </p>
                <div className="font-mono-num mt-1.5 text-3xl font-extrabold tracking-tight sm:text-4xl">
                  {fmtMoney(d.net)}
                </div>
                <p className="mt-2 text-xs text-teal-100/90">
                  Gross cơ bản <span className="font-mono-num font-semibold">{fmtMoney(d.gross)}</span>
                  {d.regAllow > 0 && ` + PC thường xuyên ${fmtMoney(d.regAllow)}`}
                  {' · '}TNTT <span className="font-mono-num font-semibold">{fmtMoney(d.taxableBase)}</span>
                </p>
              </div>
              <div className="text-right text-xs">
                <div className="font-mono-num font-bold text-white">
                  {d.cash > 0 ? `${((d.net / d.cash) * 100).toFixed(1)}% giữ lại` : '0%'}
                </div>
                <div className="mt-1 inline-flex items-center gap-1 text-teal-100">
                  {solveMeta.tone === 'ok' ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : (
                    <AlertTriangle className="h-3.5 w-3.5 text-amber-200" />
                  )}
                  <span>{solveMeta.label}</span>
                </div>
              </div>
            </div>
          </section>

          {/* 3 Primary KPI Metrics */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#131c26]">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Thuế TNCN</p>
              <p className="font-mono-num mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">
                {fmtMoney(d.tax)}
              </p>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Hiệu dụng {d.cash > 0 ? `${((d.tax / d.cash) * 100).toFixed(2)}%` : '0%'}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#131c26]">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">BH người lao động</p>
              <p className="font-mono-num mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">
                {fmtMoney(d.insurance.empTotal)}
              </p>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Căn cứ {fmtMoney(d.insurance.base)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#131c26]">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Tổng chi phí DN</p>
              <p className="font-mono-num mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">
                {fmtMoney(d.cost)}
              </p>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                {d.net > 0 ? `${(d.cost / d.net).toFixed(2)}× thực nhận` : '—'}
              </p>
            </div>
          </div>

          {/* Cash Distribution Bar */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131c26]">
            <div className="flex items-center justify-between text-xs">
              <h3 className="font-bold text-slate-900 dark:text-slate-100">Phân bổ thu nhập tiền mặt</h3>
              <span className="font-mono-num font-medium text-slate-500 dark:text-slate-400">
                Tổng tiền mặt: {fmtMoney(d.cash)}
              </span>
            </div>
            <div className="my-3 flex h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              {distPieces.map((p) => (
                <div
                  key={p.label}
                  className={`${p.color} transition-all`}
                  style={{ width: `${(p.value / distSum) * 100}%` }}
                  title={`${p.label}: ${fmtMoney(p.value)}`}
                />
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
              {distPieces.map((p) => (
                <div key={p.label} className="flex flex-col">
                  <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                    <span className={`inline-block h-2 w-2 rounded-xs ${p.color}`} />
                    {p.label}
                  </span>
                  <span className="font-mono-num mt-0.5 font-semibold text-slate-900 dark:text-slate-100">
                    {fmtMoney(p.value)}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Employee & Employer Detail Split */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131c26]">
              <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-slate-100">
                Chi tiết phía người lao động
              </h3>
              <dl className="divide-y divide-slate-100 text-xs dark:divide-slate-800/80">
                {[
                  ['Gross cơ bản', d.gross],
                  ['Phụ cấp thường xuyên (đóng BH)', salaryInput.regAllow],
                  ['Thưởng + phụ cấp chịu thuế', salaryInput.bonus + salaryInput.allow],
                  ['Tiền mặt miễn thuế', salaryInput.exempt],
                  ['Tổng tiền mặt', d.cash, true],
                  ['BHXH NLĐ', -d.insurance.esi],
                  ['BHYT NLĐ', -d.insurance.ehi],
                  ['BHTN NLĐ', -d.insurance.eui],
                  ['Thuế TNCN', -d.tax],
                  ['Đoàn phí & khấu trừ khác', -d.cut],
                  ['Thực nhận Net', d.net, true],
                ].map(([label, val, strong]) => (
                  <div key={String(label)} className="flex items-center justify-between py-2">
                    <dt className={strong ? 'font-bold text-slate-900 dark:text-slate-100' : 'text-slate-600 dark:text-slate-400'}>
                      {String(label)}
                    </dt>
                    <dd
                      className={`font-mono-num ${
                        strong
                          ? 'font-bold text-teal-700 dark:text-teal-400'
                          : Number(val) < 0
                            ? 'text-slate-700 dark:text-slate-300'
                            : 'font-medium text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {fmtMoney(Number(val))}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131c26]">
              <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-slate-100">
                Chi phí phía doanh nghiệp &amp; Trần BH
              </h3>
              <dl className="divide-y divide-slate-100 text-xs dark:divide-slate-800/80">
                {[
                  ['Tổng tiền mặt trả NLĐ', d.cash],
                  ['Hiện vật + tiền nhà + phúc lợi', salaryInput.benefit + salaryInput.housing + salaryInput.benefitExtra],
                  ['BHXH DN', d.insurance.rsi],
                  ['BHYT DN', d.insurance.rhi],
                  ['BHTN DN', d.insurance.rui],
                  ['TNLĐ-BNN DN', d.insurance.racc],
                  ['Kinh phí công đoàn DN', d.insurance.runion],
                  ['Tổng chi phí DN', d.cost, true],
                  ['Trần BHXH / BHYT áp dụng', d.insurance.ref * 20],
                  ['Trần BHTN áp dụng', d.insurance.minWage * 20],
                  ['Lương tối thiểu vùng', d.insurance.minWage],
                ].map(([label, val, strong]) => (
                  <div key={String(label)} className="flex items-center justify-between py-2">
                    <dt className={strong ? 'font-bold text-slate-900 dark:text-slate-100' : 'text-slate-600 dark:text-slate-400'}>
                      {String(label)}
                    </dt>
                    <dd
                      className={`font-mono-num ${
                        strong ? 'font-bold text-teal-700 dark:text-teal-400' : 'font-medium text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {fmtMoney(Number(val))}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          </div>

          {/* Progressive Tax Brackets Table */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131c26]">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Chi tiết thuế TNCN theo từng bậc
              </h3>
              <span className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                {salaryInput.regime === 'long'
                  ? highestBand
                    ? `Bậc cận biên ${highestBand.index} · ${highestBand.rate * 100}%`
                    : 'Chưa phát sinh thuế'
                  : salaryInput.regime === 'foreign'
                    ? 'Thuế suất 20% toàn phần'
                    : d.tax > 0
                      ? 'Khấu trừ 10% tại nguồn'
                      : 'Chưa khấu trừ'}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="tnum w-full border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <th className="py-2 text-left font-semibold">Bậc</th>
                    <th className="py-2 text-left font-semibold">Khoảng TNTT / tháng</th>
                    <th className="py-2 text-right font-semibold">Thuế suất</th>
                    <th className="py-2 text-right font-semibold">Phần chịu thuế</th>
                    <th className="py-2 text-right font-semibold">Tiền thuế</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  {d.bands.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-4 text-center text-slate-500">
                        Không áp dụng biểu lũy tiến từng phần cho chế độ khấu trừ này.
                      </td>
                    </tr>
                  ) : (
                    d.bands.map((b) => (
                      <tr
                        key={b.index}
                        className={
                          b.portion > 0
                            ? 'bg-teal-50/60 font-medium text-slate-900 dark:bg-teal-950/30 dark:text-slate-100'
                            : 'text-slate-500 dark:text-slate-500'
                        }
                      >
                        <td className="py-2 text-left">Bậc {b.index}</td>
                        <td className="font-mono-num py-2 text-left">
                          {fmtNumber(b.lo)} – {Number.isFinite(b.hi) ? fmtNumber(b.hi) : '∞'}
                        </td>
                        <td className="font-mono-num py-2 text-right">{b.rate * 100}%</td>
                        <td className="font-mono-num py-2 text-right">{fmtNumber(b.portion)}</td>
                        <td className="font-mono-num py-2 text-right font-semibold">{fmtNumber(b.tax)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Calculation Audit Trail */}
          <AuditTrailPanel input={salaryInput} result={d} />

          {/* Warnings */}
          {d.warnings.length > 0 && (
            <section className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs leading-relaxed text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
              <div className="mb-1.5 flex items-center gap-1.5 font-bold">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                <span>Lưu ý kiểm soát nghiệp vụ</span>
              </div>
              <ul className="list-disc space-y-1 pl-4">
                {d.warnings.map((w, idx) => (
                  <li key={idx}>{w}</li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
