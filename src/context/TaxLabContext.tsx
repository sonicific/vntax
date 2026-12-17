import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  BULK_SAMPLE_CSV,
  calcSalary,
  runBulkPayroll,
  solveSalary,
  type AnnualConfig,
  type AnnualMonthRow,
  type AnnualSource,
  type BulkPayrollOutput,
  type BulkPayrollRowResult,
  type PayslipMetadata,
  type SalaryHistoryEntry,
  type SalaryInput,
  type SalaryResult,
  type ScenarioItem,
} from '../engine';
import { ENGINE_VERSION, getDefaultPolicyPeriod } from '../policies';
import {
  clearWorkspaceStorage,
  decodeShareQuery,
  encodeShareQuery,
  loadWorkspaceFromStorage,
  saveWorkspaceToStorage,
  validateAndNormalizeBackup,
  type TaxLabBackupPayload,
  type WorkspacePreferences,
} from '../storage/backup';
import {
  createEmptyAnnualRows,
  DEFAULT_ANNUAL_CONFIG,
  DEFAULT_PAYSLIP_META,
  DEFAULT_SALARY_INPUT,
} from '../storage/defaults';

export type AppViewId =
  | 'salary'
  | 'payslip'
  | 'bulk'
  | 'annual'
  | 'dependent'
  | 'compare'
  | 'other'
  | 'benefits'
  | 'policy';

export const VIEW_LIST: Array<{ id: AppViewId; label: string; group: string }> = [
  { id: 'salary', label: 'Lương & Thuế TNCN', group: 'Lương & Bảng lương' },
  { id: 'payslip', label: 'Tạo phiếu lương', group: 'Lương & Bảng lương' },
  { id: 'bulk', label: 'Bảng lương hàng loạt', group: 'Lương & Bảng lương' },
  { id: 'compare', label: 'So sánh & Lịch sử', group: 'Lương & Bảng lương' },
  { id: 'annual', label: 'Quyết toán & Hoàn thuế', group: 'Thuế & Giảm trừ' },
  { id: 'dependent', label: 'Kiểm tra người phụ thuộc', group: 'Thuế & Giảm trừ' },
  { id: 'other', label: 'Thuế thu nhập khác', group: 'Thuế & Giảm trừ' },
  { id: 'benefits', label: 'BHXH & Quyền lợi lao động', group: 'Bảo hiểm & Quyền lợi' },
  { id: 'policy', label: 'Trung tâm Chính sách & Kiểm thử', group: 'Chính sách & Tra cứu' },
];

interface TaxLabContextValue {
  activeView: AppViewId;
  setActiveView: (view: AppViewId) => void;
  salaryInput: SalaryInput;
  setSalaryInput: (updater: SalaryInput | ((prev: SalaryInput) => SalaryInput)) => void;
  resetSalaryInput: () => void;
  salaryResult: SalaryResult;
  // Annual
  annualConfig: AnnualConfig;
  setAnnualConfig: React.Dispatch<React.SetStateAction<AnnualConfig>>;
  annualRows: AnnualMonthRow[];
  setAnnualRows: React.Dispatch<React.SetStateAction<AnnualMonthRow[]>>;
  annualSources: AnnualSource[];
  setAnnualSources: React.Dispatch<React.SetStateAction<AnnualSource[]>>;
  fillAnnualFromSalary: () => void;
  transferCurrentMonthToAnnual: () => void;
  clearAnnualData: () => void;
  // Scenarios & History
  scenarios: ScenarioItem[];
  saveScenario: (name: string) => void;
  deleteScenario: (id: string) => void;
  addYearComparisonScenarios: () => void;
  loadScenarioToSalary: (item: ScenarioItem) => void;
  history: SalaryHistoryEntry[];
  saveToHistory: (label?: string) => void;
  deleteHistoryEntry: (id: string) => void;
  // Payslip & Bulk integration
  payslipMeta: PayslipMetadata;
  setPayslipMeta: React.Dispatch<React.SetStateAction<PayslipMetadata>>;
  bulkInputText: string;
  setBulkInputText: React.Dispatch<React.SetStateAction<string>>;
  bulkOutput: BulkPayrollOutput | null;
  setBulkOutput: React.Dispatch<React.SetStateAction<BulkPayrollOutput | null>>;
  selectedBulkPayslipRows: BulkPayrollRowResult[];
  sendBulkToPayslip: (rows: BulkPayrollRowResult[]) => void;
  clearBulkPayslipSelection: () => void;
  // Preferences & Undo/Redo
  prefs: WorkspacePreferences;
  toggleDark: () => void;
  toggleBasicMode: () => void;
  toggleCompactMode: () => void;
  canUndo: boolean;
  canRedo: boolean;
  undo: () => void;
  redo: () => void;
  // Backup, Share, Reset
  exportBackupJson: () => void;
  importBackupJson: (jsonText: string) => void;
  clearAllData: () => void;
  copyShareLink: () => Promise<void>;
  // UI Modals & Toast
  helpKey: string | null;
  openHelp: (key: string) => void;
  closeHelp: () => void;
  cmdOpen: boolean;
  setCmdOpen: React.Dispatch<React.SetStateAction<boolean>>;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  storageOk: boolean;
}

