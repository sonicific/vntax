import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, FileCheck, UserPlus, XCircle } from 'lucide-react';
import { useTaxLab } from '../../context/TaxLabContext';
import {
  checkDependentEligibility,
  fmtMoney,
  type DependentCheckInput,
  type DependentRelation,
} from '../../engine';
import type { PolicyYear } from '../../policies';
import { MoneyInput } from '../common/MoneyInput';

const RELATIONS: Array<{ value: DependentRelation; label: string }> = [
  { value: 'child_under_18', label: 'Con đẻ / con nuôi dưới 18 tuổi' },
  { value: 'child_student', label: 'Con ≥ 18 tuổi đang học ĐH, CĐ, trung cấp, học nghề' },
  { value: 'child_disabled', label: 'Con ≥ 18 tuổi bị khuyết tật, không có khả năng lao động' },
  { value: 'spouse', label: 'Vợ hoặc Chồng' },
  { value: 'parent', label: 'Cha đẻ, mẹ đẻ, cha/mẹ vợ hoặc chồng' },
  { value: 'other_relative', label: 'Người thân khác không nơi nương tựa (ông/bà, anh/chị/em...)' },
];

export const DependentView: React.FC = () => {
  const { salaryInput, setSalaryInput, setActiveView, showToast } = useTaxLab();

  const [input, setInput] = useState<DependentCheckInput>({
    year: salaryInput.year,
    relation: 'parent',
    age: 64,
    gender: 'female',
    inWorkingAge: false,
    unableToWork: false,
    isStudent: false,
    monthlyAvgIncome: 2_000_000,
    directSupport: true,
    registeredBeforeDeadline: true,
    monthsClaimed: 12,
  });

  const result = useMemo(() => checkDependentEligibility(input), [input]);

  const handleApplyToSalary = () => {
    setSalaryInput((prev) => ({
      ...prev,
      year: input.year,
      deps: Math.min(100, prev.deps + 1),
    }));
    setActiveView('salary');
    showToast(`Đã tăng thêm +1 người phụ thuộc vào bảng lương năm ${input.year}.`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
          Kiểm tra điều kiện người phụ thuộc
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Đánh giá nhanh điều kiện theo quan hệ, độ tuổi, khả năng lao động, ngưỡng thu nhập (TT 87/2026) và hồ sơ chứng minh.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Form */}
        <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 xl:col-span-5 dark:border-slate-800 dark:bg-[#131c26]">
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Thông tin người dự kiến đăng ký NPT
          </h2>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Năm tính thuế
              </label>
              <select
                value={input.year}
                onChange={(e) =>
                  setInput((p) => ({
                    ...p,
                    year: (Number(e.target.value) === 2025 ? 2025 : 2026) as PolicyYear,
                  }))
                }
                className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm font-medium dark:border-slate-700 dark:bg-slate-900"
              >
                <option value={2026}>2026 (giảm 6,2tr · TN ≤ 3tr)</option>
                <option value={2025}>2025 (giảm 4,4tr · TN ≤ 1tr)</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Số tháng dự kiến giảm trừ
              </label>
              <input
                type="number"
                min={1}
                max={12}
                value={input.monthsClaimed}
                onChange={(e) =>
                  setInput((p) => ({
                    ...p,
                    monthsClaimed: Math.max(1, Math.min(12, Math.floor(Number(e.target.value) || 1))),
                  }))
                }
                className="tnum rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm font-medium dark:border-slate-700 dark:bg-slate-900"
              />
            </div>

            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Mối quan hệ với người nộp thuế
              </label>
              <select
                value={input.relation}
                onChange={(e) => {
                  const rel = e.target.value as DependentRelation;
                  setInput((p) => ({
                    ...p,
                    relation: rel,
                    age: rel === 'child_under_18' ? 10 : rel === 'child_student' ? 20 : p.age,
                    isStudent: rel === 'child_student',
                    unableToWork: rel === 'child_disabled',
                    inWorkingAge: rel === 'spouse',
                  }));
                }}
                className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm font-medium dark:border-slate-700 dark:bg-slate-900"
              >
                {RELATIONS.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Tuổi hiện tại</label>
              <input
                type="number"
                min={0}
                max={120}
                value={input.age}
                onChange={(e) => {
                  const age = Math.max(0, Math.min(120, Math.floor(Number(e.target.value) || 0)));
                  const retireAge = input.gender === 'male' ? 62 : 57;
                  setInput((p) => ({
                    ...p,
                    age,
                    inWorkingAge: age >= 18 && age < retireAge,
                  }));
                }}
                className="tnum rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm font-medium dark:border-slate-700 dark:bg-slate-900"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Giới tính</label>
              <select
                value={input.gender}
                onChange={(e) => {
                  const gender = e.target.value === 'male' ? 'male' : 'female';
                  const retireAge = gender === 'male' ? 62 : 57;
                  setInput((p) => ({
                    ...p,
                    gender,
                    inWorkingAge: p.age >= 18 && p.age < retireAge,
                  }));
                }}
                className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm font-medium dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="female">Nữ</option>
                <option value="male">Nam</option>
              </select>
            </div>

            {input.relation !== 'child_under_18' && input.relation !== 'child_disabled' && (
              <MoneyInput
                className="sm:col-span-2"
                label="Thu nhập bình quân tháng từ mọi nguồn"
                value={input.monthlyAvgIncome}
                onChange={(v) => setInput((p) => ({ ...p, monthlyAvgIncome: v }))}
                hint={`Ngưỡng tối đa năm ${input.year}: ${fmtMoney(result.incomeCap)}/tháng.`}
              />
            )}

            <div className="space-y-2.5 pt-1 sm:col-span-2">
              {input.relation === 'child_student' && (
                <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={input.isStudent}
                    onChange={(e) => setInput((p) => ({ ...p, isStudent: e.target.checked }))}
                    className="h-4 w-4 rounded accent-teal-700"
                  />
                  <span>Đang theo học ĐH / CĐ / Trung học chuyên nghiệp / Học nghề</span>
                </label>
              )}

              {(input.relation === 'spouse' ||
                input.relation === 'parent' ||
                input.relation === 'other_relative') && (
                <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={input.inWorkingAge}
                    onChange={(e) => setInput((p) => ({ ...p, inWorkingAge: e.target.checked }))}
                    className="h-4 w-4 rounded accent-teal-700"
                  />
                  <span>Đang nằm trong độ tuổi lao động theo quy định</span>
                </label>
              )}

              {input.relation !== 'child_under_18' && (
                <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={input.unableToWork}
                    onChange={(e) => setInput((p) => ({ ...p, unableToWork: e.target.checked }))}
                    className="h-4 w-4 rounded accent-teal-700"
                  />
                  <span>Bị khuyết tật, không có khả năng lao động (có giấy xác nhận)</span>
                </label>
              )}

              {input.relation === 'other_relative' && (
                <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={input.directSupport}
                    onChange={(e) => setInput((p) => ({ ...p, directSupport: e.target.checked }))}
                    className="h-4 w-4 rounded accent-teal-700"
                  />
                  <span>Không nơi nương tựa và người nộp thuế đang trực tiếp nuôi dưỡng</span>
                </label>
              )}

              <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={input.registeredBeforeDeadline}
                  onChange={(e) => setInput((p) => ({ ...p, registeredBeforeDeadline: e.target.checked }))}
                  className="h-4 w-4 rounded accent-teal-700"
                />
                <span>Đã / sẽ đăng ký NPT đúng hạn và không trùng với người nộp thuế khác</span>
              </label>
            </div>
          </div>
        </section>

        {/* Verdict & Document Checklist */}
        <div className="space-y-5 xl:col-span-7">
          <section
            className={`rounded-xl border p-6 ${
              result.eligible
                ? 'border-teal-200 bg-teal-50/70 dark:border-teal-900 dark:bg-teal-950/30'
                : 'border-red-200 bg-red-50/70 dark:border-red-900 dark:bg-red-950/30'
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                {result.eligible ? (
                  <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-teal-700 dark:text-teal-400" />
                ) : (
                  <XCircle className="mt-0.5 h-6 w-6 shrink-0 text-red-600 dark:text-red-400" />
                )}
                <div>
                  <h2
                    className={`text-lg font-extrabold ${
                      result.eligible
                        ? 'text-teal-900 dark:text-teal-200'
                        : 'text-red-800 dark:text-red-300'
                    }`}
                  >
                    {result.statusLabel}
                  </h2>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                    Mức giảm trừ hàng tháng:{' '}
                    <span className="font-mono-num font-bold">{fmtMoney(result.monthlyDeduction)}</span> · Cả năm ({input.monthsClaimed} tháng):{' '}
                    <span className="font-mono-num font-bold">{fmtMoney(result.annualDeduction)}</span>
                  </p>
                </div>
              </div>

              {result.eligible && (
                <button
                  type="button"
                  onClick={handleApplyToSalary}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800 dark:bg-teal-600"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>+1 NPT vào bảng lương</span>
                </button>
              )}
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131c26]">
            <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-slate-100">
              Kết quả đối chiếu từng tiêu chí
            </h3>
            <ul className="space-y-2 text-xs">
              {result.passedCriteria.map((c, i) => (
                <li key={`p-${i}`} className="flex items-start gap-2 text-slate-700 dark:text-slate-300">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" />
                  <span>{c}</span>
                </li>
              ))}
              {result.failedCriteria.map((c, i) => (
                <li key={`f-${i}`} className="flex items-start gap-2 font-medium text-red-700 dark:text-red-400">
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131c26]">
            <div className="mb-3 flex items-center gap-2">
              <FileCheck className="h-4 w-4 text-teal-700 dark:text-teal-400" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Hồ sơ chứng minh người phụ thuộc cần chuẩn bị
              </h3>
            </div>
            <ul className="list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              {result.requiredDocuments.map((doc, idx) => (
                <li key={idx}>{doc}</li>
              ))}
            </ul>
          </section>

          {result.warnings.length > 0 && (
            <section className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
              <div className="mb-1 flex items-center gap-1.5 font-bold">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                <span>Lưu ý pháp lý</span>
              </div>
              <ul className="list-disc space-y-1 pl-4">
                {result.warnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
