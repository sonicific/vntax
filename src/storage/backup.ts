import { ENGINE_VERSION, normalizePolicyYear, type PolicyYear, type RegionIndex } from '../policies';
import {
  clamp,
  isValidMoney,
  parseMoney,
  type AnnualConfig,
  type AnnualMonthRow,
  type AnnualSource,
  type PayslipMetadata,
  type SalaryHistoryEntry,
  type SalaryInput,
  type ScenarioItem,
} from '../engine';
import {
  createEmptyAnnualRows,
  DEFAULT_ANNUAL_CONFIG,
  DEFAULT_PAYSLIP_META,
  DEFAULT_SALARY_INPUT,
} from './defaults';

export const STORAGE_KEY = 'taxlab-v3-workspace';
export const LEGACY_STORAGE_KEY = 'taxlab-v1';

export interface WorkspacePreferences {
  basic: boolean;
  compact: boolean;
  dark: boolean;
}

export interface TaxLabBackupPayload {
  version: number;
  schema: string;
  engine: string;
  savedAt: string;
  salary: SalaryInput;
  annualConfig: AnnualConfig;
  annual: AnnualMonthRow[];
  sources: AnnualSource[];
  scenarios: ScenarioItem[];
  history: SalaryHistoryEntry[];
  payslipMeta: PayslipMetadata;
  prefs: WorkspacePreferences;
}

export function sanitizeSalaryInput(raw: unknown): SalaryInput {
  const out: SalaryInput = { ...DEFAULT_SALARY_INPUT };
  if (!raw || typeof raw !== 'object') return out;
  const obj = raw as Record<string, unknown>;

  const moneyKeys: Array<keyof SalaryInput> = [
    'amount',
    'bonus',
    'allow',
    'regAllow',
    'mealAllowance',
    'exempt',
    'benefit',
    'housing',
    'benefitExtra',
    'pension',
    'professional',
    'voluntary',
    'charity',
    'deduct',
    'unionfee',
    'othercut',
    'base',
    'customRef',
    'customMin',
  ];
  for (const k of moneyKeys) {
    if (k in obj && isValidMoney(obj[k])) {
      (out as unknown as Record<string, unknown>)[k] = parseMoney(obj[k]);
    }
  }

  const rateKeys: Array<keyof SalaryInput> = ['esi', 'ehi', 'eui', 'rsi', 'rhi', 'rui', 'racc', 'runion'];
  for (const k of rateKeys) {
    const val = Number(obj[k]);
    if (k in obj && Number.isFinite(val)) {
      (out as unknown as Record<string, unknown>)[k] = clamp(val, 0, 100);
    }
  }

  out.mode = obj.mode === 'net' ? 'net' : 'gross';
  out.year = normalizePolicyYear(obj.year);
  out.month = clamp(Math.floor(Number(obj.month) || DEFAULT_SALARY_INPUT.month), 1, 12);
  out.regime = obj.regime === 'short' || obj.regime === 'foreign' ? obj.regime : 'long';
  out.region = clamp(Math.floor(Number(obj.region) || 0), 0, 3) as RegionIndex;
  out.baseMode = obj.baseMode === 'custom' || obj.baseMode === 'none' ? obj.baseMode : 'salary';
  out.deps = clamp(Math.floor(Number(obj.deps) || 0), 0, 100);

  const boolKeys: Array<keyof SalaryInput> = [
    'self',
    'commit',
    'request10',
    'si',
    'hi',
    'ui',
    'union',
    'acc',
    'customRacc',
  ];
  for (const k of boolKeys) {
    if (typeof obj[k] === 'boolean') {
      (out as unknown as Record<string, unknown>)[k] = obj[k];
    }
  }

  return out;
}

