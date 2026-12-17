import React, { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown, HelpCircle, Minus, Plus } from 'lucide-react';
import { useTaxLab } from '../../context/TaxLabContext';

export const INPUT_SURFACE_CLASS =
  'h-10 w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3 text-sm font-medium text-slate-900 transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-teal-700 focus:bg-white focus:ring-2 focus:ring-teal-600/15 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:hover:border-slate-600 dark:focus:border-teal-400 dark:focus:bg-slate-900 dark:focus:ring-teal-400/15';

interface FieldLabelProps {
  htmlFor?: string;
  label: string;
  helpKey?: string;
  compact?: boolean;
}

export const FieldLabel: React.FC<FieldLabelProps> = ({
  htmlFor,
  label,
  helpKey,
  compact = false,
}) => {
  const { openHelp } = useTaxLab();

  return (
    <div
      className={`flex flex-1 items-end justify-between gap-1.5 ${
        compact ? 'min-h-4 pb-1' : 'min-h-5 pb-1.5'
      }`}
    >
      <label
        htmlFor={htmlFor}
        className={`${
          compact ? 'text-[11px]' : 'text-xs'
        } leading-snug font-semibold text-slate-700 dark:text-slate-300`}
      >
        {label}
      </label>
      {helpKey && (
        <button
          type="button"
          onClick={() => openHelp(helpKey)}
          aria-label={`Giải thích: ${label}`}
          className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded text-slate-400 transition-colors hover:text-teal-700 focus-visible:outline-2 focus-visible:outline-teal-700 dark:hover:text-teal-400"
        >
          <HelpCircle className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Custom SelectField (replaces all native <select> dropdowns)                */
/* -------------------------------------------------------------------------- */

export interface SelectOption<T extends string | number = string> {
  value: T;
  label: string;
  description?: string;
}

interface SelectFieldProps<T extends string | number = string> {
  id?: string;
  label?: string;
  value: T;
  options: Array<SelectOption<T>>;
  onChange: (value: T) => void;
  placeholder?: string;
  helpKey?: string;
  disabled?: boolean;
  size?: 'md' | 'sm';
  className?: string;
  ariaLabel?: string;
}

export function SelectField<T extends string | number = string>({
  id,
  label,
  value,
  options,
  onChange,
  placeholder = 'Chọn một mục…',
  helpKey,
  disabled = false,
  size = 'md',
  className = '',
  ariaLabel,
}: SelectFieldProps<T>) {
  const autoId = useId();
  const controlId = id || autoId;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState<number>(-1);

  const selectedIndex = options.findIndex((o) => String(o.value) === String(value));
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : undefined;

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const toggleOpen = () => {
    if (disabled) return;
    if (!open && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      setOpenUpward(spaceBelow < 240 && rect.top > 240);
      setHighlightedIdx(selectedIndex >= 0 ? selectedIndex : 0);
    }
    setOpen((prev) => !prev);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) {
        toggleOpen();
      } else {
        setHighlightedIdx((prev) => (prev + 1) % Math.max(1, options.length));
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) {
        toggleOpen();
      } else {
        setHighlightedIdx((prev) => (prev - 1 + options.length) % Math.max(1, options.length));
      }
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (open && highlightedIdx >= 0 && options[highlightedIdx]) {
        onChange(options[highlightedIdx].value);
        setOpen(false);
      } else {
        toggleOpen();
      }
    }
  };

  const triggerSizeClass =
    size === 'sm'
      ? 'h-8 px-2.5 text-xs rounded-lg'
      : 'h-10 px-3 text-sm rounded-lg';

  return (
    <div ref={containerRef} className={`flex h-full flex-col ${className}`}>
      {label && <FieldLabel htmlFor={controlId} label={label} helpKey={helpKey} />}
      <div className="relative">
        <button
          id={controlId}
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-label={ariaLabel || label || placeholder}
          disabled={disabled}
          onClick={toggleOpen}
          onKeyDown={handleKeyDown}
          className={`flex w-full items-center justify-between gap-2 border text-left font-medium transition-all focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 ${triggerSizeClass} ${
            open
              ? 'border-teal-700 bg-white ring-2 ring-teal-600/15 dark:border-teal-400 dark:bg-slate-900 dark:ring-teal-400/15'
              : 'border-slate-200 bg-slate-50/70 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900/60 dark:hover:border-slate-600'
          } ${selectedOption ? 'text-slate-900 dark:text-slate-100' : 'text-slate-400 dark:text-slate-500'}`}
        >
          <span className="truncate">{selectedOption ? selectedOption.label : placeholder}</span>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-150 ${
              open ? 'rotate-180 text-teal-700 dark:text-teal-400' : ''
            }`}
          />
        </button>

        {open && (
          <ul
            role="listbox"
            className={`absolute left-0 z-50 max-h-64 min-w-full w-max max-w-[min(24rem,90vw)] overflow-y-auto rounded-xl border border-slate-200 bg-white p-1 shadow-xl shadow-slate-900/10 dark:border-slate-700 dark:bg-[#131e2b] dark:shadow-black/40 ${
              openUpward ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
            }`}
          >
            {options.map((opt, idx) => {
              const isSelected = String(opt.value) === String(value);
              const isHighlighted = idx === highlightedIdx;
              return (
                <li key={String(opt.value)} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    onMouseEnter={() => setHighlightedIdx(idx)}
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                    className={`flex w-full items-center justify-between gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors ${
                      size === 'sm' ? 'text-xs' : 'text-[13px]'
                    } ${
                      isSelected
                        ? 'bg-teal-50 font-semibold text-teal-800 dark:bg-teal-950/70 dark:text-teal-300'
                        : isHighlighted
                          ? 'bg-slate-100 text-slate-900 dark:bg-slate-800/80 dark:text-slate-100'
                          : 'text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="leading-snug">{opt.label}</div>
                      {opt.description && (
                        <div className="mt-0.5 text-[11px] font-normal text-slate-500 dark:text-slate-400">
                          {opt.description}
                        </div>
                      )}
                    </div>
                    {isSelected && (
                      <Check className="h-3.5 w-3.5 shrink-0 text-teal-700 dark:text-teal-400" />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Custom NumberField (no browser spinners, exact h-10, optional stepper)     */
/* -------------------------------------------------------------------------- */

interface NumberFieldProps {
  id?: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
  stepper?: boolean;
  helpKey?: string;
  disabled?: boolean;
  compact?: boolean;
  className?: string;
}

export const NumberField: React.FC<NumberFieldProps> = ({
  id,
  label,
  value,
  onChange,
  min = 0,
  max = 100000,
  step = 1,
  suffix,
  stepper = false,
  helpKey,
  disabled = false,
  compact = false,
  className = '',
}) => {
  const autoId = useId();
  const controlId = id || autoId;

  const clamp = (n: number) => {
    const safe = Number.isFinite(n) ? n : min;
    const bounded = Math.max(min, Math.min(max, safe));
    return Number(bounded.toFixed(4));
  };

  const handleStep = (dir: -1 | 1) => {
    if (disabled) return;
    onChange(clamp(value + dir * step));
  };

  return (
    <div className={`flex h-full flex-col ${className}`}>
      <FieldLabel htmlFor={controlId} label={label} helpKey={helpKey} compact={compact} />
      {stepper ? (
        <div
          className={`flex h-10 w-full items-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50/70 transition-all focus-within:border-teal-700 focus-within:bg-white focus-within:ring-2 focus-within:ring-teal-600/15 dark:border-slate-700 dark:bg-slate-900/60 dark:focus-within:border-teal-400 dark:focus-within:bg-slate-900 ${
            disabled ? 'opacity-50' : ''
          }`}
        >
          <button
            type="button"
            disabled={disabled || value <= min}
            onClick={() => handleStep(-1)}
            aria-label={`Giảm ${label}`}
            className="flex h-full w-9 shrink-0 items-center justify-center border-r border-slate-200 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <input
            id={controlId}
            type="number"
            min={min}
            max={max}
            step={step}
            disabled={disabled}
            value={value}
            onChange={(e) => onChange(clamp(Number(e.target.value)))}
            className="tnum h-full min-w-0 flex-1 bg-transparent px-2.5 text-center text-sm font-semibold text-slate-900 focus:outline-none dark:text-slate-100"
          />
          <button
            type="button"
            disabled={disabled || value >= max}
            onClick={() => handleStep(1)}
            aria-label={`Tăng ${label}`}
            className="flex h-full w-9 shrink-0 items-center justify-center border-l border-slate-200 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <div className="relative">
          <input
            id={controlId}
            type="number"
            min={min}
            max={max}
            step={step}
            disabled={disabled}
            value={value}
            onChange={(e) => onChange(clamp(Number(e.target.value)))}
            className={`tnum ${INPUT_SURFACE_CLASS} ${compact ? 'h-9 text-xs' : 'h-10 text-sm'} ${
              suffix ? 'pr-12' : ''
            }`}
          />
          {suffix && (
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400 dark:text-slate-500">
              {suffix}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Custom TextField (exact h-10, unified surface)                             */
/* -------------------------------------------------------------------------- */

interface TextFieldProps {
  id?: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  helpKey?: string;
  disabled?: boolean;
  className?: string;
}

export const TextField: React.FC<TextFieldProps> = ({
  id,
  label,
  value,
  onChange,
  placeholder,
  helpKey,
  disabled = false,
  className = '',
}) => {
  const autoId = useId();
  const controlId = id || autoId;

  return (
    <div className={`flex h-full flex-col ${className}`}>
      <FieldLabel htmlFor={controlId} label={label} helpKey={helpKey} />
      <input
        id={controlId}
        type="text"
        disabled={disabled}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={INPUT_SURFACE_CLASS}
      />
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Custom CheckboxField (replaces all native browser checkboxes)              */
/* -------------------------------------------------------------------------- */

interface CheckboxFieldProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: React.ReactNode;
  description?: string;
  disabled?: boolean;
  variant?: 'default' | 'tile' | 'switch';
  className?: string;
}

export const CheckboxField: React.FC<CheckboxFieldProps> = ({
  checked,
  onChange,
  label,
  description,
  disabled = false,
  variant = 'default',
  className = '',
}) => {
  if (variant === 'tile') {
    return (
      <label
        className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-all select-none ${
          disabled ? 'cursor-not-allowed opacity-50' : ''
        } ${
          checked
            ? 'border-teal-600/50 bg-teal-50/70 text-teal-900 dark:border-teal-500/50 dark:bg-teal-950/40 dark:text-teal-200'
            : 'border-slate-200 bg-slate-50/60 text-slate-600 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700/80 dark:bg-slate-900/40 dark:text-slate-400 dark:hover:border-slate-600'
        } ${className}`}
      >
        <input
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
          className="peer sr-only"
        />
        <span
          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-teal-500/40 ${
            checked
              ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-500 dark:text-slate-950'
              : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-800'
          }`}
        >
          {checked && <Check className="h-3 w-3 stroke-[3]" />}
        </span>
        <span className="truncate">{label}</span>
      </label>
    );
  }

  if (variant === 'switch') {
    return (
      <label
        className={`flex cursor-pointer items-center justify-between gap-3 select-none ${
          disabled ? 'cursor-not-allowed opacity-50' : ''
        } ${className}`}
      >
        <div className="min-w-0">
          <div className="text-xs font-medium text-slate-700 dark:text-slate-300">{label}</div>
          {description && (
            <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{description}</div>
          )}
        </div>
        <span className="relative inline-flex shrink-0 items-center">
          <input
            type="checkbox"
            checked={checked}
            disabled={disabled}
            onChange={(e) => onChange(e.target.checked)}
            className="peer sr-only"
          />
          <span
            className={`h-5 w-9 rounded-full transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-teal-500/40 ${
              checked ? 'bg-teal-700 dark:bg-teal-500' : 'bg-slate-300 dark:bg-slate-700'
            }`}
          />
          <span
            className={`pointer-events-none absolute left-0.5 h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
              checked ? 'translate-x-4' : 'translate-x-0'
            }`}
          />
        </span>
      </label>
    );
  }

  return (
    <label
      className={`group flex cursor-pointer items-start gap-2.5 text-xs select-none ${
        disabled ? 'cursor-not-allowed opacity-50' : ''
      } ${className}`}
    >
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="peer sr-only"
      />
      <span
        className={`mt-0.5 flex h-[17px] w-[17px] shrink-0 items-center justify-center rounded-[5px] border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-teal-500/40 ${
          checked
            ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-500 dark:text-slate-950'
            : 'border-slate-300 bg-white group-hover:border-teal-600/60 dark:border-slate-600 dark:bg-slate-900 dark:group-hover:border-teal-400/60'
        }`}
      >
        {checked && <Check className="h-3 w-3 stroke-[3]" />}
      </span>
      <span className="min-w-0 flex-1 leading-relaxed text-slate-700 dark:text-slate-300">
        {label}
        {description && (
          <span className="mt-0.5 block text-[11px] text-slate-500 dark:text-slate-400">
            {description}
          </span>
        )}
      </span>
    </label>
  );
};

/* -------------------------------------------------------------------------- */
/* Custom RangeField (replaces native browser range slider)                   */
/* -------------------------------------------------------------------------- */

interface RangeFieldProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  valueDisplay?: string;
  onChange: (value: number) => void;
  className?: string;
}

export const RangeField: React.FC<RangeFieldProps> = ({
  label,
  value,
  min,
  max,
  step = 1,
  valueDisplay,
  onChange,
  className = '',
}) => {
  const pct = max > min ? ((value - min) / (max - min)) * 100 : 0;

  return (
    <div className={`flex h-full flex-col ${className}`}>
      <div className="flex flex-1 items-end justify-between gap-2 pb-1.5">
        <span className="text-xs leading-snug font-semibold text-slate-700 dark:text-slate-300">
          {label}
        </span>
        <span className="font-mono-num text-xs font-bold text-teal-700 dark:text-teal-400">
          {valueDisplay ?? `${value}`}
        </span>
      </div>
      <div className="flex h-10 items-center rounded-lg border border-slate-200 bg-slate-50/70 px-3 dark:border-slate-700 dark:bg-slate-900/60">
        <div className="relative flex w-full items-center">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
            <div
              className="h-full rounded-full bg-teal-600 dark:bg-teal-400"
              style={{ width: `${pct}%` }}
            />
          </div>
          <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => onChange(Number(e.target.value))}
            aria-label={label}
            className="taxlab-range absolute inset-0 h-full w-full cursor-pointer opacity-100"
          />
        </div>
      </div>
    </div>
  );
};
