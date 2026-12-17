import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { useTaxLab, VIEW_LIST } from '../../context/TaxLabContext';
import { TAX_GLOSSARY } from '../../data/knowledge';

interface CommandAction {
  id: string;
  group: string;
  label: string;
  subtitle: string;
  run: () => void;
}

export const CommandPalette: React.FC = () => {
  const {
    cmdOpen,
    setCmdOpen,
    setActiveView,
    toggleDark,
    toggleBasicMode,
    exportBackupJson,
    copyShareLink,
    openHelp,
    prefs,
  } = useTaxLab();

  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);

  const actions = useMemo<CommandAction[]>(() => {
    const viewActions: CommandAction[] = VIEW_LIST.map((v) => ({
      id: `view-${v.id}`,
      group: 'Điều hướng công cụ',
      label: v.label,
      subtitle: v.group,
      run: () => setActiveView(v.id),
    }));

    const quickActions: CommandAction[] = [
      {
        id: 'act-share',
        group: 'Thao tác nhanh',
        label: 'Chia sẻ kết quả tính lương (Sao chép link)',
        subtitle: 'Tạo URL chứa thông số hiện tại',
        run: () => void copyShareLink(),
      },
      {
        id: 'act-backup',
        group: 'Thao tác nhanh',
        label: 'Xuất sao lưu JSON',
        subtitle: 'Lưu toàn bộ dữ liệu trên máy',
        run: exportBackupJson,
      },
      {
        id: 'act-theme',
        group: 'Thao tác nhanh',
        label: prefs.dark ? 'Chuyển giao diện Sáng' : 'Chuyển giao diện Tối',
        subtitle: 'Light / Dark mode',
        run: toggleDark,
      },
      {
        id: 'act-mode',
        group: 'Thao tác nhanh',
        label: prefs.basic ? 'Bật chế độ Chuyên gia' : 'Bật chế độ Cơ bản',
        subtitle: 'Hiện / ẩn các trường nâng cao',
        run: toggleBasicMode,
      },
      {
        id: 'act-help',
        group: 'Thao tác nhanh',
        label: 'Mở hướng dẫn sử dụng nhanh',
        subtitle: 'Quy trình 5 bước dùng TaxLab VN',
        run: () => openHelp('general'),
      },
    ];

    const glossaryActions: CommandAction[] = TAX_GLOSSARY.map((g, i) => ({
      id: `gloss-${i}`,
      group: 'Từ điển thuế',
      label: g.term,
      subtitle: g.category,
      run: () => setActiveView('policy'),
    }));

    return [...viewActions, ...quickActions, ...glossaryActions];
  }, [setActiveView, copyShareLink, exportBackupJson, toggleDark, toggleBasicMode, openHelp, prefs.dark, prefs.basic]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions.slice(0, 14);
    return actions
      .filter((a) => `${a.label} ${a.subtitle} ${a.group}`.toLowerCase().includes(q))
      .slice(0, 16);
  }, [actions, query]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query, cmdOpen]);

  useEffect(() => {
    if (!cmdOpen) {
      setQuery('');
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCmdOpen(false);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIdx((i) => (filtered.length ? (i + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIdx((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
      } else if (e.key === 'Enter' && filtered[selectedIdx]) {
        e.preventDefault();
        const act = filtered[selectedIdx];
        setCmdOpen(false);
        act.run();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cmdOpen, filtered, selectedIdx, setCmdOpen]);

  if (!cmdOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/50 p-4 pt-20 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Tìm nhanh công cụ và thao tác"
      onClick={(e) => {
        if (e.target === e.currentTarget) setCmdOpen(false);
      }}
    >
      <div className="w-full max-w-xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#131c26]">
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm công cụ, tính năng, thuật ngữ thuế…"
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
          />
          <button
            type="button"
            onClick={() => setCmdOpen(false)}
            aria-label="Đóng"
            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <ul className="max-h-96 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <li className="px-4 py-8 text-center text-sm text-slate-500">
              Không tìm thấy mục phù hợp.
            </li>
          ) : (
            filtered.map((item, idx) => (
              <li key={item.id}>
                <button
                  type="button"
                  onMouseEnter={() => setSelectedIdx(idx)}
                  onClick={() => {
                    setCmdOpen(false);
                    item.run();
                  }}
                  className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                    idx === selectedIdx
                      ? 'bg-teal-50 text-teal-900 dark:bg-teal-950/60 dark:text-teal-200'
                      : 'text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold">{item.label}</div>
                    <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                      {item.group} · {item.subtitle}
                    </div>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 opacity-60" />
                </button>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
};
