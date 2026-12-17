import React from 'react';
import {
  BookOpenCheck,
  Calculator,
  CalendarRange,
  FileSpreadsheet,
  FileText,
  GitCompareArrows,
  HeartHandshake,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useTaxLab, type AppViewId } from '../../context/TaxLabContext';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavGroup {
  title: string;
  items: Array<{ id: AppViewId; label: string; icon: React.ComponentType<{ className?: string }> }>;
}

const NAV_GROUPS: NavGroup[] = [
  {
    title: 'Lương & Bảng lương',
    items: [
      { id: 'salary', label: 'Lương & Thuế TNCN', icon: Calculator },
      { id: 'payslip', label: 'Tạo phiếu lương', icon: FileText },
      { id: 'bulk', label: 'Bảng lương hàng loạt', icon: FileSpreadsheet },
      { id: 'compare', label: 'So sánh & Lịch sử', icon: GitCompareArrows },
    ],
  },
  {
    title: 'Thuế & Giảm trừ',
    items: [
      { id: 'annual', label: 'Quyết toán & Hoàn thuế', icon: CalendarRange },
      { id: 'dependent', label: 'Kiểm tra người phụ thuộc', icon: Users },
      { id: 'other', label: 'Thuế thu nhập khác', icon: Wallet },
    ],
  },
  {
    title: 'Bảo hiểm & Quyền lợi',
    items: [{ id: 'benefits', label: 'BHXH & Quyền lợi LĐ', icon: HeartHandshake }],
  },
  {
    title: 'Chính sách & Tra cứu',
    items: [{ id: 'policy', label: 'Chính sách & Kiểm thử', icon: BookOpenCheck }],
  },
];

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  const { activeView, setActiveView, salaryInput } = useTaxLab();

  const content = (
    <div className="flex h-full flex-col bg-white dark:bg-[#101822]">
      <div className="flex h-14 items-center justify-between border-b border-slate-200 px-5 dark:border-slate-800">
        <button
          type="button"
          onClick={() => {
            setActiveView('salary');
            onCloseMobile();
          }}
          className="flex items-center gap-2.5 text-left"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-700 text-base font-extrabold text-white">
            ₫
          </span>
          <span className="text-base font-extrabold tracking-tight text-slate-900 whitespace-nowrap dark:text-slate-100">
            TaxLab <span className="text-teal-700 dark:text-teal-400">VN</span>
          </span>
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Đóng menu"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 lg:hidden dark:hover:bg-slate-800"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav aria-label="Danh mục công cụ" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.title}>
            <div className="mb-1.5 px-2.5 text-[11px] font-semibold tracking-wide text-slate-400 dark:text-slate-500">
              {group.title}
            </div>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = activeView === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveView(item.id);
                        onCloseMobile();
                      }}
                      aria-current={active ? 'page' : undefined}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] font-semibold transition-colors ${
                        active
                          ? 'bg-teal-50 text-teal-800 dark:bg-teal-950/70 dark:text-teal-300'
                          : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/60 dark:hover:text-slate-100'
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          active ? 'text-teal-700 dark:text-teal-400' : 'text-slate-400 dark:text-slate-500'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-slate-200 px-4 py-3 text-[11px] leading-relaxed text-slate-500 dark:border-slate-800 dark:text-slate-400">
        <div>Chính sách đang chọn: {salaryInput.year} · Tháng {salaryInput.month}</div>
        <div className="mt-0.5 text-slate-400 dark:text-slate-500">
          Xử lý cục bộ trên trình duyệt · Không gửi máy chủ
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="no-print hidden w-64 shrink-0 border-r border-slate-200 lg:block dark:border-slate-800">
        <div className="sticky top-0 h-screen">{content}</div>
      </aside>

      {mobileOpen && (
        <div
          className="no-print fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full w-72 max-w-[85vw] border-r border-slate-200 shadow-xl dark:border-slate-800">
            {content}
          </div>
        </div>
      )}
    </>
  );
};
