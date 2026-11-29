import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface DateRangeCalendarProps {
  value: string;
  onChange: (formatted: string) => void;
}

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function toKey(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatReadable(key: string) {
  const [y, m, d] = key.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
}

export function DateRangeCalendar({ value, onChange }: DateRangeCalendarProps) {
  const today = useMemo(() => new Date(), []);
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [startKey, setStartKey] = useState<string>('');
  const [endKey, setEndKey] = useState<string>('');

  const monthLabel = useMemo(
    () =>
      new Date(viewYear, viewMonth, 1).toLocaleDateString([], {
        month: 'long',
        year: 'numeric',
      }),
    [viewYear, viewMonth]
  );

  const cells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const prevMonthDays = new Date(viewYear, viewMonth, 0).getDate();

    const list: { key: string; day: number; inMonth: boolean }[] = [];
    for (let i = firstDay - 1; i >= 0; i--) {
      const d = new Date(viewYear, viewMonth - 1, prevMonthDays - i);
      list.push({ key: toKey(d), day: d.getDate(), inMonth: false });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const d = new Date(viewYear, viewMonth, day);
      list.push({ key: toKey(d), day, inMonth: true });
    }
    const remaining = 42 - list.length;
    for (let day = 1; day <= remaining; day++) {
      const d = new Date(viewYear, viewMonth + 1, day);
      list.push({ key: toKey(d), day, inMonth: false });
    }
    return list;
  }, [viewYear, viewMonth]);

  const handleDayClick = (key: string) => {
    if (!startKey || (startKey && endKey)) {
      setStartKey(key);
      setEndKey('');
      onChange(formatReadable(key));
      return;
    }
    if (key < startKey) {
      setEndKey(startKey);
      setStartKey(key);
      onChange(`${formatReadable(key)} → ${formatReadable(startKey)}`);
    } else if (key === startKey) {
      setEndKey('');
      onChange(formatReadable(key));
    } else {
      setEndKey(key);
      onChange(`${formatReadable(startKey)} → ${formatReadable(key)}`);
    }
  };

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  return (
    <div className="eb-calendar">
      <div className="eb-cal-header">
        <button type="button" className="eb-cal-nav" onClick={prevMonth} aria-label="Previous month">
          <ChevronLeft size={15} />
        </button>
        <span className="eb-cal-title">{monthLabel}</span>
        <button type="button" className="eb-cal-nav" onClick={nextMonth} aria-label="Next month">
          <ChevronRight size={15} />
        </button>
      </div>

      <div className="eb-cal-weekdays">
        {WEEKDAYS.map((wd) => (
          <span key={wd}>{wd}</span>
        ))}
      </div>

      <div className="eb-cal-grid">
        {cells.map((cell) => {
          const isStart = cell.key === startKey;
          const isEnd = cell.key === endKey;
          const inRange =
            Boolean(startKey && endKey) && cell.key > startKey && cell.key < endKey;
          return (
            <button
              key={cell.key}
              type="button"
              onClick={() => handleDayClick(cell.key)}
              className={`eb-cal-day ${!cell.inMonth ? 'is-muted' : ''} ${
                inRange ? 'is-in-range' : ''
              } ${isStart ? 'is-start' : ''} ${isEnd ? 'is-end' : ''}`}
            >
              <span>{cell.day}</span>
            </button>
          );
        })}
      </div>

      {value && (
        <div className="eb-cal-selected">
          Selected: <strong>{value}</strong>
        </div>
      )}
    </div>
  );
}
