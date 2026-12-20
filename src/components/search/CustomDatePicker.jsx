'use client';

import { forwardRef } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { FiCalendar } from 'react-icons/fi';

export default function CustomDatePicker({
  value,
  onChange,
  placeholder = 'Select date',
  required = false,
  className = '',
}) {
  const CustomInput = forwardRef(({ value: displayVal, onClick }, ref) => (
    <button
      className={`w-full h-11 px-3.5 bg-ink-raised text-left rounded-[10px] border border-ink-primary/[0.08] hover:border-ink-primary/[0.16] text-sm font-normal cursor-pointer transition-colors duration-150 flex items-center justify-between gap-2 tabular-nums ${className}`}
      onClick={onClick}
      ref={ref}
      type="button"
    >
      <span className={displayVal ? 'text-ink-primary font-mono text-xs sm:text-sm' : 'text-ink-muted'}>
        {displayVal || placeholder}
      </span>
      <FiCalendar size={16} strokeWidth={1.5} className="text-ink-muted shrink-0" />
    </button>
  ));

  CustomInput.displayName = 'CustomInput';

  return (
    <div className="w-full custom-datepicker-wrapper relative z-40">
      <DatePicker
        selected={value ? new Date(value) : null}
        onChange={(date) => {
          if (date) {
            const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
              .toISOString()
              .split('T')[0];
            onChange(localDate);
          } else {
            onChange('');
          }
        }}
        customInput={<CustomInput />}
        minDate={new Date()}
        monthsShown={typeof window !== 'undefined' && window.innerWidth >= 768 ? 2 : 1}
        dateFormat="dd MMM yyyy"
        calendarClassName="custom-calendar-glass"
        wrapperClassName="w-full"
        popperPlacement="bottom-start"
      />
    </div>
  );
}
