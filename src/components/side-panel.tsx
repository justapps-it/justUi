// Il pannello laterale per vedere e modificare un contenuto, come la personalizzazione dei widget
// e la configurazione 2FA di login.ticly.it: su desktop entra da destra dentro la finestra app,
// sul telefono diventa un bottom sheet. Mette insieme Drawer, BottomSheet e DrawerHeader.
import type { LucideIcon } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { BottomSheet, Drawer, DrawerHeader } from "./overlays";

/** Sotto questa larghezza il pannello diventa un bottom sheet, come nella dashboard */
export const SIDE_PANEL_COMPACT_QUERY = "(max-width: 860px)";

/** true quando lo schermo è stretto (sul server sempre false) */
export function useCompactLayout(query: string = SIDE_PANEL_COMPACT_QUERY) {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export interface SidePanelProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  subtitle?: ReactNode;
  icon?: LucideIcon;
  /** "panel": 384px, come la personalizzazione dei widget. "split": 420px, come la configurazione 2FA */
  variant?: "panel" | "split";
  /** Azioni in fondo, sempre visibili: di solito Annulla e Salva */
  footer?: ReactNode;
  children: ReactNode;
  /** Forza il bottom sheet (true) o il pannello (false); di default dipende dallo schermo */
  compact?: boolean;
  /** Default "Chiudi pannello" */
  closeLabel?: string;
  className?: string;
}

/**
 * Pannello per vedere o modificare un contenuto. Va messo dentro AppWindow, dopo MainContent.
 * Esc lo chiude; all'apertura il primo campo riceve il focus.
 */
export function SidePanel({ open, onClose, title, subtitle, icon, variant = "panel", footer, children, compact, closeLabel, className }: SidePanelProps) {
  const screenCompact = useCompactLayout();
  const isSheet = compact ?? screenCompact;
  const titleId = useId();
  const bodyRef = useRef<HTMLDivElement>(null);

  // Esc chiude; il focus va al primo campo, così si può scrivere subito
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const t = window.setTimeout(() => {
      bodyRef.current?.querySelector<HTMLElement>("input, textarea, select, [contenteditable=true]")?.focus({ preventScroll: true });
    }, 360);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(t);
    };
  }, [open, onClose]);

  const content = (
    <div className={variant === "split" ? "arc-side-panel arc-side-panel--split" : "arc-side-panel"} role="dialog" aria-labelledby={titleId}>
      <div className="arc-side-panel__header" id={titleId}>
        <DrawerHeader icon={icon} title={title} subtitle={subtitle} onClose={onClose} closeLabel={closeLabel} />
      </div>
      <div className="arc-side-panel__body" ref={bodyRef}>
        {children}
      </div>
      {footer && <div className="arc-side-panel__footer">{footer}</div>}
    </div>
  );

  if (isSheet) {
    return (
      <BottomSheet open={open} onClose={onClose}>
        {content}
      </BottomSheet>
    );
  }

  return (
    <Drawer open={open} variant={variant} className={className ? `arc-side-panel-host ${className}` : "arc-side-panel-host"}>
      {content}
    </Drawer>
  );
}

/**
 * Lo stato del pannello: quale contenuto è aperto e le prop da dare alla finestra.
 *
 *   const panel = useSidePanel<Utente>()
 *   <AppWindow {...panel.windowProps}>
 *     <MainContent {...panel.mainProps}>… onClick={() => panel.show(utente)}</MainContent>
 *     <SidePanel open={panel.open} onClose={panel.close} title={panel.item?.nome}>…</SidePanel>
 *   </AppWindow>
 */
export function useSidePanel<T = true>() {
  const [item, setItem] = useState<T | null>(null);
  const compact = useCompactLayout();
  const open = item !== null;
  const show = useCallback((next: T) => setItem(() => next), []);
  const close = useCallback(() => setItem(null), []);
  // Su desktop la finestra si allarga e i contenuti stringono gli angoli verso il pannello
  const docked = open && !compact;

  return {
    /** Il contenuto aperto, o null */
    item,
    open,
    show,
    close,
    /** Aggiorna il contenuto aperto, es. mentre si scrive in un campo */
    update: setItem,
    windowProps: { editMode: docked },
    mainProps: { drawerOpen: docked },
  };
}