export function validateAndNormalizeBackup(raw: unknown): TaxLabBackupPayload {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Tệp JSON không hợp lệ hoặc bị hỏng.');
  }
  const obj = raw as Record<string, unknown>;
  const version = Number(obj.version);
  if (![1, 2, 3].includes(version) || !obj.salary || typeof obj.salary !== 'object') {
    throw new Error('Không đúng định dạng sao lưu TaxLab VN (hỗ trợ v1, v2 và v3).');
  }

  const salary = sanitizeSalaryInput(obj.salary);

  const rawAnnualCfg = (obj.annualConfig as Record<string, unknown> | undefined) ?? {};
  const annualConfig: AnnualConfig = {
    ayear: normalizePolicyYear(rawAnnualCfg.ayear),
    aself: clamp(Math.floor(Number(rawAnnualCfg.aself ?? 12)), 0, 12),
    adeps: clamp(Math.floor(Number(rawAnnualCfg.adeps ?? 0)), 0, 1200),
    aother: parseMoney(rawAnnualCfg.aother ?? 0),
    amed: parseMoney(rawAnnualCfg.amed ?? 0),
    aedu: parseMoney(rawAnnualCfg.aedu ?? 0),
    acredit: parseMoney(rawAnnualCfg.acredit ?? 0),
    apaid: parseMoney(rawAnnualCfg.apaid ?? 0),
    delegated: Boolean(rawAnnualCfg.delegated ?? obj.annualDelegated ?? false),
  };

  const annual: AnnualMonthRow[] =
    Array.isArray(obj.annual) && obj.annual.length === 12
      ? obj.annual.map((row) =>
          Array.isArray(row)
            ? [
                parseMoney(row[0] ?? 0),
                parseMoney(row[1] ?? 0),
                parseMoney(row[2] ?? 0),
                parseMoney(row[3] ?? 0),
              ]
            : [0, 0, 0, 0]
        )
      : createEmptyAnnualRows();

  const sources: AnnualSource[] = Array.isArray(obj.sources)
    ? obj.sources.slice(0, 30).map((s, idx) => {
        const rec = (s && typeof s === 'object' ? s : {}) as Record<string, unknown>;
        return {
          id: typeof rec.id === 'string' ? rec.id : `src-${Date.now()}-${idx}`,
          name: String(rec.name ?? `Nguồn ${idx + 1}`).slice(0, 100),
          months: clamp(Math.floor(Number(rec.months ?? 0)), 0, 12),
          taxable: parseMoney(rec.taxable ?? 0),
          insurance: parseMoney(rec.insurance ?? 0),
          tax: parseMoney(rec.tax ?? 0),
          treatment: rec.treatment === 'separate' ? 'separate' : 'settle',
        };
      })
    : [];

  const scenarios: ScenarioItem[] = Array.isArray(obj.scenarios)
    ? obj.scenarios
        .slice(0, 100)
        .filter((v) => v && typeof v === 'object')
        .map((v, idx) => {
          const rec = v as Record<string, unknown>;
          return {
            id: typeof rec.id === 'string' ? rec.id : `sc-${Date.now()}-${idx}`,
            name: String(rec.name ?? `Phương án ${idx + 1}`).slice(0, 100),
            createdAt: typeof rec.createdAt === 'string' ? rec.createdAt : new Date().toISOString(),
            input: sanitizeSalaryInput(rec.input ?? rec.s),
          };
        })
    : [];

  const history: SalaryHistoryEntry[] = Array.isArray(obj.history)
    ? obj.history
        .slice(0, 120)
        .filter((v) => v && typeof v === 'object')
        .map((v, idx) => {
          const rec = v as Record<string, unknown>;
          return {
            id: typeof rec.id === 'string' ? rec.id : `hist-${Date.now()}-${idx}`,
            label: String(rec.label ?? `Kỳ ${idx + 1}`).slice(0, 100),
            year: normalizePolicyYear(rec.year),
            month: clamp(Math.floor(Number(rec.month) || 12), 1, 12),
            gross: parseMoney(rec.gross ?? 0),
            net: parseMoney(rec.net ?? 0),
            tax: parseMoney(rec.tax ?? 0),
            empInsurance: parseMoney(rec.empInsurance ?? 0),
            employerCost: parseMoney(rec.employerCost ?? 0),
            savedAt: typeof rec.savedAt === 'string' ? rec.savedAt : new Date().toISOString(),
            input: sanitizeSalaryInput(rec.input),
          };
        })
    : [];

  const rawMeta = (obj.payslipMeta as Record<string, unknown> | undefined) ?? {};
  const payslipMeta: PayslipMetadata = {
    companyName: String(rawMeta.companyName ?? DEFAULT_PAYSLIP_META.companyName).slice(0, 120),
    companyTaxId: String(rawMeta.companyTaxId ?? DEFAULT_PAYSLIP_META.companyTaxId).slice(0, 40),
    companyAddress: String(rawMeta.companyAddress ?? DEFAULT_PAYSLIP_META.companyAddress).slice(0, 180),
    employeeName: String(rawMeta.employeeName ?? DEFAULT_PAYSLIP_META.employeeName).slice(0, 100),
    employeeCode: String(rawMeta.employeeCode ?? DEFAULT_PAYSLIP_META.employeeCode).slice(0, 40),
    department: String(rawMeta.department ?? DEFAULT_PAYSLIP_META.department).slice(0, 80),
    position: String(rawMeta.position ?? DEFAULT_PAYSLIP_META.position).slice(0, 80),
    bankAccount: String(rawMeta.bankAccount ?? DEFAULT_PAYSLIP_META.bankAccount).slice(0, 80),
    payPeriod: String(rawMeta.payPeriod ?? DEFAULT_PAYSLIP_META.payPeriod).slice(0, 40),
    payDate: String(rawMeta.payDate ?? DEFAULT_PAYSLIP_META.payDate).slice(0, 40),
    note: String(rawMeta.note ?? DEFAULT_PAYSLIP_META.note).slice(0, 400),
  };

  const rawPrefs = (obj.prefs as Record<string, unknown> | undefined) ?? {};
  const prefs: WorkspacePreferences = {
    basic: Boolean(rawPrefs.basic ?? false),
    compact: Boolean(rawPrefs.compact ?? false),
    dark: Boolean(rawPrefs.dark ?? obj.dark ?? false),
  };

  return {
    version: 3,
    schema: 'taxlab-backup-v3',
    engine: ENGINE_VERSION,
    savedAt: typeof obj.savedAt === 'string' ? obj.savedAt : new Date().toISOString(),
    salary,
    annualConfig,
    annual,
    sources,
    scenarios,
    history,
    payslipMeta,
    prefs,
  };
}

