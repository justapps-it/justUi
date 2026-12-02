// Contenitore e intestazione delle sezioni. Su schermo largo l'intestazione è classica:
// titolo e sottotitolo a sinistra, bottoni a destra. Sotto i 700px diventa l'app bar delle app,
// con il titolo libero in cima che, scorrendo, si chiude in una cornice e resta in alto.
import { isValidElement, useEffect, useRef, useState, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { ChevronLeft } from "lucide-react";
import { cx } from "../lib/cx";
import { Button } from "./button";
import { AppBar, type MobileAction } from "./mobile/bars";

export interface ViewProps extends ComponentProps<"div"> {
  /** Dissolvenza d'ingresso (`.animate-fade-in`), attiva di default */
  animated?: boolean;
}

/** Contenitore di una sezione (`.view-container`) */
export function View({ animated = true, className, ...props }: ViewProps) {
  return <div className={cx("view-container", animated && "animate-fade-in", className)} {...props} />;
}

export interface ViewHeaderProps {
  title: ReactNode;
  subtitle?: ReactNode;
  /** Icone nella cornice a destra ({ icon, label, onClick }), oppure un elemento (es. un Button) sotto il titolo */
  actions?: MobileAction[] | ReactNode;
  /** L'iniziale o l'immagine del profilo, a sinistra nella cornice */
  avatar?: ReactNode;
  onProfile?: () => void;
  /** Freccia indietro: la barra resta sempre in cornice */
  onBack?: () => void;
  /** Forza la cornice. Di base segue lo scorrimento */
  framed?: boolean;
  /** Contenuto sotto il sottotitolo (es. HealthBar) */
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

const isActionList = (a: unknown): a is MobileAction[] => Array.isArray(a) && a.every((x) => x && typeof x === "object" && !isValidElement(x) && "onClick" in x);

// Il primo contenitore che scorre sopra al titolo; null vuol dire la pagina
function scrollParent(el: HTMLElement): HTMLElement | null {
  for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
    if (/(auto|scroll|overlay)/.test(getComputedStyle(p).overflowY)) return p;
  }
  return null;
}

/** Titolo della sezione: classico su schermo largo, app bar sul telefono */
export function ViewHeader({ title, subtitle, actions, avatar, onProfile, onBack, framed, children, className, style }: ViewHeaderProps) {
  const mark = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);

  // Un segno invisibile sopra il titolo: quando esce dall'area visibile la barra va in cornice
  useEffect(() => {
    const el = mark.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setScrolled(!e.isIntersecting && e.boundingClientRect.bottom <= (e.rootBounds?.top ?? 0) + 1), { root: scrollParent(el) });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const icons = isActionList(actions) ? actions : undefined;
  const extra = icons ? null : (actions as ReactNode);
  return (
    <>
      {/* Schermo largo */}
      <div className={cx("view-header ju-view-classic", className)} style={style}>
        <div className="ju-view-classic__text">
          {onBack && (
            <Button variant="secondary" size="sm" className="ju-view-classic__back" onClick={onBack}>
              <ChevronLeft size={16} /> Indietro
            </Button>
          )}
          <h2 className="view-title">{title}</h2>
          {subtitle && <p className="view-subtitle">{subtitle}</p>}
        </div>
        {(icons || extra) && (
          <div className="ju-view-classic__actions">
            {icons?.map(({ icon: Icon, label, onClick, danger }) => (
              <Button key={label} variant={danger ? "danger" : "secondary"} size="sm" onClick={onClick}>
                <Icon size={16} /> {label}
              </Button>
            ))}
            {extra}
          </div>
        )}
        {children && <div className="ju-view-classic__below">{children}</div>}
      </div>

      {/* Telefono */}
      <div ref={mark} className="ju-view-mark" aria-hidden="true" />
      <AppBar
        className={cx("ju-appbar--view", className)}
        title={title}
        subtitle={subtitle}
        avatar={avatar}
        onProfile={onProfile}
        onBack={onBack}
        actions={icons}
        framed={framed ?? scrolled}
        style={style}
      />
      {(subtitle || extra || children) && (
        <div className="ju-view-below">
          {subtitle && <p className="view-subtitle">{subtitle}</p>}
          {extra && <div className="ju-view-below__actions">{extra}</div>}
          {children}
        </div>
      )}
    </>
  );
}
