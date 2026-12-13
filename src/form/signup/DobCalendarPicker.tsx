'use client';

import clsx from 'clsx';
import dayjs from 'dayjs';
import styles from './DobCalendarPicker.module.css';
import Input from '@/components/primitive/input/Input';
import { useRef, useState, useEffect, useMemo } from 'react';
import { DobCalendarPickerProps, ThemedDropdownProps } from './interface';
import { generateCalendarMatrix, DAYS_OF_WEEK } from '@/components/composite/calendar/utils';
import { FaCalendarDays, FaChevronLeft, FaChevronRight, FaChevronDown } from 'react-icons/fa6';
import { MONTH_OPTIONS, generateYearOptions, formatDisplayDate, isFutureDate, handleSelectDob, handleMonthChange, handleYearChange } from './utils';

function ThemedDropdown({ value, options, onChange }: ThemedDropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    if (menuRef.current) {
      const selected = menuRef.current.querySelector(`.${styles.dropdown__item__selected}`);
      if (selected) {
        (selected as HTMLElement).scrollIntoView({ block: 'nearest' });
      }
    }

    const handleClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open]);

  const selectedOption = options.find((o) => o.value === value);

  return (
    <div ref={containerRef} className={styles.dropdown__container}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={clsx(styles.dropdown__btn, { [styles.dropdown__btn__open]: open })}
      >
        <span>{selectedOption?.label}</span>
        <FaChevronDown
          size={8}
          className={clsx(styles.dropdown__chevron, { [styles.open]: open })}
        />
      </button>

      {open && (
        <div ref={menuRef} className={styles.dropdown__menu}>
          {options.map((opt) => (
            <div
              key={opt.value}
              onClick={() => {
                onChange(opt.value);
                setOpen(false);
              }}
              className={clsx(styles.dropdown__item, {
                [styles.dropdown__item__selected]: opt.value === value
              })}
            >
              {opt.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function DobCalendarPicker({ name, value, helper, required, onBlur, onChange }: DobCalendarPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const yearOptions = useMemo(() => generateYearOptions(), []);
  const selectedDate = useMemo(() => (value ? dayjs(value) : null), [value]);
  const [currentMonth, setCurrentMonth] = useState<dayjs.Dayjs>(value ? dayjs(value) : dayjs().year(2000).month(0).date(1));

  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        onBlur?.();
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [isOpen, onBlur]);

  const days = useMemo(() => generateCalendarMatrix(currentMonth, selectedDate), [currentMonth, selectedDate]);


  const displayText = formatDisplayDate(value);

  return (
    <div ref={containerRef} className={styles.container}>
      {name && <input type="hidden" name={name} value={value || ''} />}

      <div
        onClick={() => {
          setIsOpen((prev) => {
            if (!prev && value && dayjs(value).isValid()) {
              setCurrentMonth(dayjs(value));
            }
            return !prev;
          });
        }}
      >
        <Input
          readOnly
          helper={helper}
          required={required}
          value={displayText}
          label="Date of Birth"
          placeholder="Select date of birth"
          left={<FaCalendarDays size={14} />}
          right={
            <span className={clsx(styles.trigger__chevron, { [styles.open]: isOpen })}>
              <FaChevronDown size={11} />
            </span>
          }
          className={styles.clickable__input}
        />
      </div>

      {isOpen && (
        <div className={styles.popup}>
          <div className={styles.header}>
            <button
              type="button"
              className={styles.nav__btn}
              onClick={() => setCurrentMonth((prev) => prev.subtract(1, 'month'))}
              title="Previous month"
            >
              <FaChevronLeft size={10} />
            </button>

            <div className={styles.selectors}>
              <ThemedDropdown
                value={currentMonth.month()}
                options={MONTH_OPTIONS}
                onChange={(month) => handleMonthChange(month, setCurrentMonth)}
              />

              <ThemedDropdown
                value={currentMonth.year()}
                options={yearOptions}
                onChange={(year) => handleYearChange(year, setCurrentMonth)}
              />
            </div>

            <button
              type="button"
              className={styles.nav__btn}
              onClick={() => setCurrentMonth((prev) => prev.add(1, 'month'))}
              title="Next month"
            >
              <FaChevronRight size={10} />
            </button>
          </div>

          <hr className={styles.fading__line} />

          <div className={styles.weekdays}>
            {DAYS_OF_WEEK.map((d, i) => (
              <span key={i} className={styles.weekday}>
                {d}
              </span>
            ))}
          </div>

          <div className={styles.days__grid}>
            {days.map((day, i) => {
              const isFuture = isFutureDate(day.date);
              return (
                <button
                  key={i}
                  type="button"
                  disabled={isFuture}
                  onClick={() => handleSelectDob({ date: day.date, onChange, setIsOpen })}
                  className={clsx(styles.day__btn, {
                    [styles.other__month]: !day.isCurrentMonth,
                    [styles.selected]: day.isSelected,
                    [styles.disabled]: isFuture
                  })}
                >
                  {day.dayNumber}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
