'use client';

import React from 'react';

interface NumericInputProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  className?: string;
  id?: string;
  ariaLabel?: string;
  allowDecimal?: boolean;
  maxLength?: number;
}

/**
 * Custom numeric input using type="text" + inputMode="decimal" to avoid
 * raw <input type="number"> leading-zero ("01") and backspace quirks on mobile.
 */
export function NumericInput({
  value,
  onChange,
  placeholder = '0',
  className = '',
  id,
  ariaLabel,
  allowDecimal = true,
  maxLength = 6,
}: NumericInputProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let next = e.target.value;
    if (allowDecimal) {
      next = next.replace(/[^0-9.]/g, '');
      const parts = next.split('.');
      if (parts.length > 2) {
        next = `${parts[0]}.${parts.slice(1).join('')}`;
      }
    } else {
      next = next.replace(/[^0-9]/g, '');
    }
    if (next.length > 1 && next.startsWith('0') && !next.startsWith('0.')) {
      next = next.replace(/^0+/, '') || '0';
    }
    if (next.length <= maxLength) {
      onChange(next);
    }
  };

  return (
    <input
      id={id}
      type="text"
      inputMode={allowDecimal ? 'decimal' : 'numeric'}
      value={value}
      onChange={handleChange}
      placeholder={placeholder}
      aria-label={ariaLabel}
      autoComplete="off"
      className={className}
    />
  );
}
