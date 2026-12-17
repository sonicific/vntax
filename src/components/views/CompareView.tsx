import React, { useMemo, useState } from 'react';
import {
  BookmarkPlus,
  Download,
  ExternalLink,
  GitCompareArrows,
  History,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { useTaxLab } from '../../context/TaxLabContext';
import {
  calcSalary,
  exportCsv,
  fmtMoney,
  fmtNumber,
  SOLVE_STATUS_META,
  solveSalary,
} from '../../engine';

export const CompareView: React.FC = () => {
  const {
    salaryInput,
    salaryResult,
    scenarios,
    saveScenario,
    deleteScenario,
    addYearComparisonScenarios,
    loadScenarioToSalary,
    history,
    saveToHistory,
    deleteHistoryEntry,
    setSalaryInput,
    setActiveView,
    showToast,
  } = useTaxLab();

  const [tab, setTab] = useState<'scenarios' | 'growth' | 'history'>('scenarios');
  const [annualRaisePct, setAnnualRaisePct] = useState<number>(10);
  const [yearsCount, setYearsCount] = useState<number>(5);

  const solvedScenarios = useMemo(
    () => scenarios.map((sc) => ({ item: sc, result: solveSalary(sc.input) })),
    [scenarios]
  );

  const maxNet = useMemo(
    () => Math.max(1, ...solvedScenarios.map((s) => s.result.net)),
    [solvedScenarios]
  );

  const growthRows = useMemo(() => {
    const startGross = salaryResult.gross;
    let cumulativeNet = 0;
    return Array.from({ length: yearsCount }, (_, idx) => {
      const yearNum = idx + 1;
      const gross = Math.round(startGross * Math.pow(1 + annualRaisePct / 100, idx));
      const res = calcSalary({ ...salaryInput, mode: 'gross', amount: gross }, gross);
      const annualNet = res.net * 12;
      cumulativeNet += annualNet;
      return {
        yearIndex: yearNum,
        calendarYear: salaryInput.year + idx,
        gross,
        net: res.net,
        tax: res.tax,
        empIns: res.insurance.empTotal,
        annualNet,
        cumulativeNet,
      };
    });
  }, [salaryInput, salaryResult.gross, annualRaisePct, yearsCount]);

  const handleExportCompareCsv = () => {
    exportCsv('taxlab-so-sanh-kich-ban.csv', [
      ['Tên kịch bản', 'Kỳ', 'Gross cơ bản', 'BH NLĐ', 'Thuế TNCN', 'Thực nhận Net', 'Chi phí DN'],
      ...solvedScenarios.map(({ item, result }) => [
        item.name,
        `${item.input.month}/${item.input.year}`,
        result.gross,
        result.insurance.empTotal,
        result.tax,
        result.net,
        result.cost,
      ]),
    ]);
    showToast('Đã xuất bảng so sánh kịch bản CSV.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
            So sánh Offer, Mô phỏng tăng lương &amp; Lịch sử
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Quản lý phương án lương, đối chiếu chính sách 2025 vs 2026 và theo dõi lịch sử lương hàng tháng.
          </p>
        </div>

        <div className="inline-flex rounded-lg bg-slate-100 p-1 dark:bg-slate-800/80">
          {(
            [
              ['scenarios', `Kịch bản (${scenarios.length})`],
              ['growth', 'Mô phỏng tăng lương'],
              ['history', `Lịch sử lương (${history.length})`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                tab === id
                  ? 'bg-white text-teal-800 shadow-xs dark:bg-slate-900 dark:text-teal-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: Scenarios */}
      {tab === 'scenarios' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => saveScenario(`Offer Gross ${(salaryResult.gross / 1e6).toFixed(1)}tr (${salaryInput.year})`)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800 dark:bg-teal-600"
            >
              <BookmarkPlus className="h-3.5 w-3.5" />
              <span>Lưu bảng lương hiện tại</span>
            </button>
            <button
              type="button"
              onClick={addYearComparisonScenarios}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-teal-600 hover:text-teal-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <GitCompareArrows className="h-3.5 w-3.5" />
              <span>Thêm đối chiếu 2025 vs 2026</span>
            </button>
            {scenarios.length > 0 && (
              <button
                type="button"
                onClick={handleExportCompareCsv}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Xuất CSV</span>
              </button>
            )}
          </div>

          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131c26]">
            <div className="overflow-x-auto">
              <table className="tnum w-full border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <th className="py-2 text-left font-semibold">Kịch bản</th>
                    <th className="py-2 text-left font-semibold">Kỳ</th>
                    <th className="py-2 text-right font-semibold">Gross</th>
                    <th className="py-2 text-right font-semibold">BH NLĐ</th>
                    <th className="py-2 text-right font-semibold">Thuế TNCN</th>
                    <th className="py-2 text-right font-semibold">Thực nhận Net</th>
                    <th className="py-2 text-right font-semibold">Chi phí DN</th>
                    <th className="py-2 text-left pl-3 font-semibold">Trạng thái</th>
                    <th className="py-2 text-right font-semibold">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  {solvedScenarios.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-8 text-center text-slate-500">
                        Chưa có kịch bản nào. Bấm "Thêm đối chiếu 2025 vs 2026" hoặc "Lưu bảng lương hiện tại" để bắt đầu so sánh.
                      </td>
                    </tr>
                  ) : (
                    solvedScenarios.map(({ item, result }) => (
                      <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                        <td className="py-2.5 text-left font-semibold text-slate-900 dark:text-slate-100">
                          {item.name}
                        </td>
                        <td className="font-mono-num py-2.5 text-left text-slate-500">
                          T{item.input.month}/{item.input.year}
                        </td>
                        <td className="font-mono-num py-2.5 text-right">{fmtNumber(result.gross)}</td>
                        <td className="font-mono-num py-2.5 text-right">{fmtNumber(result.insurance.empTotal)}</td>
                        <td className="font-mono-num py-2.5 text-right">{fmtNumber(result.tax)}</td>
                        <td className="font-mono-num py-2.5 text-right font-bold text-teal-700 dark:text-teal-400">
                          {fmtNumber(result.net)}
                        </td>
                        <td className="font-mono-num py-2.5 text-right">{fmtNumber(result.cost)}</td>
                        <td className="py-2.5 pl-3 text-left text-[11px] text-slate-500">
                          {SOLVE_STATUS_META[result.solveStatus].label}
                        </td>
                        <td className="py-2.5 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => loadScenarioToSalary(item)}
                              title="Mở trong bảng lương"
                              className="rounded border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:border-teal-600 hover:text-teal-700 dark:border-slate-700 dark:text-slate-200"
                            >
                              Mở
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteScenario(item.id)}
                              aria-label="Xóa kịch bản"
                              className="rounded p-1 text-slate-400 hover:text-red-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {solvedScenarios.length > 0 && (
            <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131c26]">
              <h2 className="mb-4 text-sm font-bold text-slate-900 dark:text-slate-100">
                Biểu đồ so sánh thực nhận Net
              </h2>
              <div className="space-y-3.5">
                {solvedScenarios.map(({ item, result }) => (
                  <div key={item.id}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{item.name}</span>
                      <span className="font-mono-num font-bold text-teal-700 dark:text-teal-400">
                        {fmtMoney(result.net)}
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-teal-600 dark:bg-teal-500"
                        style={{ width: `${(Math.max(0, result.net) / maxNet) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* TAB 2: Salary Growth Simulator */}
      {tab === 'growth' && (
        <div className="space-y-5">
          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131c26]">
            <div className="mb-4 flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-teal-700 dark:text-teal-400" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Mô phỏng tăng lương qua các năm (Salary Growth)
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Gross khởi điểm (từ bảng lương hiện tại)
                </p>
                <p className="font-mono-num mt-1 text-lg font-bold text-slate-900 dark:text-slate-100">
                  {fmtMoney(salaryResult.gross)}
                </p>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Tốc độ tăng lương mỗi năm ({annualRaisePct}%)
                </label>
                <input
                  type="range"
                  min={0}
                  max={30}
                  step={1}
                  value={annualRaisePct}
                  onChange={(e) => setAnnualRaisePct(Number(e.target.value))}
                  className="mt-1 accent-teal-700"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Số năm mô phỏng
                </label>
                <select
                  value={yearsCount}
                  onChange={(e) => setYearsCount(Number(e.target.value))}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900"
                >
                  {[3, 5, 7, 10].map((y) => (
                    <option key={y} value={y}>
                      {y} năm
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-5 overflow-x-auto">
              <table className="tnum w-full border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <th className="py-2 text-left font-semibold">Năm</th>
                    <th className="py-2 text-right font-semibold">Gross / tháng</th>
                    <th className="py-2 text-right font-semibold">BH NLĐ / tháng</th>
                    <th className="py-2 text-right font-semibold">Thuế TNCN / tháng</th>
                    <th className="py-2 text-right font-semibold">Net / tháng</th>
                    <th className="py-2 text-right font-semibold">Tổng Net 12 tháng</th>
                    <th className="py-2 text-right font-semibold">Tích lũy Net</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  {growthRows.map((row) => (
                    <tr key={row.yearIndex}>
                      <td className="py-2.5 text-left font-semibold text-slate-900 dark:text-slate-100">
                        Năm {row.yearIndex} ({row.calendarYear})
                      </td>
                      <td className="font-mono-num py-2.5 text-right">{fmtNumber(row.gross)}</td>
                      <td className="font-mono-num py-2.5 text-right">{fmtNumber(row.empIns)}</td>
                      <td className="font-mono-num py-2.5 text-right">{fmtNumber(row.tax)}</td>
                      <td className="font-mono-num py-2.5 text-right font-bold text-teal-700 dark:text-teal-400">
                        {fmtNumber(row.net)}
                      </td>
                      <td className="font-mono-num py-2.5 text-right">{fmtNumber(row.annualNet)}</td>
                      <td className="font-mono-num py-2.5 text-right font-semibold text-slate-900 dark:text-slate-100">
                        {fmtNumber(row.cumulativeNet)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: Salary History */}
      {tab === 'history' && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131c26]">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-teal-700 dark:text-teal-400" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Lịch sử bảng lương đã lưu theo tháng
              </h2>
            </div>
            <button
              type="button"
              onClick={() => saveToHistory()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800"
            >
              <History className="h-3.5 w-3.5" />
              <span>Lưu kỳ lương hiện tại</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="tnum w-full border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="py-2 text-left font-semibold">Kỳ lương</th>
                  <th className="py-2 text-right font-semibold">Gross</th>
                  <th className="py-2 text-right font-semibold">BH NLĐ</th>
                  <th className="py-2 text-right font-semibold">Thuế TNCN</th>
                  <th className="py-2 text-right font-semibold">Thực nhận Net</th>
                  <th className="py-2 text-right font-semibold">Chi phí DN</th>
                  <th className="py-2 text-right font-semibold">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {history.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-500">
                      Chưa có bản ghi lịch sử nào. Lưu bảng lương hàng tháng để theo dõi thu nhập theo thời gian.
                    </td>
                  </tr>
                ) : (
                  history.map((entry) => (
                    <tr key={entry.id}>
                      <td className="py-2.5 text-left font-semibold text-slate-900 dark:text-slate-100">
                        {entry.label}
                      </td>
                      <td className="font-mono-num py-2.5 text-right">{fmtNumber(entry.gross)}</td>
                      <td className="font-mono-num py-2.5 text-right">{fmtNumber(entry.empInsurance)}</td>
                      <td className="font-mono-num py-2.5 text-right">{fmtNumber(entry.tax)}</td>
                      <td className="font-mono-num py-2.5 text-right font-bold text-teal-700 dark:text-teal-400">
                        {fmtNumber(entry.net)}
                      </td>
                      <td className="font-mono-num py-2.5 text-right">{fmtNumber(entry.employerCost)}</td>
                      <td className="py-2.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setSalaryInput(entry.input);
                              setActiveView('salary');
                            }}
                            title="Mở lại"
                            className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:border-teal-600 hover:text-teal-700 dark:border-slate-700 dark:text-slate-200"
                          >
                            <ExternalLink className="h-3 w-3" />
                            <span>Mở</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteHistoryEntry(entry.id)}
                            aria-label="Xóa bản ghi"
                            className="rounded p-1 text-slate-400 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
