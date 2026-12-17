import React, { useEffect } from 'react';
import { BookOpen, ExternalLink, X } from 'lucide-react';
import { useTaxLab } from '../../context/TaxLabContext';
import { HELP_DATA, HELP_SOURCES } from '../../data/helpData';

export const HelpModal: React.FC = () => {
  const { helpKey, closeHelp, setActiveView } = useTaxLab();

  useEffect(() => {
    if (!helpKey) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeHelp();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [helpKey, closeHelp]);

  if (!helpKey) return null;

  const entry = HELP_DATA[helpKey] ?? HELP_DATA.general;
  const source = entry.sourceKey ? HELP_SOURCES[entry.sourceKey] : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="help-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeHelp();
      }}
    >
      <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-[#131c26]">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div>
            <p className="text-xs font-medium text-teal-700 dark:text-teal-400">
              Giải thích theo ngữ cảnh
            </p>
            <h2
              id="help-modal-title"
              className="mt-0.5 text-base font-bold text-slate-900 dark:text-slate-100"
            >
              {entry.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeHelp}
            aria-label="Đóng hộp thoại trợ giúp"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 px-5 py-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <p className="whitespace-pre-line">{entry.body}</p>
          {entry.example && (
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300">
              <span className="font-semibold text-slate-900 dark:text-slate-100">Ví dụ / Lưu ý: </span>
              {entry.example}
            </div>
          )}
          {source && (
            <a
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:underline dark:text-teal-400"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Căn cứ: {source.title}</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-5 py-3 dark:border-slate-800">
          <button
            type="button"
            onClick={() => {
              closeHelp();
              setActiveView('policy');
            }}
            className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Mở Trung tâm Chính sách
          </button>
          <button
            type="button"
            onClick={closeHelp}
            className="rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500"
          >
            Đã hiểu
          </button>
        </div>
      </div>
    </div>
  );
};
