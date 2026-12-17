import React, { useEffect, useId, useState } from 'react';
import { fmtNumber, isValidMoney, parseMoney } from '../../engine';
import { FieldLabel } from './FormControls';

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
  const autoId = useId();
  const controlId = id || autoId;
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
    <div className={`flex h-full flex-col ${className}`}>
      <FieldLabel htmlFor={controlId} label={label} helpKey={helpKey} />
      <div className="relative">
        <input
          id={controlId}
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
          className={`tnum h-10 w-full rounded-lg border bg-slate-50/70 px-3 pr-8 text-sm font-medium text-slate-900 transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-teal-700 focus:bg-white focus:ring-2 focus:ring-teal-600/15 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 dark:bg-slate-900/60 dark:text-slate-100 dark:hover:border-slate-600 dark:focus:border-teal-400 dark:focus:bg-slate-900 dark:focus:ring-teal-400/15 ${
            invalid
              ? 'border-red-500 bg-red-50/40 focus:border-red-500 focus:ring-red-500/15 dark:border-red-500'
              : 'border-slate-200 dark:border-slate-700'
          }`}
        />
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400 dark:text-slate-500">
          ₫
        </span>
      </div>
      {invalid ? (
        <p className="mt-1 text-[11px] font-medium text-red-600 dark:text-red-400">
          Nhập số nguyên không âm, tối đa 10.000 tỷ.
        </p>
      ) : (
        hint && (
          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
            {hint}
          </p>
        )
      )}
    </div>
  );
};
