// Righe con interruttore e righe finte di caricamento. La lista vera è List / ListItem.
import { cx } from "../../lib/cx";

/* ───────────── Impostazioni ───────────── */

export interface SettingRowProps {
  title: string;
  subtitle?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  /** Scelte che si aprono sotto la riga quando è attiva */
  options?: string[];
  value?: string;
  onValueChange?: (value: string) => void;
  className?: string;
}

/** Riga con interruttore, da mettere dentro List: quando si accende apre le sue scelte, unite come la tab bar. */
export function SettingRow({ title, subtitle, checked, onCheckedChange, options, value, onValueChange, className }: SettingRowProps) {
  return (
    <div className={cx("accordion-stack-item ju-setting", checked && "is-on", className)}>
      <button type="button" className="ju-setting__main" role="switch" aria-checked={checked} onClick={() => onCheckedChange(!checked)}>
        <span className="ju-row__text">
          <b>{title}</b>
          {subtitle && <i>{subtitle}</i>}
        </span>
        <span className="ju-setting__toggle" />
      </button>
      {options && (
        <div className="ju-setting__options" inert={!checked} role="group" aria-label={title}>
          {options.map((o) => (
            <button type="button" key={o} aria-pressed={o === value} className={cx("ju-piece", o === value && "is-active")} onClick={() => onValueChange?.(o)}>
              {o}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ───────────── Caricamento ───────────── */

/** Righe finte mentre arrivano i dati: stessa forma di List. */
export function SkeletonList({ rows = 7, className }: { rows?: number; className?: string }) {
  return (
    <div className={cx("accordion-stack-group ju-skeleton", className)} aria-busy="true" aria-label="Caricamento">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="accordion-stack-item" style={{ animationDelay: `${i * 0.12}s` }}>
          <div className="accordion-stack-trigger">
            <span className="ju-row__icon" />
            <span className="ju-row__text">
              <b style={{ width: `${34 + ((i * 13) % 24)}%` }} />
              <i style={{ width: `${55 + ((i * 17) % 30)}%` }} />
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
