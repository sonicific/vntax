import React, { useEffect, useState } from 'react';
import { HelpCircle } from 'lucide-react';
import { fmtNumber, isValidMoney, parseMoney } from '../../engine';
import { useTaxLab } from '../../context/TaxLabContext';

interface MoneyInputProps {
  id?: string;
  label: string;
  value: number;
  onChange: (val: number) => void;
  hint?: string;
  helpKey?: string;
  disabled?: boolean;
  className?: string;
  placeholder?: string;
}

export const MoneyInput: React.FC<MoneyInputProps> = ({
  id,
  label,
  value,
  onChange,
  hint,
  helpKey,
  disabled = false,
  className = '',
  placeholder = '0',
}) => {
  const { openHelp } = useTaxLab();
  const [text, setText] = useState(() => fmtNumber(value));
  const [focused, setFocused] = useState(false);
  const [invalid, setInvalid] = useState(false);

  useEffect(() => {
    if (!focused) {
      setText(fmtNumber(value));
      setInvalid(false);
    }
  }, [value, focused]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    setText(raw);
    if (isValidMoney(raw)) {
      setInvalid(false);
      onChange(parseMoney(raw));
    } else {
      setInvalid(true);
    }
  };

  const handleBlur = () => {
    setFocused(false);
    if (isValidMoney(text)) {
      const parsed = parseMoney(text);
      setText(fmtNumber(parsed));
      setInvalid(false);
    } else {
      setText(fmtNumber(value));
      setInvalid(false);
    }
  };

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <div className="flex items-center justify-between gap-1.5">
        <label
          htmlFor={id}
          className="text-xs font-semibold text-slate-700 dark:text-slate-300"
        >
          {label}
        </label>
        {helpKey && (
          <button
            type="button"
            onClick={() => openHelp(helpKey)}
            aria-label={`Giải thích: ${label}`}
            className="inline-flex h-5 w-5 items-center justify-center rounded text-slate-400 transition-colors hover:text-teal-700 focus-visible:outline-2 focus-visible:outline-teal-700 dark:hover:text-teal-400"
          >
            <HelpCircle className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
      <div className="relative">
        <input
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          disabled={disabled}
          value={text}
          placeholder={placeholder}
          onFocus={() => setFocused(true)}
          onBlur={handleBlur}
          onChange={handleChange}
          aria-invalid={invalid}
          className={`tnum w-full rounded-lg border bg-slate-50/70 px-3 py-2 pr-8 text-sm font-medium text-slate-900 transition-colors placeholder:text-slate-400 focus:border-teal-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 dark:bg-slate-900/60 dark:text-slate-100 dark:focus:border-teal-400 dark:focus:bg-slate-900 ${
            invalid
              ? 'border-red-500 bg-red-50/40 dark:border-red-500'
              : 'border-slate-200 dark:border-slate-700'
          }`}
        />
        <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400">
          ₫
        </span>
      </div>
      {invalid ? (
        <p className="text-[11px] font-medium text-red-600 dark:text-red-400">
          Nhập số nguyên không âm, tối đa 10.000 tỷ.
        </p>
      ) : (
        hint && <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">{hint}</p>
      )}
    </div>
  );
};
