import React, { useState } from 'react';
import { TaxLabProvider, useTaxLab } from './context/TaxLabContext';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { HelpModal } from './components/common/HelpModal';
import { CommandPalette } from './components/common/CommandPalette';
import { SalaryView } from './components/views/SalaryView';
import { PayslipView } from './components/views/PayslipView';
import { BulkPayrollView } from './components/views/BulkPayrollView';
import { AnnualView } from './components/views/AnnualView';
import { DependentView } from './components/views/DependentView';
import { CompareView } from './components/views/CompareView';
import { OtherIncomeView } from './components/views/OtherIncomeView';
import { LaborBenefitsView } from './components/views/LaborBenefitsView';
import { PolicyCenterView } from './components/views/PolicyCenterView';

const TaxLabShell: React.FC = () => {
  const { activeView, toastMessage } = useTaxLab();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const renderActiveView = () => {
    switch (activeView) {
      case 'salary':
        return <SalaryView />;
      case 'payslip':
        return <PayslipView />;
      case 'bulk':
        return <BulkPayrollView />;
      case 'annual':
        return <AnnualView />;
      case 'dependent':
        return <DependentView />;
      case 'compare':
        return <CompareView />;
      case 'other':
        return <OtherIncomeView />;
      case 'benefits':
        return <LaborBenefitsView />;
      case 'policy':
        return <PolicyCenterView />;
      default:
        return <SalaryView />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-[#0b1118] dark:text-slate-100">
      <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {renderActiveView()}
        </main>

        <footer className="no-print border-t border-slate-200 px-6 py-4 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          TaxLab VN — Vietnam Tax &amp; Payroll Toolkit · Công cụ ước tính độc lập, dữ liệu lưu cục bộ trên thiết bị người dùng · VNĐ
        </footer>
      </div>

      <HelpModal />
      <CommandPalette />

      {toastMessage && (
        <div
          role="status"
          className="no-print fixed bottom-5 right-5 z-50 max-w-sm rounded-lg border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg dark:border-slate-200 dark:bg-white dark:text-slate-900"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <TaxLabProvider>
      <TaxLabShell />
    </TaxLabProvider>
  );
}