const TaxLabContext = createContext<TaxLabContextValue | null>(null);

export const TaxLabProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialLoaded = useMemo(() => loadWorkspaceFromStorage(), []);
  const sharedPatch = useMemo(
    () => decodeShareQuery(window.location.search, window.location.hash),
    []
  );

  const [activeView, setActiveViewState] = useState<AppViewId>(() => {
    const rawHash = window.location.hash.replace(/^#\/?/, '').split('?')[0] as AppViewId;
    return VIEW_LIST.some((v) => v.id === rawHash) ? rawHash : 'salary';
  });

  const [salaryInput, setSalaryInputRaw] = useState<SalaryInput>(() => ({
    ...(initialLoaded?.salary ?? DEFAULT_SALARY_INPUT),
    ...(sharedPatch ?? {}),
  }));

  const [annualConfig, setAnnualConfig] = useState<AnnualConfig>(
    () => initialLoaded?.annualConfig ?? DEFAULT_ANNUAL_CONFIG
  );
  const [annualRows, setAnnualRows] = useState<AnnualMonthRow[]>(
    () => initialLoaded?.annual ?? createEmptyAnnualRows()
  );
  const [annualSources, setAnnualSources] = useState<AnnualSource[]>(
    () => initialLoaded?.sources ?? []
  );
  const [scenarios, setScenarios] = useState<ScenarioItem[]>(
    () => initialLoaded?.scenarios ?? []
  );
  const [history, setHistory] = useState<SalaryHistoryEntry[]>(
    () => initialLoaded?.history ?? []
  );
  const [payslipMeta, setPayslipMeta] = useState<PayslipMetadata>(
    () => initialLoaded?.payslipMeta ?? DEFAULT_PAYSLIP_META
  );
  const [bulkInputText, setBulkInputText] = useState<string>(BULK_SAMPLE_CSV);
  const [bulkOutput, setBulkOutput] = useState<BulkPayrollOutput | null>(() => {
    const period = getDefaultPolicyPeriod();
    return runBulkPayroll(BULK_SAMPLE_CSV, period.year, period.month, 0);
  });
  const [selectedBulkPayslipRows, setSelectedBulkPayslipRows] = useState<BulkPayrollRowResult[]>([]);

  const [prefs, setPrefs] = useState<WorkspacePreferences>(
    () => initialLoaded?.prefs ?? { basic: false, compact: false, dark: false }
  );

  // Undo/redo strictly for SalaryInput
  const [undoStack, setUndoStack] = useState<SalaryInput[]>([]);
  const [redoStack, setRedoStack] = useState<SalaryInput[]>([]);

  const [helpKey, setHelpKey] = useState<string | null>(null);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [storageOk, setStorageOk] = useState(true);
  const toastTimer = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMessage(null), 3400);
  }, []);

  // Strip share parameters from the URL after hydrating once so user edits persist across reloads
  useEffect(() => {
    if (!sharedPatch) return;
    try {
      window.history.replaceState(null, '', `${window.location.pathname}#${activeView}`);
    } catch {
      // ignore history errors
    }
    showToast('Đã nạp phép tính từ liên kết chia sẻ. Mọi chỉnh sửa tiếp theo sẽ được lưu bình thường.');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setActiveView = useCallback((view: AppViewId) => {
    setActiveViewState(view);
    try {
      window.history.replaceState(null, '', `${window.location.pathname}#${view}`);
    } catch {
      // ignore
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const setSalaryInput = useCallback(
    (updater: SalaryInput | ((prev: SalaryInput) => SalaryInput)) => {
      setSalaryInputRaw((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        if (JSON.stringify(prev) !== JSON.stringify(next)) {
          setUndoStack((stack) => [...stack.slice(-39), prev]);
          setRedoStack([]);
        }
        return next;
      });
    },
    []
  );

  const undo = useCallback(() => {
    setUndoStack((stack) => {
      if (stack.length === 0) return stack;
      const previous = stack[stack.length - 1];
      setSalaryInputRaw((current) => {
        setRedoStack((r) => [...r, current]);
        return previous;
      });
      showToast('Đã hoàn tác thay đổi gần nhất.');
      return stack.slice(0, -1);
    });
  }, [showToast]);

  const redo = useCallback(() => {
    setRedoStack((stack) => {
      if (stack.length === 0) return stack;
      const next = stack[stack.length - 1];
      setSalaryInputRaw((current) => {
        setUndoStack((u) => [...u, current]);
        return next;
      });
      showToast('Đã làm lại thay đổi.');
      return stack.slice(0, -1);
    });
  }, [showToast]);

  const resetSalaryInput = useCallback(() => {
    setSalaryInput(DEFAULT_SALARY_INPUT);
    showToast('Đã đặt lại thông số bảng lương về mặc định.');
  }, [setSalaryInput, showToast]);

  const salaryResult = useMemo(() => solveSalary(salaryInput), [salaryInput]);

  // Sync dark class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', prefs.dark);
  }, [prefs.dark]);

  // Persist workspace to localStorage
  useEffect(() => {
    const payload: TaxLabBackupPayload = {
      version: 3,
      schema: 'taxlab-backup-v3',
      engine: ENGINE_VERSION,
      savedAt: new Date().toISOString(),
      salary: salaryInput,
      annualConfig,
      annual: annualRows,
      sources: annualSources,
      scenarios,
      history,
      payslipMeta,
      prefs,
    };
    const ok = saveWorkspaceToStorage(payload);
    setStorageOk(ok);
  }, [salaryInput, annualConfig, annualRows, annualSources, scenarios, history, payslipMeta, prefs]);

  // Global keyboard shortcuts (Ctrl+K, Ctrl+Z, Ctrl+Y)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();
      const target = e.target as HTMLElement | null;
      const isEditing = Boolean(target?.closest('input, textarea, select'));

      if (mod && key === 'k') {
        e.preventDefault();
        setCmdOpen((open) => !open);
      } else if (mod && !isEditing && key === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if (mod && !isEditing && key === 'y') {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [undo, redo]);

  // Annual helpers
  const fillAnnualFromSalary = useCallback(() => {
    if (salaryInput.regime === 'foreign') {
      showToast('Quyết toán năm lũy tiến chỉ áp dụng cho cá nhân cư trú.');
      return;
    }
    const newRows: AnnualMonthRow[] = Array.from({ length: 12 }, (_, idx) => {
      const monthRes = calcSalary({ ...salaryInput, month: idx + 1 }, salaryResult.gross);
      return [
        monthRes.taxable,
        monthRes.insurance.empTotal,
        salaryInput.regime === 'long' ? salaryInput.pension : 0,
        monthRes.tax,
      ];
    });
    const monthlyOther =
      salaryInput.regime === 'long'
        ? salaryInput.charity + salaryInput.deduct + salaryResult.extraIns
        : 0;
    setAnnualConfig((prev) => ({
      ...prev,
      ayear: salaryInput.year,
      aself: 12,
      adeps: salaryInput.regime === 'long' ? salaryInput.deps * 12 : 0,
      aother: monthlyOther * 12,
    }));
    setAnnualRows(newRows);
    showToast(`Đã điền dữ liệu 12 tháng năm ${salaryInput.year} từ bảng lương hiện tại.`);
  }, [salaryInput, salaryResult, showToast]);

  const transferCurrentMonthToAnnual = useCallback(() => {
    if (salaryInput.regime === 'foreign') {
      showToast('Chỉ chuyển bảng lương của cá nhân cư trú.');
      return;
    }
    const monthIdx = salaryInput.month - 1;
    setAnnualConfig((prev) => ({ ...prev, ayear: salaryInput.year }));
    setAnnualRows((prev) =>
      prev.map((row, idx) =>
        idx === monthIdx
          ? [
              salaryResult.taxable,
              salaryResult.insurance.empTotal,
              salaryInput.regime === 'long' ? salaryInput.pension : 0,
              salaryResult.tax,
            ]
          : row
      )
    );
    showToast(`Đã cập nhật dữ liệu Tháng ${salaryInput.month}/${salaryInput.year} vào bảng quyết toán.`);
  }, [salaryInput, salaryResult, showToast]);

  const clearAnnualData = useCallback(() => {
    setAnnualRows(createEmptyAnnualRows());
    setAnnualSources([]);
    setAnnualConfig({ ...DEFAULT_ANNUAL_CONFIG, ayear: annualConfig.ayear });
    showToast('Đã xóa sạch dữ liệu bảng quyết toán năm.');
  }, [annualConfig.ayear, showToast]);

  // Scenarios & History
  const saveScenario = useCallback(
    (name: string) => {
      const cleanName = name.trim().slice(0, 100) || `Phương án ${scenarios.length + 1}`;
      const item: ScenarioItem = {
        id: `sc-${Date.now()}`,
        name: cleanName,
        createdAt: new Date().toISOString(),
        input: { ...salaryInput },
      };
      setScenarios((prev) => [item, ...prev].slice(0, 100));
      showToast(`Đã lưu kịch bản "${cleanName}".`);
    },
    [salaryInput, scenarios.length, showToast]
  );

  const deleteScenario = useCallback((id: string) => {
    setScenarios((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const addYearComparisonScenarios = useCallback(() => {
    const baseGross = salaryResult.gross;
    const item25: ScenarioItem = {
      id: `sc-2025-${Date.now()}`,
      name: `Chính sách 2025 (Gross ${(baseGross / 1e6).toFixed(1)}tr)`,
      createdAt: new Date().toISOString(),
      input: { ...salaryInput, mode: 'gross', amount: baseGross, year: 2025, month: 12 },
    };
    const item26: ScenarioItem = {
      id: `sc-2026-${Date.now() + 1}`,
      name: `Chính sách 2026 (Gross ${(baseGross / 1e6).toFixed(1)}tr)`,
      createdAt: new Date().toISOString(),
      input: { ...salaryInput, mode: 'gross', amount: baseGross, year: 2026, month: 12 },
    };
    const item27: ScenarioItem = {
      id: `sc-2027-${Date.now() + 2}`,
      name: `Chính sách 2027 (Gross ${(baseGross / 1e6).toFixed(1)}tr)`,
      createdAt: new Date().toISOString(),
      input: { ...salaryInput, mode: 'gross', amount: baseGross, year: 2027, month: 3 },
    };
    setScenarios((prev) => [item27, item26, item25, ...prev].slice(0, 100));
    showToast('Đã thêm bộ 3 kịch bản đối chiếu 2025 vs 2026 vs 2027.');
  }, [salaryInput, salaryResult.gross, showToast]);

  const loadScenarioToSalary = useCallback(
    (item: ScenarioItem) => {
      setSalaryInput(item.input);
      setActiveView('salary');
      showToast(`Đã mở kịch bản "${item.name}".`);
    },
    [setSalaryInput, setActiveView, showToast]
  );

  const saveToHistory = useCallback(
    (label?: string) => {
      const entry: SalaryHistoryEntry = {
        id: `hist-${Date.now()}`,
        label: label?.trim() || `Tháng ${salaryInput.month}/${salaryInput.year}`,
        year: salaryInput.year,
        month: salaryInput.month,
        gross: salaryResult.gross,
        net: salaryResult.net,
        tax: salaryResult.tax,
        empInsurance: salaryResult.insurance.empTotal,
        employerCost: salaryResult.cost,
        savedAt: new Date().toISOString(),
        input: { ...salaryInput },
      };
      setHistory((prev) => [entry, ...prev].slice(0, 120));
      showToast(`Đã lưu kỳ lương "${entry.label}" vào lịch sử.`);
    },
    [salaryInput, salaryResult, showToast]
  );

  const deleteHistoryEntry = useCallback((id: string) => {
    setHistory((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const sendBulkToPayslip = useCallback(
    (rows: BulkPayrollRowResult[]) => {
      setSelectedBulkPayslipRows(rows);
      setActiveView('payslip');
      showToast(`Đã chuyển ${rows.length} nhân sự sang trình tạo phiếu lương hàng loạt.`);
    },
    [setActiveView, showToast]
  );

  const clearBulkPayslipSelection = useCallback(() => {
    setSelectedBulkPayslipRows([]);
  }, []);

  const toggleDark = useCallback(() => {
    setPrefs((p) => ({ ...p, dark: !p.dark }));
  }, []);

  const toggleBasicMode = useCallback(() => {
    setPrefs((p) => {
      const next = !p.basic;
      showToast(next ? 'Đã bật chế độ Cơ bản (ẩn các khoản nâng cao).' : 'Đã bật chế độ Chuyên gia.');
      return { ...p, basic: next };
    });
  }, [showToast]);

  const toggleCompactMode = useCallback(() => {
    setPrefs((p) => ({ ...p, compact: !p.compact }));
  }, []);

  const exportBackupJson = useCallback(() => {
    const payload: TaxLabBackupPayload = {
      version: 3,
      schema: 'taxlab-backup-v3',
      engine: ENGINE_VERSION,
      savedAt: new Date().toISOString(),
      salary: salaryInput,
      annualConfig,
      annual: annualRows,
      sources: annualSources,
      scenarios,
      history,
      payslipMeta,
      prefs,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `taxlab-vn-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Đã xuất tệp sao lưu JSON.');
  }, [salaryInput, annualConfig, annualRows, annualSources, scenarios, history, payslipMeta, prefs, showToast]);

  const importBackupJson = useCallback(
    (jsonText: string) => {
      try {
        const parsed = validateAndNormalizeBackup(JSON.parse(jsonText));
        setSalaryInputRaw(parsed.salary);
        setAnnualConfig(parsed.annualConfig);
        setAnnualRows(parsed.annual);
        setAnnualSources(parsed.sources);
        setScenarios(parsed.scenarios);
        setHistory(parsed.history);
        setPayslipMeta(parsed.payslipMeta);
        setPrefs(parsed.prefs);
        setUndoStack([]);
        setRedoStack([]);
        showToast('Đã khôi phục dữ liệu từ bản sao lưu JSON.');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Không thể đọc tệp JSON.');
      }
    },
    [showToast]
  );

  const clearAllData = useCallback(() => {
    clearWorkspaceStorage();
    setSalaryInputRaw(DEFAULT_SALARY_INPUT);
    setAnnualConfig(DEFAULT_ANNUAL_CONFIG);
    setAnnualRows(createEmptyAnnualRows());
    setAnnualSources([]);
    setScenarios([]);
    setHistory([]);
    setPayslipMeta(DEFAULT_PAYSLIP_META);
    setSelectedBulkPayslipRows([]);
    setUndoStack([]);
    setRedoStack([]);
    showToast('Đã xóa toàn bộ dữ liệu cục bộ trên trình duyệt.');
  }, [showToast]);

  const copyShareLink = useCallback(async () => {
    const link = encodeShareQuery(salaryInput);
    try {
      await navigator.clipboard.writeText(link);
      showToast('Đã sao chép liên kết chia sẻ đầy đủ (mã hóa trong #hash, không gửi lên máy chủ).');
    } catch {
      showToast('Không thể truy cập clipboard — hãy thử lại hoặc xuất tệp JSON.');
    }
  }, [salaryInput, showToast]);

  const openHelp = useCallback((key: string) => setHelpKey(key), []);
  const closeHelp = useCallback(() => setHelpKey(null), []);

  const value: TaxLabContextValue = {
    activeView,
    setActiveView,
    salaryInput,
    setSalaryInput,
    resetSalaryInput,
    salaryResult,
    annualConfig,
    setAnnualConfig,
    annualRows,
    setAnnualRows,
    annualSources,
    setAnnualSources,
    fillAnnualFromSalary,
    transferCurrentMonthToAnnual,
    clearAnnualData,
    scenarios,
    saveScenario,
    deleteScenario,
    addYearComparisonScenarios,
    loadScenarioToSalary,
    history,
    saveToHistory,
    deleteHistoryEntry,
    payslipMeta,
    setPayslipMeta,
    bulkInputText,
    setBulkInputText,
    bulkOutput,
    setBulkOutput,
    selectedBulkPayslipRows,
    sendBulkToPayslip,
    clearBulkPayslipSelection,
    prefs,
    toggleDark,
    toggleBasicMode,
    toggleCompactMode,
    canUndo: undoStack.length > 0,
    canRedo: redoStack.length > 0,
    undo,
    redo,
    exportBackupJson,
    importBackupJson,
    clearAllData,
    copyShareLink,
    helpKey,
    openHelp,
    closeHelp,
    cmdOpen,
    setCmdOpen,
    toastMessage,
    showToast,
    storageOk,
  };

  return <TaxLabContext.Provider value={value}>{children}</TaxLabContext.Provider>;
};

export function useTaxLab(): TaxLabContextValue {
  const ctx = useContext(TaxLabContext);
  if (!ctx) throw new Error('useTaxLab must be used within TaxLabProvider');
  return ctx;
}
