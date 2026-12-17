import React, { useEffect, useRef, useState } from 'react';
import {
  Download,
  HelpCircle,
  Menu,
  Moon,
  MoreHorizontal,
  Printer,
  Redo2,
  Search,
  Share2,
  Sun,
  Trash2,
  Undo2,
  Upload,
} from 'lucide-react';
import { useTaxLab, VIEW_LIST } from '../../context/TaxLabContext';
import { BrandLogoMark } from '../common/BrandLogo';

interface TopBarProps {
  onOpenMobileMenu: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onOpenMobileMenu }) => {
  const {
    activeView,
    setActiveView,
    prefs,
    toggleDark,
    canUndo,
    canRedo,
    undo,
    redo,
    setCmdOpen,
    exportBackupJson,
    importBackupJson,
    clearAllData,
    copyShareLink,
    openHelp,
  } = useTaxLab();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const mobileMenuRef = useRef<HTMLDivElement | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [mobileToolsOpen, setMobileToolsOpen] = useState(false);

  const currentMeta = VIEW_LIST.find((v) => v.id === activeView) ?? VIEW_LIST[0];

  useEffect(() => {
    if (!mobileToolsOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(e.target as Node)) {
        setMobileToolsOpen(false);
        setConfirmClear(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileToolsOpen(false);
        setConfirmClear(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, [mobileToolsOpen]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2_000_000) return;
    const text = await file.text();
    importBackupJson(text);
    e.target.value = '';
  };

  return (
    <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-2 border-b border-slate-200 bg-white/90 px-3 backdrop-blur-md sm:gap-4 sm:px-4 lg:px-6 dark:border-slate-800 dark:bg-[#0f1721]/90">
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-2.5">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Mở danh mục"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 lg:hidden dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <Menu className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => setActiveView('salary')}
          aria-label="TaxLab VN"
          className="hidden shrink-0 items-center rounded-[10px] shadow-[0_3px_10px_rgba(15,122,102,0.24)] sm:inline-flex lg:hidden"
        >
          <BrandLogoMark size={32} />
        </button>

        <div className="flex min-w-0 items-center gap-2 text-sm">
          <span className="hidden text-slate-400 md:inline dark:text-slate-500">
            {currentMeta.group}
          </span>
          <span className="hidden text-slate-300 md:inline dark:text-slate-700">/</span>
          <span className="truncate font-bold text-slate-900 dark:text-slate-100">
            {currentMeta.label}
          </span>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={handleFileChange}
      />

      <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
        <button
          type="button"
          onClick={() => setCmdOpen(true)}
          className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-500 transition-colors hover:border-slate-300 hover:text-slate-800 lg:inline-flex dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
        >
          <Search className="h-3.5 w-3.5" />
          <span>Tìm nhanh…</span>
          <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 dark:border-slate-700 dark:bg-slate-800">
            Ctrl K
          </kbd>
        </button>

        {/* Desktop & tablet inline utility actions */}
        <div className="hidden items-center gap-1 md:flex">
          <button
            type="button"
            onClick={undo}
            disabled={!canUndo}
            title="Hoàn tác (Ctrl+Z)"
            aria-label="Hoàn tác"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:opacity-35 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={redo}
            disabled={!canRedo}
            title="Làm lại (Ctrl+Y)"
            aria-label="Làm lại"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:opacity-35 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <Redo2 className="h-4 w-4" />
          </button>

          <div className="mx-1 h-4 w-px bg-slate-200 dark:bg-slate-800" />

          <button
            type="button"
            onClick={exportBackupJson}
            title="Xuất sao lưu JSON"
            aria-label="Xuất sao lưu JSON"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <Download className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="Nhập tệp sao lưu JSON"
            aria-label="Nhập tệp sao lưu JSON"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <Upload className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => openHelp('general')}
            title="Hướng dẫn sử dụng"
            aria-label="Hướng dẫn sử dụng"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <HelpCircle className="h-4 w-4" />
          </button>

          {confirmClear ? (
            <div className="flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2 py-1 text-xs dark:border-red-900 dark:bg-red-950/50">
              <button
                type="button"
                onClick={() => {
                  clearAllData();
                  setConfirmClear(false);
                }}
                className="font-semibold text-red-700 hover:underline dark:text-red-300"
              >
                Xác nhận xóa
              </button>
              <span className="text-slate-400">·</span>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="text-slate-600 hover:underline dark:text-slate-300"
              >
                Hủy
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              title="Xóa dữ liệu cục bộ"
              aria-label="Xóa dữ liệu cục bộ"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Always-accessible compact actions */}
        <button
          type="button"
          onClick={() => void copyShareLink()}
          title="Sao chép liên kết chia sẻ phép tính"
          aria-label="Chia sẻ kết quả"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
        >
          <Share2 className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={toggleDark}
          title={prefs.dark ? 'Chuyển giao diện Sáng' : 'Chuyển giao diện Tối'}
          aria-label="Đổi giao diện Sáng/Tối"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
        >
          {prefs.dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        {/* Mobile overflow tools dropdown (< md) prevents button overlap */}
        <div ref={mobileMenuRef} className="relative md:hidden">
          <button
            type="button"
            onClick={() => setMobileToolsOpen((o) => !o)}
            aria-label="Công cụ khác"
            aria-expanded={mobileToolsOpen}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>

          {mobileToolsOpen && (
            <div className="absolute right-0 top-full z-50 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-900/15 dark:border-slate-700 dark:bg-[#131e2b]">
              <button
                type="button"
                onClick={() => {
                  setCmdOpen(true);
                  setMobileToolsOpen(false);
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Search className="h-3.5 w-3.5 text-slate-400" />
                Tìm nhanh
              </button>
              <button
                type="button"
                disabled={!canUndo}
                onClick={() => {
                  undo();
                  setMobileToolsOpen(false);
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Undo2 className="h-3.5 w-3.5 text-slate-400" />
                Hoàn tác
              </button>
              <button
                type="button"
                disabled={!canRedo}
                onClick={() => {
                  redo();
                  setMobileToolsOpen(false);
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Redo2 className="h-3.5 w-3.5 text-slate-400" />
                Làm lại
              </button>
              <div className="my-1 h-px bg-slate-100 dark:bg-slate-800" />
              <button
                type="button"
                onClick={() => {
                  exportBackupJson();
                  setMobileToolsOpen(false);
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Download className="h-3.5 w-3.5 text-slate-400" />
                Xuất sao lưu JSON
              </button>
              <button
                type="button"
                onClick={() => {
                  fileInputRef.current?.click();
                  setMobileToolsOpen(false);
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Upload className="h-3.5 w-3.5 text-slate-400" />
                Nhập sao lưu JSON
              </button>
              <button
                type="button"
                onClick={() => {
                  openHelp('general');
                  setMobileToolsOpen(false);
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <HelpCircle className="h-3.5 w-3.5 text-slate-400" />
                Hướng dẫn sử dụng
              </button>
              <div className="my-1 h-px bg-slate-100 dark:bg-slate-800" />
              {confirmClear ? (
                <div className="flex items-center justify-between gap-2 rounded-lg bg-red-50 px-2.5 py-2 text-xs dark:bg-red-950/50">
                  <button
                    type="button"
                    onClick={() => {
                      clearAllData();
                      setConfirmClear(false);
                      setMobileToolsOpen(false);
                    }}
                    className="font-semibold text-red-700 dark:text-red-300"
                  >
                    Xác nhận xóa
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="text-slate-600 dark:text-slate-300"
                  >
                    Hủy
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Xóa dữ liệu cục bộ
                </button>
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          aria-label="In hoặc xuất PDF"
          className="ml-0.5 inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-2.5 py-1.5 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-teal-800 sm:ml-1 sm:px-3 dark:bg-teal-600 dark:hover:bg-teal-500"
        >
          <Printer className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">In / PDF</span>
        </button>
      </div>
    </header>
  );
};
