import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  FlaskConical,
  Play,
  Search,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import {
  ENGINE_VERSION,
  POLICY_DIFF_2025_2027,
  POLICY_REGISTRY,
  POLICY_UPDATES,
  type PolicyUpdateStatus,
} from '../../policies';
import { runEngineTestSuite, type EngineTestCase } from '../../engine';
import { TAX_CALENDAR_EVENTS, TAX_GLOSSARY } from '../../data/knowledge';

type PolicyTab = 'updates' | 'tests' | 'calendar' | 'glossary';

export const PolicyCenterView: React.FC = () => {
  const [tab, setTab] = useState<PolicyTab>('updates');
  const [statusFilter, setStatusFilter] = useState<'ALL' | PolicyUpdateStatus>('ALL');
  const [glossaryQuery, setGlossaryQuery] = useState('');
  const [testResults, setTestResults] = useState<EngineTestCase[]>(() => runEngineTestSuite());
  const [lastRunAt, setLastRunAt] = useState<string>(() => new Date().toLocaleTimeString('vi-VN'));

  const filteredUpdates = useMemo(
    () =>
      statusFilter === 'ALL'
        ? POLICY_UPDATES
        : POLICY_UPDATES.filter((u) => u.status === statusFilter),
    [statusFilter]
  );

  const filteredGlossary = useMemo(() => {
    const q = glossaryQuery.trim().toLowerCase();
    if (!q) return TAX_GLOSSARY;
    return TAX_GLOSSARY.filter((g) =>
      `${g.term} ${g.category} ${g.definition}`.toLowerCase().includes(q)
    );
  }, [glossaryQuery]);

  const passedCount = testResults.filter((t) => t.passed).length;

  const rerunTests = () => {
    setTestResults(runEngineTestSuite());
    setLastRunAt(new Date().toLocaleTimeString('vi-VN'));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
            Trung tâm Chính sách, Kiểm thử &amp; Kiến thức thuế
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Engine v{ENGINE_VERSION} · Theo dõi văn bản pháp luật, đối chiếu 2025/2026/2027, chạy Regression Test, Lịch thuế và Từ điển thuật ngữ.
          </p>
        </div>

        <div className="inline-flex flex-wrap rounded-lg bg-slate-100 p-1 dark:bg-slate-800/80">
          {(
            [
              ['updates', 'Cập nhật Chính sách'],
              ['tests', `Kiểm thử Công thức (${passedCount}/${testResults.length})`],
              ['calendar', 'Lịch thuế'],
              ['glossary', 'Từ điển thuật ngữ'],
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

      {/* TAB 1: Policy Update Center & 2025/2026 Diff */}
      {tab === 'updates' && (
        <div className="space-y-6">
          {/* 2025 vs 2026 vs 2027 Policy Diff Table */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131c26]">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-teal-700 dark:text-teal-400" />
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Bảng đối chiếu thông số chính sách 2025 – 2026 – 2027
                </h2>
              </div>
              <span className="text-xs text-slate-500">
                {POLICY_REGISTRY[2025].version} → {POLICY_REGISTRY[2026].version} → {POLICY_REGISTRY[2027].version}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="tnum w-full border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <th className="py-2 pr-3 text-left font-semibold">Thông số</th>
                    <th className="py-2 pr-3 text-left font-semibold">Chính sách 2025</th>
                    <th className="py-2 pr-3 text-left font-semibold">Chính sách 2026</th>
                    <th className="py-2 pr-3 text-left font-semibold">Chính sách 2027</th>
                    <th className="py-2 text-left font-semibold">Ghi chú thay đổi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  {POLICY_DIFF_2025_2027.map((row) => (
                    <tr key={row.parameter}>
                      <td className="py-2.5 pr-3 font-semibold text-slate-900 dark:text-slate-100">{row.parameter}</td>
                      <td className="font-mono-num py-2.5 pr-3 text-slate-600 dark:text-slate-400">{row.v2025}</td>
                      <td className="font-mono-num py-2.5 pr-3 font-medium text-slate-800 dark:text-slate-200">{row.v2026}</td>
                      <td className="font-mono-num py-2.5 pr-3 font-semibold text-teal-700 dark:text-teal-400">{row.v2027}</td>
                      <td className="py-2.5 text-slate-500 dark:text-slate-400">{row.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Policy Changelog / Document Tracker */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131c26]">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Theo dõi văn bản pháp luật &amp; Lịch sử thay đổi (Policy Update Center)
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Mọi cập nhật công thức chỉ chuyển sang Published sau khi đối chiếu văn bản gốc và vượt qua toàn bộ Regression Test.
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                {(['ALL', 'Published', 'Reviewed', 'Draft'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                      statusFilter === st
                        ? 'bg-teal-700 text-white dark:bg-teal-600'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {st === 'ALL' ? 'Tất cả' : st}
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {filteredUpdates.map((item) => (
                <article key={item.id} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex flex-wrap items-baseline gap-2 text-xs">
                      <span className="font-mono-num font-bold text-slate-900 dark:text-slate-100">
                        {item.documentCode}
                      </span>
                      <span className="text-slate-300 dark:text-slate-700">·</span>
                      <span
                        className={`font-semibold ${
                          item.status === 'Published'
                            ? 'text-teal-700 dark:text-teal-400'
                            : item.status === 'Draft'
                              ? 'text-amber-700 dark:text-amber-400'
                              : 'text-sky-700 dark:text-sky-400'
                        }`}
                      >
                        {item.status}
                      </span>
                      <span className="text-slate-300 dark:text-slate-700">·</span>
                      <span className="text-slate-500">Ban hành: {item.issuedDate}</span>
                      <span className="text-slate-300 dark:text-slate-700">·</span>
                      <span className="text-slate-500">Hiệu lực: {item.effectiveDate}</span>
                    </div>
                    <a
                      href={item.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline dark:text-teal-400"
                    >
                      <span>Văn bản nguồn</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>

                  <h3 className="mt-1.5 text-sm font-bold text-slate-900 dark:text-slate-100">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {item.summary}
                  </p>
                  <div className="mt-2 grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
                    <div className="rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-900/60">
                      <span className="font-semibold text-slate-700 dark:text-slate-200">Thay đổi so với trước: </span>
                      <span className="text-slate-600 dark:text-slate-400">{item.changesFromPrevious}</span>
                    </div>
                    <div className="rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-900/60">
                      <span className="font-semibold text-slate-700 dark:text-slate-200">Công thức chịu tác động: </span>
                      <span className="text-slate-600 dark:text-slate-400">{item.impactedFormulas.join(' · ')}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: Built-in Unit & Regression Test Suite */}
      {tab === 'tests' && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131c26]">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <FlaskConical className="h-4 w-4 text-teal-700 dark:text-teal-400" />
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Bộ kiểm thử đơn vị &amp; hồi quy (Unit + Regression Test Suite)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Đạt {passedCount}/{testResults.length} test cases · Chạy lúc {lastRunAt} · Kiểm chứng biểu thuế, trần BH 2025–2027, ngưỡng 1 tỷ, giảm 30% TNCN kinh doanh, trần OT, thai sản, thôi việc và giải ngược Net → Gross.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={rerunTests}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800 dark:bg-teal-600"
            >
              <Play className="h-3.5 w-3.5" />
              <span>Chạy lại toàn bộ test</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="tnum w-full border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="py-2 text-left font-semibold">Trạng thái</th>
                  <th className="py-2 text-left font-semibold">Mã &amp; Nhóm</th>
                  <th className="py-2 text-left font-semibold">Kịch bản kiểm thử</th>
                  <th className="py-2 text-left font-semibold">Kỳ vọng</th>
                  <th className="py-2 text-left font-semibold">Kết quả Engine</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {testResults.map((tc) => (
                  <tr key={tc.id}>
                    <td className="py-2.5 pr-3">
                      {tc.passed ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-teal-700 dark:text-teal-400">
                          <CheckCircle2 className="h-4 w-4" />
                          <span>PASS</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-semibold text-red-600 dark:text-red-400">
                          <XCircle className="h-4 w-4" />
                          <span>FAIL</span>
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 pr-3">
                      <div className="font-mono-num font-bold text-slate-900 dark:text-slate-100">{tc.id}</div>
                      <div className="text-[11px] text-slate-500">{tc.group}</div>
                    </td>
                    <td className="py-2.5 pr-3 font-medium text-slate-800 dark:text-slate-200">{tc.name}</td>
                    <td className="font-mono-num py-2.5 pr-3 text-slate-600 dark:text-slate-400">{tc.expected}</td>
                    <td className="font-mono-num py-2.5 font-medium text-slate-900 dark:text-slate-100">{tc.actual}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 3: Tax Calendar */}
      {tab === 'calendar' && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131c26]">
          <div className="mb-4 flex items-center gap-2">
            <CalendarClock className="h-4 w-4 text-teal-700 dark:text-teal-400" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Lịch nghĩa vụ kê khai &amp; quyết toán thuế (Tax Calendar)
            </h2>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {TAX_CALENDAR_EVENTS.map((ev) => (
              <div key={ev.id} className="grid grid-cols-1 gap-2 py-4 first:pt-0 last:pb-0 md:grid-cols-12">
                <div className="md:col-span-3">
                  <div className="text-xs font-bold text-teal-700 dark:text-teal-400">{ev.deadline}</div>
                  <div className="mt-0.5 text-[11px] text-slate-500">
                    {ev.month} · {ev.audience}
                  </div>
                </div>
                <div className="md:col-span-9">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{ev.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {ev.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 4: Tax Glossary */}
      {tab === 'glossary' && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131c26]">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-teal-700 dark:text-teal-400" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Từ điển thuật ngữ Thuế &amp; Bảo hiểm (Tax Glossary)
              </h2>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={glossaryQuery}
                onChange={(e) => setGlossaryQuery(e.target.value)}
                placeholder="Tìm thuật ngữ…"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs focus:border-teal-700 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
          </div>

          <dl className="divide-y divide-slate-200 dark:divide-slate-800">
            {filteredGlossary.map((g) => (
              <div key={g.term} className="py-4 first:pt-0 last:pb-0">
                <dt className="flex flex-wrap items-baseline gap-2">
                  <span className="text-sm font-bold text-slate-900 dark:text-slate-100">{g.term}</span>
                  <span className="text-xs font-medium text-teal-700 dark:text-teal-400">· {g.category}</span>
                </dt>
                <dd className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {g.definition}
                  {g.example && (
                    <div className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="font-semibold">Ví dụ:</span> {g.example}
                    </div>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </div>
  );
};
