// Il calendario di ticly Do: un'unica forma con angoli esterni grandi e giunzioni strette;
// solo il giorno scelto diventa una pillola.
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { cx } from "../../lib/cx";

const MONTHS = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
const capitalize = (s: string) => s[0].toUpperCase() + s.slice(1);
const toDate = (day: string) => new Date(`${day}T12:00`);

/** I giorni sono stringhe "AAAA-MM-GG" nell'ora locale, senza fuso */
export const isoDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const addDays = (day: string, n: number) => {
  const d = toDate(day);
  d.setDate(d.getDate() + n);
  return isoDay(d);
};

/** Il lunedì della settimana */
export const mondayOf = (day: string) => addDays(day, -((toDate(day).getDay() + 6) % 7));

/** Il primo giorno del mese, spostato di n mesi */
export const shiftMonth = (day: string, n: number) => {
  const d = toDate(day);
  return isoDay(new Date(d.getFullYear(), d.getMonth() + n, 1));
};

export const dayLabel = (day: string, short = false) => capitalize(toDate(day).toLocaleDateString("it-IT", { weekday: short ? "short" : "long", day: "numeric", month: "long" }));
export const monthLabel = (day: string) => `${capitalize(MONTHS[toDate(day).getMonth()])} ${toDate(day).getFullYear()}`;

// Oggi dipende da chi guarda: sul server non si segna nessun giorno
const noSubscribe = () => () => {};
const useToday = () => useSyncExternalStore(noSubscribe, () => isoDay(new Date()), () => "");

export interface DayRange {
  from?: string;
  to?: string;
}

export interface DayMarks {
  /** Barrette (fino a due), es. gli eventi */
  bars?: number;
  /** Puntino, es. le attività */
  dot?: boolean;
}

/* ───────────── Testata ───────────── */

export interface CalendarHeaderProps {
  title: string;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
}

/** Titolo a sinistra, frecce e oggi in un gruppo unito. */
export function CalendarHeader({ title, onPrev, onNext, onToday }: CalendarHeaderProps) {
  return (
    <div className="ju-cal-header">
      <b aria-live="polite">{title}</b>
      <div className="ju-cal-header__group">
        <button type="button" className="ju-piece" aria-label="Precedente" onClick={onPrev}><ChevronLeft size={20} /></button>
        <button type="button" className="ju-piece" aria-label="Vai a oggi" onClick={onToday}><CalendarDays size={19} /></button>
        <button type="button" className="ju-piece" aria-label="Successivo" onClick={onNext}><ChevronRight size={20} /></button>
      </div>
    </div>
  );
}

/* ───────────── Mese ───────────── */

export interface MonthGridProps {
  /** Un giorno qualsiasi del mese da mostrare */
  month: string;
  /** Il giorno o l'intervallo scelto */
  range: DayRange;
  onPick: (day: string) => void;
  /** Segni sotto al numero */
  marks?: (day: string) => DayMarks | undefined;
  className?: string;
}

export function MonthGrid({ month, range, onPick, marks, className }: MonthGridProps) {
  const today = useToday();
  const first = shiftMonth(month, 0);
  const start = mondayOf(first);
  const monthIndex = toDate(first).getMonth();
  const weeks = toDate(addDays(start, 35)).getMonth() === monthIndex ? 6 : 5;
  const last = weeks * 7 - 1;
  const { from, to } = range;

  return (
    <div className={cx("ju-month", className)}>
      {["L", "M", "M", "G", "V", "S", "D"].map((d, i) => (
        <span className="ju-month__weekday" key={i}>{d}</span>
      ))}
      {Array.from({ length: weeks * 7 }, (_, i) => {
        const day = addDays(start, i);
        const date = toDate(day);
        const inside = !!from && !!to && day >= from && day <= to;
        const edge = inside && (day === from || day === to);
        const mark = marks?.(day);
        const corner = i === 0 ? "is-tl" : i === 6 ? "is-tr" : i === last - 6 ? "is-bl" : i === last ? "is-br" : "";
        return (
          <button
            type="button"
            key={day}
            className={cx("ju-day", corner, date.getMonth() !== monthIndex && "is-out", day === today && "is-today", inside && !edge && "is-between", edge && "is-selected")}
            aria-pressed={inside}
            aria-current={day === today ? "date" : undefined}
            aria-label={`${date.getDate()} ${MONTHS[date.getMonth()]}`}
            onClick={() => onPick(day)}
          >
            <span>{date.getDate()}</span>
            {mark && (
              <span className="ju-day__marks">
                {Array.from({ length: Math.min(2, mark.bars ?? 0) }, (_, n) => (
                  <i key={n} className="is-bar" />
                ))}
                {mark.dot && <i />}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/* ───────────── Intervallo ───────────── */

export interface RangeCalendarProps {
  value: DayRange;
  onChange: (range: DayRange) => void;
  /** Il mese mostrato all'apertura, se non c'è ancora una scelta */
  defaultMonth?: string;
  className?: string;
}

/** Due tocchi scelgono dal primo all'ultimo giorno. */
export function RangeCalendar({ value, onChange, defaultMonth, className }: RangeCalendarProps) {
  const [month, setMonth] = useState(() => value.from ?? defaultMonth ?? isoDay(new Date()));
  const firstTap = useRef<string | null>(null);

  useEffect(() => {
    if (!value.from) firstTap.current = null;
  }, [value.from]);

  const onPick = (day: string) => {
    setMonth(day);
    const first = firstTap.current;
    if (first === null) {
      firstTap.current = day;
      onChange({ from: day, to: day });
      return;
    }
    firstTap.current = null;
    onChange(day < first ? { from: day, to: first } : { from: first, to: day });
  };

  return (
    <div className={cx("ju-calendar", className)}>
      <CalendarHeader title={monthLabel(month)} onPrev={() => setMonth(shiftMonth(month, -1))} onNext={() => setMonth(shiftMonth(month, 1))} onToday={() => setMonth(isoDay(new Date()))} />
      <MonthGrid month={month} range={value} onPick={onPick} />
    </div>
  );
}

/* ───────────── Settimana ───────────── */

export interface WeekRowsProps {
  /** Il giorno scelto: si vede la sua settimana */
  day: string;
  onPick: (day: string) => void;
  /** I titoli degli impegni di un giorno */
  items: (day: string) => string[];
  className?: string;
}

/** Sette righe unite, una per giorno. */
export function WeekRows({ day, onPick, items, className }: WeekRowsProps) {
  const today = useToday();
  const monday = mondayOf(day);
  return (
    <div className={cx("ju-list", className)}>
      {Array.from({ length: 7 }, (_, i) => {
        const d = addDays(monday, i);
        const list = items(d);
        return (
          <div className={cx("ju-row ju-week-row", d === day && "is-selected")} key={d}>
            <button type="button" className="ju-row__main" aria-label={dayLabel(d)} onClick={() => onPick(d)}>
              <span className={cx("ju-week-row__day", d === today && "is-today")}>
                <small>{toDate(d).toLocaleDateString("it-IT", { weekday: "short" })}</small>
                <b>{toDate(d).getDate()}</b>
              </span>
              <span className="ju-week-row__items">
                {!list.length && <em>Libero</em>}
                {list.slice(0, 2).map((text, n) => (
                  <s key={n}>{text}</s>
                ))}
                {list.length > 2 && <em>{list.length === 3 ? "e un’altra" : `e altre ${list.length - 2}`}</em>}
              </span>
            </button>
          </div>
        );
      })}
    </div>
  );
}
