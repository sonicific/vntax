import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarPlus,
  CheckCircle2,
  ClipboardList,
  Download,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { useTaxLab } from '../../context/TaxLabContext';
import {
  calcAnnual,
  exportCsv,
  fmtMoney,
  fmtNumber,
  parseMoney,
  type AnnualSource,
} from '../../engine';
import type { PolicyYear } from '../../policies';
import { MoneyInput } from '../common/MoneyInput';

export const AnnualView: React.FC = () => {
  const {
    annualConfig,
    setAnnualConfig,
    annualRows,
    setAnnualRows,
    annualSources,
    setAnnualSources,
    fillAnnualFromSalary,
    transferCurrentMonthToAnnual,
    clearAnnualData,
    showToast,
  } = useTaxLab();

  const [checkedDocs, setCheckedDocs] = useState<Record<number, boolean>>({});
  const [confirmClear, setConfirmClear] = useState(false);

  const result = useMemo(
    () => calcAnnual(annualConfig, annualRows, annualSources),
    [annualConfig, annualRows, annualSources]
  );

  const updateCell = (rowIdx: number, colIdx: number, raw: string) => {
    const val = parseMoney(raw);
    setAnnualRows((prev) =>
      prev.map((row, i) => {
        if (i !== rowIdx) return row;
        const copy = [...row] as [number, number, number, number];
        copy[colIdx] = val;
        return copy;
      })
    );
  };

  const addSource = () => {
    if (annualSources.length >= 30) return;
    const item: AnnualSource = {
      id: `src-${Date.now()}`,
      name: `Đơn vị chi trả #${annualSources.length + 1}`,
      months: 3,
      taxable: 10_000_000,
      insurance: 0,
      tax: 1_000_000,
      treatment: 'settle',
    };
    setAnnualSources((prev) => [...prev, item]);
  };

  const updateSource = <K extends keyof AnnualSource>(id: string, key: K, val: AnnualSource[K]) => {
    setAnnualSources((prev) => prev.map((s) => (s.id === id ? { ...s, [key]: val } : s)));
  };

  const deleteSource = (id: string) => {
    setAnnualSources((prev) => prev.filter((s) => s.id !== id));
  };

  const handleExportCsv = () => {
    exportCsv(`taxlab-quyet-toan-${annualConfig.ayear}.csv`, [
      ['Tháng', 'Thu nhập chịu thuế', 'BH bắt buộc', 'Hưu trí/Nhân thọ', 'Thuế đã khấu trừ'],
      ...annualRows.map((row, idx) => [`Tháng ${idx + 1}`, ...row]),
      ['Tổng thu nhập chịu thuế năm (gồm nguồn ngoài)', result.taxableIncome],
      ['Tổng BH bắt buộc', result.insurance],
      ['Tổng giảm trừ gia cảnh', result.family],
      ['Chi phí y tế được trừ', result.med],
      ['Chi phí giáo dục được trừ', result.edu],
      ['Thu nhập tính thuế cả năm', result.taxableBase],
      ['Nghĩa vụ thuế cả năm', result.tax],
      ['Tổng thuế đã tạm nộp / khấu trừ', result.paid],
      ['Chênh lệch (+ nộp thêm / - hoàn thuế)', result.diff],
    ]);
    showToast('Đã xuất bảng quyết toán thuế năm CSV.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
            Quyết toán thuế năm &amp; Ước tính hoàn thuế
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Tổng hợp 12 tháng + nhiều nguồn thu nhập, phân biệt nộp thêm / hoàn thuế và lập danh sách hồ sơ cần chuẩn bị.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={fillAnnualFromSalary}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500"
          >
            <CalendarPlus className="h-3.5 w-3.5" />
            <span>Điền 12 tháng từ bảng lương</span>
          </button>
          <button
            type="button"
            onClick={transferCurrentMonthToAnnual}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-teal-600 hover:text-teal-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Cập nhật tháng đang tính</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <Download className="h-3.5 w-3.5" />
            <span>CSV</span>
          </button>
          {confirmClear ? (
            <div className="flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs dark:border-red-900 dark:bg-red-950/50">
              <button
                type="button"
                onClick={() => {
                  clearAnnualData();
                  setConfirmClear(false);
                }}
                className="font-semibold text-red-700 dark:text-red-300"
              >
                Xóa sạch
              </button>
              <span className="text-slate-400">·</span>
              <button type="button" onClick={() => setConfirmClear(false)} className="text-slate-600 dark:text-slate-300">
                Hủy
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:text-red-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Xóa bảng</span>
            </button>
          )}
        </div>
      </div>

      {/* Refund / Pay More Estimator Hero Strip */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131c26]">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Nghĩa vụ thuế cả năm (sau khấu trừ)
          </p>
          <p className="font-mono-num mt-1.5 text-2xl font-extrabold text-slate-900 dark:text-slate-100">
            {fmtMoney(result.tax)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            TNTT năm: {fmtMoney(result.taxableBase)} · Biểu {result.policy.bands.length} bậc × 12
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131c26]">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Tổng đã tạm khấu trừ / tạm nộp
          </p>
          <p className="font-mono-num mt-1.5 text-2xl font-extrabold text-slate-900 dark:text-slate-100">
            {fmtMoney(result.paid)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Bảng 12T: {fmtMoney(result.sums[3])} · Nguồn ngoài: {fmtMoney(result.includedSources.tax)}
          </p>
        </div>

        <div
          className={`rounded-xl border p-5 ${
            result.status === 'refund_eligible'
              ? 'border-teal-200 bg-teal-50/70 dark:border-teal-900 dark:bg-teal-950/30'
              : result.status === 'pay_more'
                ? 'border-red-200 bg-red-50/70 dark:border-red-900 dark:bg-red-950/30'
                : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-[#131c26]'
          }`}
        >
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            {result.status === 'refund_eligible'
              ? 'Ước tính thuế nộp thừa (có thể hoàn thuế)'
              : result.status === 'pay_more'
                ? 'Ước tính số thuế phải nộp thêm'
                : 'Không phát sinh chênh lệch'}
          </p>
          <p
            className={`font-mono-num mt-1.5 text-2xl font-extrabold ${
              result.status === 'refund_eligible'
                ? 'text-teal-800 dark:text-teal-300'
                : result.status === 'pay_more'
                  ? 'text-red-700 dark:text-red-400'
                  : 'text-slate-900 dark:text-slate-100'
            }`}
          >
            {fmtMoney(Math.abs(result.diff))}
          </p>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            {result.status === 'refund_eligible'
              ? 'Có thể chọn hoàn tiền về tài khoản hoặc bù trừ kỳ sau.'
              : result.status === 'pay_more'
                ? result.diff <= 50_000
                  ? 'Số nộp thêm ≤ 50.000 ₫ được miễn nộp theo quy định.'
                  : 'Cần hoàn thành quyết toán trước ngày 30/04 năm sau.'
                : 'Số thuế đã tạm khấu trừ khớp nghĩa vụ cả năm.'}
          </p>
        </div>
      </div>

      {/* Annual Parameters */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131c26]">
        <h2 className="mb-4 text-sm font-bold text-slate-900 dark:text-slate-100">
          Thông số quyết toán &amp; Mô phỏng khoản giảm trừ
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Năm quyết toán</label>
            <select
              value={annualConfig.ayear}
              onChange={(e) =>
                setAnnualConfig((prev) => ({
                  ...prev,
                  ayear: (Number(e.target.value) === 2025 ? 2025 : 2026) as PolicyYear,
                }))
              }
              className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm font-medium dark:border-slate-700 dark:bg-slate-900"
            >
              <option value={2026}>2026 (15,5tr · 5 bậc)</option>
              <option value={2025}>2025 (11tr · 7 bậc)</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Số tháng giảm trừ bản thân
            </label>
            <input
              type="number"
              min={0}
              max={12}
              value={annualConfig.aself}
              onChange={(e) =>
                setAnnualConfig((prev) => ({
                  ...prev,
                  aself: Math.max(0, Math.min(12, Math.floor(Number(e.target.value) || 0))),
                }))
              }
              className="tnum rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm font-medium dark:border-slate-700 dark:bg-slate-900"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Tổng tháng-người phụ thuộc
            </label>
            <input
              type="number"
              min={0}
              max={1200}
              value={annualConfig.adeps}
              onChange={(e) =>
                setAnnualConfig((prev) => ({
                  ...prev,
                  adeps: Math.max(0, Math.min(1200, Math.floor(Number(e.target.value) || 0))),
                }))
              }
              className="tnum rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm font-medium dark:border-slate-700 dark:bg-slate-900"
            />
          </div>

          <MoneyInput
            label="Giảm trừ hợp lệ khác cả năm"
            value={annualConfig.aother}
            onChange={(v) => setAnnualConfig((prev) => ({ ...prev, aother: v }))}
          />
          <MoneyInput
            label="Chi phí Y tế đủ ĐK (tối đa 23tr)"
            value={annualConfig.amed}
            disabled={annualConfig.ayear !== 2026}
            helpKey="amed"
            onChange={(v) => setAnnualConfig((prev) => ({ ...prev, amed: v }))}
          />
          <MoneyInput
            label="Chi phí Giáo dục đủ ĐK (tối đa 24tr)"
            value={annualConfig.aedu}
            disabled={annualConfig.ayear !== 2026}
            onChange={(v) => setAnnualConfig((prev) => ({ ...prev, aedu: v }))}
          />
          <MoneyInput
            label="Thuế nước ngoài được khấu trừ"
            value={annualConfig.acredit}
            onChange={(v) => setAnnualConfig((prev) => ({ ...prev, acredit: v }))}
          />
          <MoneyInput
            label="Thuế đã nộp bổ sung ngoài bảng"
            value={annualConfig.apaid}
            onChange={(v) => setAnnualConfig((prev) => ({ ...prev, apaid: v }))}
          />
        </div>

        <label className="mt-4 flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
          <input
            type="checkbox"
            checked={annualConfig.delegated}
            onChange={(e) => setAnnualConfig((prev) => ({ ...prev, delegated: e.target.checked }))}
            className="h-4 w-4 rounded accent-teal-700"
          />
          <span>Ủy quyền quyết toán cho nơi trả lương chính (chỉ chọn khi đủ điều kiện pháp luật)</span>
        </label>
      </section>

      {/* Multiple Employer / External Sources */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131c26]">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Nguồn thu nhập từ công ty / đơn vị khác (Multiple Employer)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Chỉ nhập các nguồn chưa có trong bảng 12 tháng. Nguồn phụ ≤ 15 triệu/tháng đã khấu trừ 10% có thể tách quyết toán (Điều 51 NĐ 253/2026).
            </p>
          </div>
          <button
            type="button"
            onClick={addSource}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-teal-700 hover:border-teal-600 dark:border-slate-700 dark:text-teal-400"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Thêm nguồn thu nhập</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="tnum w-full border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <th className="py-2 text-left font-semibold">Nguồn chi trả</th>
                <th className="py-2 text-right font-semibold">Số tháng</th>
                <th className="py-2 text-right font-semibold">TNCT / tháng</th>
                <th className="py-2 text-right font-semibold">BH / tháng</th>
                <th className="py-2 text-right font-semibold">Thuế khấu trừ / tháng</th>
                <th className="py-2 text-left pl-3 font-semibold">Xử lý quyết toán</th>
                <th className="py-2"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {annualSources.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-5 text-center text-slate-500">
                    Chưa có nguồn thu nhập ngoài bảng. Bấm "Thêm nguồn thu nhập" nếu làm việc ở nhiều công ty trong năm.
                  </td>
                </tr>
              ) : (
                annualSources.map((src) => (
                  <tr key={src.id}>
                    <td className="py-2 pr-2">
                      <input
                        type="text"
                        value={src.name}
                        onChange={(e) => updateSource(src.id, 'name', e.target.value)}
                        className="w-40 rounded border border-slate-200 bg-slate-50 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                      />
                    </td>
                    <td className="py-2 px-1 text-right">
                      <input
                        type="number"
                        min={0}
                        max={12}
                        value={src.months}
                        onChange={(e) => updateSource(src.id, 'months', Math.max(0, Math.min(12, Number(e.target.value) || 0)))}
                        className="w-16 rounded border border-slate-200 bg-slate-50 px-2 py-1 text-right text-xs dark:border-slate-700 dark:bg-slate-900"
                      />
                    </td>
                    {(['taxable', 'insurance', 'tax'] as const).map((field) => (
                      <td key={field} className="py-2 px-1 text-right">
                        <input
                          type="text"
                          inputMode="numeric"
                          value={fmtNumber(src[field])}
                          onChange={(e) => updateSource(src.id, field, parseMoney(e.target.value))}
                          className="font-mono-num w-28 rounded border border-slate-200 bg-slate-50 px-2 py-1 text-right text-xs dark:border-slate-700 dark:bg-slate-900"
                        />
                      </td>
                    ))}
                    <td className="py-2 pl-3">
                      <select
                        value={src.treatment}
                        onChange={(e) => updateSource(src.id, 'treatment', e.target.value === 'separate' ? 'separate' : 'settle')}
                        className="rounded border border-slate-200 bg-slate-50 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                      >
                        <option value="settle">Gộp quyết toán</option>
                        <option value="separate">Tách (đã khấu trừ 10%)</option>
                      </select>
                    </td>
                    <td className="py-2 pl-2 text-right">
                      <button
                        type="button"
                        onClick={() => deleteSource(src.id)}
                        aria-label="Xóa nguồn"
                        className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* 12 Months Editable Table */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131c26]">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Bảng thu nhập 12 tháng năm {annualConfig.ayear}
          </h2>
          <span className="text-xs text-slate-500">Đơn vị: VNĐ</span>
        </div>
        <div className="overflow-x-auto">
          <table className="tnum w-full border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <th className="py-2 text-left font-semibold">Tháng</th>
                <th className="py-2 text-right font-semibold">Thu nhập chịu thuế</th>
                <th className="py-2 text-right font-semibold">BH bắt buộc thực đóng</th>
                <th className="py-2 text-right font-semibold">Hưu trí / Nhân thọ</th>
                <th className="py-2 text-right font-semibold">Thuế đã khấu trừ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {annualRows.map((row, idx) => (
                <tr key={idx}>
                  <td className="py-1.5 font-semibold text-slate-700 dark:text-slate-300">Tháng {idx + 1}</td>
                  {row.map((val, colIdx) => (
                    <td key={colIdx} className="py-1.5 pl-2 text-right">
                      <input
                        type="text"
                        inputMode="numeric"
                        value={fmtNumber(val)}
                        onChange={(e) => updateCell(idx, colIdx, e.target.value)}
                        className="font-mono-num w-32 rounded border border-slate-200 bg-slate-50/70 px-2 py-1 text-right text-xs focus:border-teal-700 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-slate-300 font-bold text-slate-900 dark:border-slate-700 dark:text-slate-100">
                <td className="py-2.5 text-left">Tổng 12 tháng</td>
                {result.sums.map((s, idx) => (
                  <td key={idx} className="font-mono-num py-2.5 text-right">
                    {fmtNumber(s)}
                  </td>
                ))}
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {/* Settlement Breakdown + Refund Document Checklist */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131c26]">
          <h2 className="mb-3 text-sm font-bold text-slate-900 dark:text-slate-100">
            Bảng tính quyết toán chi tiết
          </h2>
          <dl className="divide-y divide-slate-100 text-xs dark:divide-slate-800/80">
            {[
              ['Tổng thu nhập chịu thuế cả năm', result.taxableIncome, true],
              ['Bảo hiểm bắt buộc được trừ', -result.insurance],
              ['Hưu trí / nhân thọ đủ điều kiện', -result.pen],
              ['Giảm trừ gia cảnh (bản thân + NPT)', -result.family],
              ['Giảm trừ chi phí y tế (trần 23tr)', -result.med],
              ['Giảm trừ chi phí giáo dục (trần 24tr)', -result.edu],
              ['Giảm trừ hợp lệ khác', -annualConfig.aother],
              ['Thu nhập tính thuế năm', result.taxableBase, true],
              ['Thuế lũy tiến trước khấu trừ nước ngoài', result.taxBeforeCredit],
              ['Khấu trừ thuế nước ngoài hợp lệ', -result.credit],
              ['Nghĩa vụ thuế cả năm', result.tax, true],
              ['Tổng đã tạm khấu trừ / tạm nộp', result.paid],
              [
                result.diff >= 0 ? 'Cần nộp thêm' : 'Nộp thừa / Đề nghị hoàn',
                Math.abs(result.diff),
                true,
              ],
            ].map(([label, val, strong]) => (
              <div key={String(label)} className="flex items-center justify-between py-2">
                <dt className={strong ? 'font-bold text-slate-900 dark:text-slate-100' : 'text-slate-600 dark:text-slate-400'}>
                  {String(label)}
                </dt>
                <dd className={`font-mono-num ${strong ? 'font-bold text-teal-700 dark:text-teal-400' : 'font-medium'}`}>
                  {fmtMoney(Number(val))}
                </dd>
              </div>
            ))}
          </dl>

          {result.warnings.length > 0 && (
            <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
              <div className="mb-1 flex items-center gap-1.5 font-bold">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                <span>Lưu ý quyết toán</span>
              </div>
              <ul className="list-disc space-y-1 pl-4">
                {result.warnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* Refund Checklist */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131c26]">
          <div className="mb-3 flex items-center gap-2">
            <ClipboardList className="h-4 w-4 text-teal-700 dark:text-teal-400" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Danh sách giấy tờ quyết toán &amp; hoàn thuế
            </h2>
          </div>
          <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
            Tự động lọc theo dữ liệu bạn vừa nhập. Đánh dấu những hồ sơ đã chuẩn bị xong:
          </p>
          <ul className="space-y-2.5">
            {result.refundChecklist.map((doc, idx) => (
              <li
                key={idx}
                className={`rounded-lg border p-3 text-xs transition-colors ${
                  doc.required
                    ? 'border-slate-200 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-900/50'
                    : 'border-slate-100 opacity-60 dark:border-slate-800/50'
                }`}
              >
                <label className="flex cursor-pointer items-start gap-2.5">
                  <input
                    type="checkbox"
                    checked={Boolean(checkedDocs[idx])}
                    onChange={(e) => setCheckedDocs((prev) => ({ ...prev, [idx]: e.target.checked }))}
                    className="mt-0.5 h-4 w-4 rounded accent-teal-700"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`font-semibold ${
                          checkedDocs[idx]
                            ? 'text-slate-400 line-through'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {doc.item}
                      </span>
                      <span className="text-[11px] font-medium text-teal-700 dark:text-teal-400">
                        · {doc.required ? 'Cần chuẩn bị' : 'Tùy chọn'}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{doc.reason}</p>
                  </div>
                </label>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <CheckCircle2 className="h-4 w-4 text-teal-600 dark:text-teal-400" />
            <span>
              Đã đánh dấu {Object.values(checkedDocs).filter(Boolean).length} / {result.refundChecklist.length} hạng mục hồ sơ.
            </span>
          </div>
        </section>
      </div>
    </div>
  );
};