export function loadWorkspaceFromStorage(): TaxLabBackupPayload | null {
  try {
    const v3 = localStorage.getItem(STORAGE_KEY);
    if (v3) return validateAndNormalizeBackup(JSON.parse(v3));
    const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacy) return validateAndNormalizeBackup(JSON.parse(legacy));
  } catch {
    return null;
  }
  return null;
}

export function saveWorkspaceToStorage(payload: TaxLabBackupPayload): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function clearWorkspaceStorage(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(LEGACY_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

/* -------------------------------------------------------------------------- */
/* Share Link Codec (Hash fragment — full fidelity, never sent to HTTP server)*/
/* -------------------------------------------------------------------------- */

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(encoded: string): string {
  const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
  const pad = base64.length % 4 === 0 ? '' : '='.repeat(4 - (base64.length % 4));
  const binary = atob(base64 + pad);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

/**
 * Encodes all non-default fields of SalaryInput (plus core fields) into a
 * compact base64url payload for client-side hash fragment sharing.
 */
export function encodeSharePayload(input: SalaryInput): string {
  const diff: Record<string, unknown> = {
    mode: input.mode,
    amount: input.amount,
    year: input.year,
    month: input.month,
  };
  const keys = Object.keys(DEFAULT_SALARY_INPUT) as Array<keyof SalaryInput>;
  for (const key of keys) {
    if (input[key] !== DEFAULT_SALARY_INPUT[key]) {
      diff[key] = input[key];
    }
  }
  return toBase64Url(JSON.stringify(diff));
}

export function decodeSharePayload(encoded: string): SalaryInput | null {
  try {
    if (!encoded || encoded.length > 4096) return null;
    const raw = JSON.parse(fromBase64Url(encoded));
    if (!raw || typeof raw !== 'object') return null;
    return sanitizeSalaryInput(raw);
  } catch {
    return null;
  }
}

/**
 * Generates a shareable URL using the URL hash fragment (`#salary?s=...`).
 * Using hash fragment ensures salary data is never sent in HTTP requests or
 * server access logs, while preserving every calculation parameter.
 */
export function encodeShareQuery(input: SalaryInput): string {
  const payload = encodeSharePayload(input);
  return `${window.location.origin}${window.location.pathname}#salary?s=${payload}`;
}

export function decodeShareQuery(search: string, hash = ''): Partial<SalaryInput> | null {
  // 1. Modern hash-fragment payload (`#salary?s=<base64url>`)
  const qIdx = hash.indexOf('?');
  if (qIdx !== -1) {
    const hashParams = new URLSearchParams(hash.slice(qIdx + 1));
    const encoded = hashParams.get('s');
    if (encoded) {
      const decoded = decodeSharePayload(encoded);
      if (decoded) return decoded;
    }
  }

  // 2. Backward compatibility with legacy query-string links (`?a=...&y=...`)
  const params = new URLSearchParams(search);
  if (!params.has('a') || !params.has('y')) return null;
  const patch: Partial<SalaryInput> = {};
  const mode = params.get('m');
  if (mode === 'gross' || mode === 'net') patch.mode = mode;
  patch.amount = parseMoney(params.get('a'));
  patch.year = normalizePolicyYear(params.get('y')) as PolicyYear;
  if (params.has('mo')) patch.month = clamp(Number(params.get('mo')) || 12, 1, 12);
  const rg = params.get('rg');
  if (rg === 'long' || rg === 'short' || rg === 'foreign') patch.regime = rg;
  if (params.has('r')) patch.region = clamp(Number(params.get('r')) || 0, 0, 3) as RegionIndex;
  if (params.has('d')) patch.deps = clamp(Number(params.get('d')) || 0, 0, 100);
  if (params.has('bn')) patch.bonus = parseMoney(params.get('bn'));
  if (params.has('ra')) patch.regAllow = parseMoney(params.get('ra'));
  if (params.has('al')) patch.allow = parseMoney(params.get('al'));
  const bm = params.get('bm');
  if (bm === 'custom' || bm === 'none') {
    patch.baseMode = bm;
    if (bm === 'custom' && params.has('bs')) patch.base = parseMoney(params.get('bs'));
  }
  return patch;
}
