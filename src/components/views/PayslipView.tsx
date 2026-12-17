import React, { useState } from 'react';
import { Building2, FileText, ImagePlus, Printer, Users, X } from 'lucide-react';
import { useTaxLab } from '../../context/TaxLabContext';
import { fmtMoney, fmtNumber, type SalaryInput, type SalaryResult } from '../../engine';

interface SinglePayslipCardProps {
  companyName: string;
  companyTaxId: string;
  companyAddress: string;
  companyLogo: string | null;
  employeeName: string;
  employeeCode: string;
  department: string;
  position: string;
  bankAccount: string;
  payPeriod: string;
  payDate: string;
  note: string;
  input: SalaryInput;
  result: SalaryResult;
  pageBreakAfter?: boolean;
}

const PayslipDocument: React.FC<SinglePayslipCardProps> = ({
  companyName,
  companyTaxId,
  companyAddress,
  companyLogo,
  employeeName,
  employeeCode,
  department,
  position,
  bankAccount,
  payPeriod,
  payDate,
  note,
  input,
  result,
  pageBreakAfter = false,
}) => {
  const earnings = [
    { label: 'Lương cơ bản (Gross)', amount: result.gross },
    ...(input.regAllow > 0 ? [{ label: 'Phụ cấp thường xuyên (đóng BH)', amount: input.regAllow }] : []),
    ...(input.bonus > 0 ? [{ label: 'Thưởng / Hoa hồng chịu thuế', amount: input.bonus }] : []),
    ...(input.allow > 0 ? [{ label: 'Phụ cấp chịu thuế khác', amount: input.allow }] : []),
    ...(input.exempt > 0 ? [{ label: 'Khoản hỗ trợ / phụ cấp miễn thuế', amount: input.exempt }] : []),
  ];

  const deductions = [
    { label: `BHXH người lao động (${input.si ? input.esi : 0}%)`, amount: result.insurance.esi },
    { label: `BHYT người lao động (${input.hi ? input.ehi : 0}%)`, amount: result.insurance.ehi },
    { label: `BHTN người lao động (${input.ui ? input.eui : 0}%)`, amount: result.insurance.eui },
    { label: 'Thuế Thu nhập cá nhân (TNCN)', amount: result.tax },
    ...(input.unionfee > 0 ? [{ label: 'Đoàn phí công đoàn', amount: input.unionfee }] : []),
    ...(input.othercut > 0 ? [{ label: 'Khấu trừ tiền mặt khác', amount: input.othercut }] : []),
  ];

  const totalDeductions = result.insurance.empTotal + result.tax + result.cut;

  return (
    <article
      className={`print-avoid-break rounded-xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xs sm:p-8 dark:border-slate-700 dark:bg-white dark:text-slate-900 ${
        pageBreakAfter ? 'print-break-after' : ''
      }`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-slate-900 pb-5">
        <div className="flex items-start gap-3.5">
          {companyLogo ? (
            <img
              src={companyLogo}
              alt="Logo công ty"
              className="h-12 w-12 rounded-lg border border-slate-200 object-contain p-1"
            />
          ) : (
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-teal-700 text-lg font-extrabold text-white">
              <Building2 className="h-6 w-6" />
            </div>
          )}
          <div>
            <h2 className="text-base font-extrabold tracking-tight text-slate-900">
              {companyName || 'Tên Doanh nghiệp'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              MST: {companyTaxId || '—'} · {companyAddress || '—'}
            </p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-lg font-extrabold tracking-tight text-teal-800">PHIẾU LƯƠNG</div>
          <div className="text-xs font-semibold text-slate-600">
            Kỳ lương: {payPeriod} · Ngày chi trả: {payDate}
          </div>
          <div className="font-mono-num mt-0.5 text-[11px] text-slate-500">
            Policy {result.policy.policyVersion} · Mã {result.calculationId}
          </div>
        </div>
      </div>

      {/* Employee Info Grid */}
      <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-2 border-b border-slate-200 pb-5 text-xs sm:grid-cols-3">
        <div>
          <span className="text-slate-500">Họ và tên:</span>
          <div className="font-bold text-slate-900">{employeeName}</div>
        </div>
        <div>
          <span className="text-slate-500">Mã nhân viên:</span>
          <div className="font-mono-num font-bold text-slate-900">{employeeCode}</div>
        </div>
        <div>
          <span className="text-slate-500">Phòng ban:</span>
          <div className="font-semibold text-slate-900">{department}</div>
        </div>
        <div>
          <span className="text-slate-500">Chức danh:</span>
          <div className="font-semibold text-slate-900">{position}</div>
        </div>
        <div>
          <span className="text-slate-500">Tài khoản nhận lương:</span>
          <div className="font-mono-num font-semibold text-slate-900">{bankAccount}</div>
        </div>
        <div>
          <span className="text-slate-500">Người phụ thuộc đăng ký:</span>
          <div className="font-mono-num font-semibold text-slate-900">
            {input.deps} người ({fmtMoney(result.family)} gia cảnh)
          </div>
        </div>
      </div>

      {/* Earnings & Deductions Columns */}
      <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div>
          <h3 className="mb-2 border-b border-slate-200 pb-1.5 text-xs font-bold text-teal-800">
            I. CÁC KHOẢN THU NHẬP (GROSS)
          </h3>
          <table className="tnum w-full text-xs">
            <tbody className="divide-y divide-slate-100">
              {earnings.map((e) => (
                <tr key={e.label}>
                  <td className="py-1.5 text-slate-700">{e.label}</td>
                  <td className="font-mono-num py-1.5 text-right font-semibold text-slate-900">
                    {fmtNumber(e.amount)} ₫
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-slate-300 font-bold">
                <td className="py-2 text-slate-900">Tổng thu nhập tiền mặt</td>
                <td className="font-mono-num py-2 text-right text-slate-900">{fmtMoney(result.cash)}</td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div>
          <h3 className="mb-2 border-b border-slate-200 pb-1.5 text-xs font-bold text-slate-800">
            II. CÁC KHOẢN KHẤU TRỪ
          </h3>
          <table className="tnum w-full text-xs">
            <tbody className="divide-y divide-slate-100">
              {deductions.map((d) => (
                <tr key={d.label}>
                  <td className="py-1.5 text-slate-700">{d.label}</td>
                  <td className="font-mono-num py-1.5 text-right font-semibold text-slate-900">
                    {fmtNumber(d.amount)} ₫
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-slate-300 font-bold">
                <td className="py-2 text-slate-900">Tổng khấu trừ</td>
                <td className="font-mono-num py-2 text-right text-red-700">
                  −{fmtMoney(totalDeductions)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Net Summary Strip */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-teal-200 bg-teal-50/70 px-5 py-4">
        <div>
          <div className="text-xs font-bold text-teal-900">SỐ TIỀN THỰC LĨNH (NET PAY)</div>
          <div className="mt-0.5 text-[11px] text-teal-800/80">
            Căn cứ BH: {fmtMoney(result.insurance.base)} · Thu nhập tính thuế: {fmtMoney(result.taxableBase)}
          </div>
        </div>
        <div className="font-mono-num text-2xl font-extrabold text-teal-900">
          {fmtMoney(result.net)}
        </div>
      </div>

      {/* Employer Info Summary */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
        <span>
          Phần đóng góp của Doanh nghiệp (không trừ lương NV): BHXH {fmtMoney(result.insurance.rsi)} · BHYT{' '}
          {fmtMoney(result.insurance.rhi)} · BHTN {fmtMoney(result.insurance.rui)} · TNLĐ{' '}
          {fmtMoney(result.insurance.racc)} · KPCĐ {fmtMoney(result.insurance.runion)}
        </span>
        <span className="font-mono-num font-semibold text-slate-700">
          Tổng chi phí DN: {fmtMoney(result.cost)}
        </span>
      </div>

      {/* Footer Note & Signatures */}
      {note && <p className="mt-4 text-[11px] italic text-slate-500">{note}</p>}

      <div className="mt-6 grid grid-cols-3 gap-4 border-t border-slate-200 pt-5 text-center text-xs text-slate-700">
        <div>
          <div className="font-bold">Người lập bảng</div>
          <div className="mt-10 text-[11px] text-slate-400">(Ký, ghi rõ họ tên)</div>
        </div>
        <div>
          <div className="font-bold">Kế toán trưởng / Nhân sự</div>
          <div className="mt-10 text-[11px] text-slate-400">(Ký, đóng dấu)</div>
        </div>
        <div>
          <div className="font-bold">Người nhận lương</div>
          <div className="mt-10 text-[11px] text-slate-400">(Xác nhận đã nhận đủ)</div>
        </div>
      </div>
    </article>
  );
};

export const PayslipView: React.FC = () => {
  const {
    salaryInput,
    salaryResult,
    payslipMeta,
    setPayslipMeta,
    selectedBulkPayslipRows,
    clearBulkPayslipSelection,
    bulkOutput,
    sendBulkToPayslip,
  } = useTaxLab();

  const [companyLogo, setCompanyLogo] = useState<string | null>(null);
  const [printAllBatch, setPrintAllBatch] = useState(false);
  const [activeBatchIdx, setActiveBatchIdx] = useState(0);

  const isBatchMode = selectedBulkPayslipRows.length > 0;

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || file.size > 1_000_000) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setCompanyLogo(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const updateMeta = (key: keyof typeof payslipMeta, value: string) => {
    setPayslipMeta((prev) => ({ ...prev, [key]: value }));
  };

  const currentBatchRow = isBatchMode
    ? selectedBulkPayslipRows[Math.min(activeBatchIdx, selectedBulkPayslipRows.length - 1)]
    : null;

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
            Tạo phiếu lương chuyên nghiệp (Payslip Generator)
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Tạo phiếu lương từng nhân viên hoặc xuất PDF hàng loạt từ Bảng lương hàng loạt.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {bulkOutput && bulkOutput.rows.length > 0 && !isBatchMode && (
            <button
              type="button"
              onClick={() => sendBulkToPayslip(bulkOutput.rows)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-teal-600 hover:text-teal-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <Users className="h-3.5 w-3.5" />
              <span>Nạp {bulkOutput.rows.length} NV từ Bảng lương hàng loạt</span>
            </button>
          )}
          {isBatchMode && (
            <button
              type="button"
              onClick={clearBulkPayslipSelection}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Quay lại phiếu lương đơn lẻ</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>{isBatchMode && printAllBatch ? `In tất cả (${selectedBulkPayslipRows.length} phiếu)` : 'Xuất PDF / In phiếu lương'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left Config Form */}
        <section className="no-print space-y-5 rounded-xl border border-slate-200 bg-white p-5 xl:col-span-4 dark:border-slate-800 dark:bg-[#131c26]">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Thông tin doanh nghiệp &amp; nhân sự
            </h2>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-teal-600 hover:text-teal-700 dark:border-slate-700 dark:text-slate-200">
              <ImagePlus className="h-3.5 w-3.5" />
              <span>{companyLogo ? 'Đổi logo' : 'Tải logo'}</span>
              <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
            </label>
          </div>

          {companyLogo && (
            <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900">
              <span className="text-slate-600 dark:text-slate-300">Đã tải logo doanh nghiệp</span>
              <button
                type="button"
                onClick={() => setCompanyLogo(null)}
                className="text-slate-400 hover:text-red-600"
                aria-label="Xóa logo"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3">
            {(
              [
                ['companyName', 'Tên công ty'],
                ['companyTaxId', 'Mã số thuế công ty'],
                ['companyAddress', 'Địa chỉ công ty'],
                ['payPeriod', 'Kỳ lương'],
                ['payDate', 'Ngày chi trả'],
              ] as const
            ).map(([k, label]) => (
              <div key={k} className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">{label}</label>
                <input
                  type="text"
                  value={payslipMeta[k]}
                  onChange={(e) => updateMeta(k, e.target.value)}
                  className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-medium text-slate-900 focus:border-teal-700 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100"
                />
              </div>
            ))}

            {!isBatchMode && (
              <>
                <div className="my-1 border-t border-slate-200 dark:border-slate-800" />
                {(
                  [
                    ['employeeName', 'Họ tên nhân viên'],
                    ['employeeCode', 'Mã nhân viên'],
                    ['department', 'Phòng ban'],
                    ['position', 'Chức danh'],
                    ['bankAccount', 'Số tài khoản ngân hàng'],
                  ] as const
                ).map(([k, label]) => (
                  <div key={k} className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">{label}</label>
                    <input
                      type="text"
                      value={payslipMeta[k]}
                      onChange={(e) => updateMeta(k, e.target.value)}
                      className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-medium text-slate-900 focus:border-teal-700 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100"
                    />
                  </div>
                ))}
              </>
            )}

            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                Ghi chú cuối phiếu lương
              </label>
              <textarea
                rows={3}
                value={payslipMeta.note}
                onChange={(e) => updateMeta('note', e.target.value)}
                className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-900 focus:border-teal-700 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100"
              />
            </div>
          </div>

          {isBatchMode && (
            <div className="space-y-3 border-t border-slate-200 pt-4 dark:border-slate-800">
              <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                Chế độ hàng loạt ({selectedBulkPayslipRows.length} phiếu)
              </div>
              <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={printAllBatch}
                  onChange={(e) => setPrintAllBatch(e.target.checked)}
                  className="h-4 w-4 rounded accent-teal-700"
                />
                <span>Hiển thị &amp; in toàn bộ {selectedBulkPayslipRows.length} phiếu lương cùng lúc (mỗi phiếu 1 trang A4)</span>
              </label>

              {!printAllBatch && (
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                    Xem trước nhân sự
                  </label>
                  <select
                    value={activeBatchIdx}
                    onChange={(e) => setActiveBatchIdx(Number(e.target.value))}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
                  >
                    {selectedBulkPayslipRows.map((r, i) => (
                      <option key={r.id} value={i}>
                        {r.id} · {r.department} · Net {fmtMoney(r.result.net)}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Right Preview Area */}
        <div className="space-y-6 xl:col-span-8">
          {isBatchMode && printAllBatch ? (
            selectedBulkPayslipRows.map((row, idx) => (
              <PayslipDocument
                key={row.id}
                companyName={payslipMeta.companyName}
                companyTaxId={payslipMeta.companyTaxId}
                companyAddress={payslipMeta.companyAddress}
                companyLogo={companyLogo}
                employeeName={`Nhân sự ${row.id}`}
                employeeCode={row.id}
                department={row.department}
                position="Nhân viên chính thức"
                bankAccount="Theo danh sách chuyển khoản ngân hàng"
                payPeriod={`Tháng ${row.input.month}/${row.input.year}`}
                payDate={payslipMeta.payDate}
                note={payslipMeta.note}
                input={row.input}
                result={row.result}
                pageBreakAfter={idx < selectedBulkPayslipRows.length - 1}
              />
            ))
          ) : isBatchMode && currentBatchRow ? (
            <PayslipDocument
              companyName={payslipMeta.companyName}
              companyTaxId={payslipMeta.companyTaxId}
              companyAddress={payslipMeta.companyAddress}
              companyLogo={companyLogo}
              employeeName={`Nhân sự ${currentBatchRow.id}`}
              employeeCode={currentBatchRow.id}
              department={currentBatchRow.department}
              position="Nhân viên chính thức"
              bankAccount="Theo danh sách chuyển khoản ngân hàng"
              payPeriod={`Tháng ${currentBatchRow.input.month}/${currentBatchRow.input.year}`}
              payDate={payslipMeta.payDate}
              note={payslipMeta.note}
              input={currentBatchRow.input}
              result={currentBatchRow.result}
            />
          ) : (
            <PayslipDocument
              companyName={payslipMeta.companyName}
              companyTaxId={payslipMeta.companyTaxId}
              companyAddress={payslipMeta.companyAddress}
              companyLogo={companyLogo}
              employeeName={payslipMeta.employeeName}
              employeeCode={payslipMeta.employeeCode}
              department={payslipMeta.department}
              position={payslipMeta.position}
              bankAccount={payslipMeta.bankAccount}
              payPeriod={payslipMeta.payPeriod || `Tháng ${salaryInput.month}/${salaryInput.year}`}
              payDate={payslipMeta.payDate}
              note={payslipMeta.note}
              input={salaryInput}
              result={salaryResult}
            />
          )}
        </div>
      </div>
    </div>
  );
};
