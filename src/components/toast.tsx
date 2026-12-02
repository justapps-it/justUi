// Avvisi automatici per siti e app: basta chiamare toast("Fatto") da qualsiasi punto.
// Il primo avviso monta da solo il contenitore in fondo alla pagina (sopra la tab bar se c'è).
import { useEffect, useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import { cx } from "../lib/cx";
import { UndoToast, type UndoToastData } from "./mobile/actions";

export interface ToastOptions {
  /** Con questa compare il tasto Annulla */
  undo?: () => void;
  /** Quanto resta sullo schermo, in millisecondi. Default 5000 */
  duration?: number;
}

type Current = (UndoToastData & { duration: number }) | null;

let current: Current = null;
let nextId = 1;
let mounted = 0;
let autoRoot = false;
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const read = () => current;
const readServer = () => null;

/** Mostra un avviso. Ne resta uno solo: il nuovo prende il posto del vecchio. */
export function toast(text: string, options: ToastOptions = {}) {
  current = { id: nextId++, text, undo: options.undo, duration: options.duration ?? 5000 };
  emit();
  // Nessun Toaster nella pagina: se ne crea uno da solo
  if (!mounted && !autoRoot && typeof document !== "undefined") {
    autoRoot = true;
    const host = document.createElement("div");
    host.dataset.juToaster = "";
    document.body.appendChild(host);
    createRoot(host).render(<Toaster />);
  }
  return current.id;
}

/** Chiude l'avviso aperto */
toast.dismiss = () => {
  current = null;
  emit();
};

export interface ToasterProps {
  className?: string;
}

/** Facoltativo: mettilo una volta nel layout se vuoi decidere tu dove sta. Senza, toast() lo crea da solo. */
export function Toaster({ className }: ToasterProps) {
  const data = useSyncExternalStore(subscribe, read, readServer);
  useEffect(() => {
    mounted++;
    return () => {
      mounted--;
    };
  }, []);
  return <UndoToast className={cx("ju-toast--global", className)} data={data} duration={data?.duration} onDone={toast.dismiss} />;
}
