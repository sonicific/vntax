import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Copy, FileCheck2 } from 'lucide-react';
import { ENGINE_VERSION } from '../../policies';
import { fmtMoney, type SalaryInput, type SalaryResult } from '../../engine';
import { useTaxLab } from '../../context/TaxLabContext';

interface AuditTrailPanelProps {
  input: SalaryInput;
  result: SalaryResult;
}

export const AuditTrailPanel: React.FC<AuditTrailPanelProps> = ({ input, result }) => {
  const { showToast } = useTaxLab();
  const [expanded, setExpanded] = useState(true);

  const copyReceipt = async () => {
    const lines = [
      'TAXLAB VN — GIẢI TRÌNH CÁCH TÍNH (CALCULATION AUDIT TRAIL)',
      `Mã phép tính: ${result.calculationId}`,
      `Engine: v${ENGINE_VERSION} · Policy: ${result.policy.policyVersion}`,
      `Kỳ áp dụng: Tháng ${String(input.month).padStart(2, '0')}/${input.year}`,
      '',
      ...result.auditTrail.map(
        (step) =>
          `Bước ${step.step}. ${step.title}: ${step.value}\n  Công thức: ${step.formula}\n  Căn cứ: ${step.legalRef}`
      ),
      '',
      `Tổng chi phí doanh nghiệp: ${fmtMoney(result.cost)}`,
      'Ghi chú: Kết quả ước tính để đối chiếu, không thay thế chứng từ quyết toán chính thức.',
    ].join('\n');

    try {
      await navigator.clipboard.writeText(lines);
      showToast('Đã sao chép bảng giải trình 7 bước.');
    } catch {
      showToast('Không thể sao chép clipboard.');
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#131c26]">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <FileCheck2 className="h-4 w-4 text-teal-700 dark:text-teal-400" />
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Giải thích cách tính (Calculation Audit Trail)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Mã {result.calculationId} · Chính sách {result.policy.policyVersion} · Engine {ENGINE_VERSION}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={copyReceipt}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-teal-600 hover:text-teal-700 dark:border-slate-700 dark:text-slate-200 dark:hover:border-teal-500 dark:hover:text-teal-400"
          >
            <Copy className="h-3.5 w-3.5" />
            <span>Sao chép giải trình</span>
          </button>
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200"
          >
            <span>{expanded ? 'Thu gọn' : 'Xem 7 bước'}</span>
            {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-slate-200 px-5 py-4 dark:border-slate-800">
          <ol className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {result.auditTrail.map((item) => (
              <li key={item.step} className="py-3 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono-num text-xs font-semibold text-teal-700 dark:text-teal-400">
                      0{item.step}.
                    </span>
                    <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {item.title}
                    </span>
                  </div>
                  <span className="font-mono-num text-sm font-bold text-slate-900 dark:text-slate-100">
                    {item.value}
                  </span>
                </div>
                <p className="font-mono-num mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.formula}
                </p>
                <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                  <span>{item.detail}</span>
                  <span className="font-medium text-teal-700/90 dark:text-teal-400/90">
                    Căn cứ: {item.legalRef}
                  </span>
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
};
