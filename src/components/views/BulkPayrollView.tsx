import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Calculator,
  Download,
  FileSpreadsheet,
  FileText,
  Search,
  Upload,
} from 'lucide-react';
import { useTaxLab } from '../../context/TaxLabContext';
import {
  BULK_SAMPLE_CSV,
  exportCsv,
  fmtMoney,
  fmtNumber,
  runBulkPayroll,
} from '../../engine';
import type { PolicyYear, RegionIndex } from '../../policies';

export const BulkPayrollView: React.FC = () => {
  const {
    bulkInputText,
    setBulkInputText,
    bulkOutput,
    setBulkOutput,
    sendBulkToPayslip,
    showToast,
  } = useTaxLab();

  const [year, setYear] = useState<PolicyYear>(2026);
  const [month, setMonth] = useState<number>(12);
  const [region, setRegion] = useState<RegionIndex>(0);
  const [filterText, setFilterText] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [isDragging, setIsDragging] = useState(false);

  const handleRun = () => {
    const out = runBulkPayroll(bulkInputText, year, month, region);
    setBulkOutput(out);
    if (!out.ok) {
      showToast(out.errorMessage || 'Dữ liệu bảng lương có lỗi.');
    } else {
      showToast(`Đã tính xong bảng lương cho ${out.totals.headcount} nhân sự.`);
    }
  };

  const handleFileUpload = async (file: File) => {
    if (file.size > 200_000) {
      showToast('Tệp vượt quá giới hạn 200 KB.');
      return;
    }
    const txt = await file.text();
    setBulkInputText(txt.slice(0, 200_000));
    const out = runBulkPayroll(txt, year, month, region);
    setBulkOutput(out);
    showToast(`Đã nạp tệp ${file.name}.`);
  };

  const filteredRows = useMemo(() => {
    if (!bulkOutput || !bulkOutput.ok) return [];
    const q = filterText.trim().toLowerCase();
    return bulkOutput.rows.filter((r) => {
      const matchDept = deptFilter === 'ALL' || r.department === deptFilter;
      const matchQuery =
        !q || r.id.toLowerCase().includes(q) || r.department.toLowerCase().includes(q);
      return matchDept && matchQuery;
    });
  }, [bulkOutput, filterText, deptFilter]);

  const handleExportSummaryCsv = () => {
    if (!bulkOutput || !bulkOutput.ok) return;
    exportCsv(`taxlab-bang-luong-hang-loat-${year}-T${month}.csv`, [
      [
        'Mã NV',
        'Phòng ban',
        'Gross',
        'PC thường xuyên',
        'Thưởng',
        'Căn cứ BH',
        'BH NLĐ',
        'Thuế TNCN',
        'Thực nhận Net',
        'Tổng chi phí DN',
        'Cảnh báo',
      ],
      ...bulkOutput.rows.map((r) => [
        r.id,
        r.department,
        r.result.gross,
        r.result.regAllow,
        r.input.bonus,
        r.result.insurance.base,
        r.result.insurance.empTotal,
        r.result.tax,
        r.result.net,
        r.result.cost,
        r.warnings.join('; '),
      ]),
    ]);
    showToast('Đã xuất bảng lương tổng hợp CSV.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
            Tính bảng lương hàng loạt (Bulk Payroll)
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Nhập danh sách nhân sự từ Excel/CSV, phân nhóm chi phí theo phòng ban và xuất phiếu lương hàng loạt.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {bulkOutput && bulkOutput.ok && bulkOutput.rows.length > 0 && (
            <>
              <button
                type="button"
                onClick={handleExportSummaryCsv}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Xuất CSV tổng hợp</span>
              </button>
              <button
                type="button"
                onClick={() => sendBulkToPayslip(filteredRows.length ? filteredRows : bulkOutput.rows)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500"
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Tạo phiếu lương ({filteredRows.length || bulkOutput.rows.length} NV)</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Input Panel */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131c26]">
        <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Năm chính sách</label>
            <select
              value={year}
              onChange={(e) => setYear((Number(e.target.value) === 2025 ? 2025 : 2026) as PolicyYear)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium dark:border-slate-700 dark:bg-slate-900"
            >
              <option value={2026}>2026 (5 bậc)</option>
              <option value={2025}>2025 (7 bậc)</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Tháng</label>
            <select
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium dark:border-slate-700 dark:bg-slate-900"
            >
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i + 1} value={i + 1}>
                  Tháng {i + 1}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Vùng lương tối thiểu</label>
            <select
              value={region}
              onChange={(e) => setRegion(Number(e.target.value) as RegionIndex)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium dark:border-slate-700 dark:bg-slate-900"
            >
              <option value={0}>Vùng I</option>
              <option value={1}>Vùng II</option>
              <option value={2}>Vùng III</option>
              <option value={3}>Vùng IV</option>
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Dữ liệu CSV / TSV (tối đa 500 dòng): Mã, Gross, NPT, Căn cứ BH, Thưởng, PC thường xuyên, Phòng ban
            </label>
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-teal-700 hover:underline dark:text-teal-400">
              <Upload className="h-3.5 w-3.5" />
              <span>Tải tệp .CSV / .TSV</span>
              <input
                type="file"
                accept=".csv,.tsv,.txt"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleFileUpload(f);
                  e.target.value = '';
                }}
              />
            </label>
          </div>
          <textarea
            rows={6}
            spellCheck={false}
            value={bulkInputText}
            onChange={(e) => setBulkInputText(e.target.value)}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              const f = e.dataTransfer.files?.[0];
              if (f) void handleFileUpload(f);
            }}
            className={`font-mono-num w-full rounded-lg border p-3 text-xs leading-relaxed text-slate-900 focus:border-teal-700 focus:outline-none dark:bg-slate-900/70 dark:text-slate-100 ${
              isDragging
                ? 'border-dashed border-teal-600 bg-teal-50/50 dark:bg-teal-950/30'
                : 'border-slate-200 bg-slate-50/60 dark:border-slate-700'
            }`}
          />
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Cột 4 (Căn cứ BH) để trống = tự động lấy Gross + PC thường xuyên. Hỗ trợ dán trực tiếp từ Excel (phân tách Tab) hoặc kéo thả tệp CSV.
          </p>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRun}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500"
          >
            <Calculator className="h-3.5 w-3.5" />
            <span>Tính bảng lương</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setBulkInputText(BULK_SAMPLE_CSV);
              setBulkOutput(runBulkPayroll(BULK_SAMPLE_CSV, year, month, region));
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            <span>Nạp dữ liệu mẫu</span>
          </button>
        </div>

        {bulkOutput && !bulkOutput.ok && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{bulkOutput.errorMessage}</span>
          </div>
        )}
      </section>

      {/* Output Summary & Tables */}
      {bulkOutput && bulkOutput.ok && (
        <>
          {/* Summary KPI Strip */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            {[
              ['Tổng nhân sự', `${bulkOutput.totals.headcount} người`],
              ['Tổng quỹ Gross', fmtMoney(bulkOutput.totals.gross)],
              ['Tổng Thuế TNCN', fmtMoney(bulkOutput.totals.tax)],
              ['Tổng thực nhận Net', fmtMoney(bulkOutput.totals.net)],
              ['Tổng chi phí DN', fmtMoney(bulkOutput.totals.employerCost)],
            ].map(([label, val]) => (
              <div
                key={label}
                className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#131c26]"
              >
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
                <p className="font-mono-num mt-1 text-lg font-bold text-slate-900 dark:text-slate-100">
                  {val}
                </p>
              </div>
            ))}
          </div>

          {/* Department Cost Breakdown */}
          {bulkOutput.departments.length > 0 && (
            <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131c26]">
              <div className="mb-3 flex items-center gap-2">
                <Building2 className="h-4 w-4 text-teal-700 dark:text-teal-400" />
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Tổng hợp chi phí theo phòng ban
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="tnum w-full border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                      <th className="py-2 text-left font-semibold">Phòng ban</th>
                      <th className="py-2 text-right font-semibold">Nhân sự</th>
                      <th className="py-2 text-right font-semibold">Tổng Gross</th>
                      <th className="py-2 text-right font-semibold">BH NLĐ</th>
                      <th className="py-2 text-right font-semibold">Thuế TNCN</th>
                      <th className="py-2 text-right font-semibold">Tổng Net</th>
                      <th className="py-2 text-right font-semibold">Tổng chi phí DN</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                    {bulkOutput.departments.map((dept) => (
                      <tr key={dept.department} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                        <td className="py-2.5 text-left font-semibold text-slate-900 dark:text-slate-100">
                          {dept.department}
                        </td>
                        <td className="font-mono-num py-2.5 text-right">{dept.headcount}</td>
                        <td className="font-mono-num py-2.5 text-right">{fmtNumber(dept.totalGross)}</td>
                        <td className="font-mono-num py-2.5 text-right">{fmtNumber(dept.totalEmpIns)}</td>
                        <td className="font-mono-num py-2.5 text-right">{fmtNumber(dept.totalTax)}</td>
                        <td className="font-mono-num py-2.5 text-right font-semibold text-teal-700 dark:text-teal-400">
                          {fmtNumber(dept.totalNet)}
                        </td>
                        <td className="font-mono-num py-2.5 text-right font-bold text-slate-900 dark:text-slate-100">
                          {fmtNumber(dept.totalEmployerCost)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Detailed Employee Table */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131c26]">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Bảng lương chi tiết nhân sự ({filteredRows.length})
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={deptFilter}
                  onChange={(e) => setDeptFilter(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
                >
                  <option value="ALL">Tất cả phòng ban</option>
                  {bulkOutput.departments.map((d) => (
                    <option key={d.department} value={d.department}>
                      {d.department} ({d.headcount})
                    </option>
                  ))}
                </select>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={filterText}
                    onChange={(e) => setFilterText(e.target.value)}
                    placeholder="Lọc mã NV…"
                    className="rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs focus:border-teal-700 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="tnum w-full border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <th className="py-2 text-left font-semibold">Mã NV</th>
                    <th className="py-2 text-left font-semibold">Phòng ban</th>
                    <th className="py-2 text-right font-semibold">Gross</th>
                    <th className="py-2 text-right font-semibold">BH NLĐ</th>
                    <th className="py-2 text-right font-semibold">Thuế TNCN</th>
                    <th className="py-2 text-right font-semibold">Thực nhận Net</th>
                    <th className="py-2 text-right font-semibold">Chi phí DN</th>
                    <th className="py-2 text-left pl-4 font-semibold">Cảnh báo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  {filteredRows.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                      <td className="font-mono-num py-2.5 text-left font-bold text-slate-900 dark:text-slate-100">
                        {row.id}
                      </td>
                      <td className="py-2.5 text-left text-slate-600 dark:text-slate-300">
                        {row.department}
                      </td>
                      <td className="font-mono-num py-2.5 text-right">{fmtNumber(row.result.gross)}</td>
                      <td className="font-mono-num py-2.5 text-right">{fmtNumber(row.result.insurance.empTotal)}</td>
                      <td className="font-mono-num py-2.5 text-right">{fmtNumber(row.result.tax)}</td>
                      <td className="font-mono-num py-2.5 text-right font-bold text-teal-700 dark:text-teal-400">
                        {fmtNumber(row.result.net)}
                      </td>
                      <td className="font-mono-num py-2.5 text-right font-semibold">
                        {fmtNumber(row.result.cost)}
                      </td>
                      <td className="py-2.5 pl-4 text-left text-[11px] text-amber-700 dark:text-amber-400">
                        {row.warnings.length ? row.warnings.join('; ') : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
};
