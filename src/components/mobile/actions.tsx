// Azioni per telefono: tasto che si apre, barra messaggi, avviso con annulla, conferma a scorrimento.
import { ArrowUp, Camera, ChevronRight, File as FileIcon, Image as ImageIcon, Mic, Plus, Square, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cx } from "../../lib/cx";
import type { MobileAction } from "./bars";

/* ───────────── Tasto che si apre ───────────── */

export interface FabProps {
  actions: MobileAction[];
  /** Default "Aggiungi" */
  label?: string;
  className?: string;
}

/** Il tasto tondo in basso a destra: un tocco apre le sue azioni, unite in colonna. */
export function Fab({ actions, label = "Aggiungi", className }: FabProps) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onOutside);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onOutside);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={root} className={cx("ju-fab", open && "is-open", className)}>
      <div className="ju-fab__menu" inert={!open}>
        {actions.map((a) => (
          <button
            type="button"
            key={a.label}
            className={cx("ju-fab__item", a.danger && "is-danger")}
            onClick={() => {
              setOpen(false);
              a.onClick();
            }}
          >
            <a.icon size={20} />
            {a.label}
          </button>
        ))}
      </div>
      <button type="button" className="ju-fab__button" aria-label={label} aria-expanded={open} onClick={() => setOpen(!open)}>
        <Plus size={26} />
      </button>
    </div>
  );
}

/* ───────────── Barra messaggi ───────────── */

const BARS = 40;

export interface MessageBarProps {
  onSend: (text: string) => void;
  /** Con questa il + apre foto, fotocamera e file */
  onFile?: (file: File) => void;
  /** Altre voci accanto a foto e file */
  extraActions?: MobileAction[];
  /** Con queste compare il microfono. La registrazione la fa l'app: qui arriva quando inizia e quanto è durata */
  onRecordStart?: () => void;
  onRecordEnd?: (seconds: number, cancelled: boolean) => void;
  /** Volume da 0 a 1 mentre si registra; senza, l'onda si muove da sola */
  level?: number;
  placeholder?: string;
  className?: string;
}

/** Campo, allegati e registrazione nella stessa barra: il tasto tondo cambia fra microfono, invio e stop. */
export function MessageBar({ onSend, onFile, extraActions = [], onRecordStart, onRecordEnd, level, placeholder = "Messaggio", className }: MessageBarProps) {
  const [text, setText] = useState("");
  const [attaching, setAttaching] = useState(false);
  const [recording, setRecording] = useState(false);
  const [ticks, setTicks] = useState(0);
  const [bars, setBars] = useState<number[]>(() => Array(BARS).fill(6));
  const file = useRef<HTMLInputElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const levelRef = useRef(level);
  levelRef.current = level;

  useEffect(() => {
    if (!recording) return;
    const t = setInterval(() => {
      setTicks((n) => n + 1);
      setBars((b) => [...b.slice(1), 4 + (levelRef.current ?? Math.random()) * 24]);
    }, 125);
    return () => clearInterval(t);
  }, [recording]);

  const canRecord = !!onRecordEnd;
  const canAttach = !!onFile || extraActions.length > 0;
  const seconds = Math.floor(ticks / 8);
  const typed = !!text.trim();

  const pickFile = (accept: string, camera = false) => {
    const el = file.current;
    if (!el) return;
    el.accept = accept;
    if (camera) el.setAttribute("capture", "environment");
    else el.removeAttribute("capture");
    el.click();
    setAttaching(false);
  };
  const send = () => {
    if (!typed) return;
    onSend(text.trim());
    setText("");
    setAttaching(false);
    input.current?.focus();
  };
  const onMain = () => {
    if (recording) {
      setRecording(false);
      onRecordEnd?.(Math.max(1, seconds), false);
    } else if (typed || !canRecord) {
      send();
    } else {
      setAttaching(false);
      setTicks(0);
      setBars(Array(BARS).fill(6));
      setRecording(true);
      onRecordStart?.();
    }
  };
  const showSend = typed || !canRecord;

  return (
    <div className={cx("ju-message", attaching && "is-attaching", recording ? "is-recording" : showSend && "is-typed", className)}>
      <input
        ref={file}
        type="file"
        hidden
        aria-label="Scegli file"
        onChange={(e) => {
          const picked = e.target.files?.[0];
          if (picked) onFile?.(picked);
          e.target.value = "";
        }}
      />
      <div className="ju-message__box">
        {canAttach && (
          <div className="ju-message__attach" inert={!attaching}>
            {onFile && (
              <>
                <button type="button" className="ju-piece" onClick={() => pickFile("image/*")}><ImageIcon size={22} /><span>Foto</span></button>
                <button type="button" className="ju-piece" onClick={() => pickFile("image/*", true)}><Camera size={22} /><span>Scatta</span></button>
                <button type="button" className="ju-piece" onClick={() => pickFile("")}><FileIcon size={22} /><span>File</span></button>
              </>
            )}
            {extraActions.map((a) => (
              <button
                type="button"
                key={a.label}
                className="ju-piece"
                onClick={() => {
                  setAttaching(false);
                  a.onClick();
                }}
              >
                <a.icon size={22} />
                <span>{a.label}</span>
              </button>
            ))}
          </div>
        )}
        <div className="ju-message__line">
          {canAttach && (
            <button type="button" className="ju-piece ju-message__plus" aria-label="Allega" aria-expanded={attaching} onClick={() => setAttaching(!attaching)}>
              <Plus size={22} />
            </button>
          )}
          <input ref={input} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && !e.nativeEvent.isComposing && send()} placeholder={placeholder} aria-label={placeholder} />
          {canRecord && (
            <div className="ju-message__rec" inert={!recording}>
              <em />
              <span className="ju-message__time">
                {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
              </span>
              <span className="ju-message__bars">
                {bars.map((h, i) => (
                  <s key={i} style={{ height: h }} />
                ))}
              </span>
              <button
                type="button"
                aria-label="Annulla registrazione"
                onClick={() => {
                  setRecording(false);
                  onRecordEnd?.(seconds, true);
                }}
              >
                <X size={20} />
              </button>
            </div>
          )}
        </div>
      </div>
      <button type="button" className="ju-message__main" aria-label={recording ? "Ferma e invia" : showSend ? "Invia" : "Registra"} onClick={onMain}>
        <span className="ju-message__mic"><Mic size={22} /></span>
        <span className="ju-message__send"><ArrowUp size={22} /></span>
        <span className="ju-message__stop"><Square size={18} /></span>
      </button>
    </div>
  );
}

/* ───────────── Avviso con annulla ───────────── */

export interface UndoToastData {
  /** Cambia a ogni avviso, così il tempo riparte */
  id: number;
  text: string;
  undo?: () => void;
}

export interface UndoToastProps {
  data: UndoToastData | null;
  onDone: () => void;
  /** Quanto resta sullo schermo, in millisecondi */
  duration?: number;
  className?: string;
}

/** Avviso con il tasto Annulla e il tempo che resta, sopra la tab bar. */
export function UndoToast({ data, onDone, duration = 5000, className }: UndoToastProps) {
  // Il testo resta leggibile mentre l'avviso esce
  const last = useRef<UndoToastData | null>(null);
  if (data) last.current = data;
  const done = useRef(onDone);
  done.current = onDone;
  const id = data?.id;

  useEffect(() => {
    if (id === undefined) return;
    const t = setTimeout(() => done.current(), duration);
    return () => clearTimeout(t);
  }, [id, duration]);

  const shown = last.current;
  return (
    <div className={cx("ju-toast", data && "is-on", className)} role="status" inert={!data}>
      <span>{shown?.text}</span>
      {shown?.undo && (
        <button
          type="button"
          onClick={() => {
            shown.undo?.();
            onDone();
          }}
        >
          Annulla
        </button>
      )}
      {data && <u key={data.id} style={{ animationDuration: `${duration}ms` }} />}
    </div>
  );
}

/* ───────────── Conferma a scorrimento ───────────── */

const KNOB = 72;

export interface SlideConfirmProps {
  label: string;
  /** Il testo che resta dopo la conferma */
  doneLabel: string;
  onConfirm: () => void;
  className?: string;
}

/** Per le cose che non si annullano: si trascina fino in fondo. Da tastiera basta Invio. */
export function SlideConfirm({ label, doneLabel, onConfirm, className }: SlideConfirmProps) {
  const box = useRef<HTMLDivElement>(null);
  const startX = useRef<number | null>(null);
  const [width, setWidth] = useState(KNOB);
  const [dragging, setDragging] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const max = () => (box.current?.clientWidth ?? 300) - 10;
  const finish = () => {
    setConfirmed(true);
    setWidth(max());
    setTimeout(onConfirm, 700);
  };
  const onUp = () => {
    if (startX.current === null || confirmed) return;
    startX.current = null;
    setDragging(false);
    if (width > max() * 0.85) finish();
    else setWidth(KNOB);
  };

  return (
    <div className={cx("ju-slide", className)} ref={box}>
      <span className="ju-slide__label" style={{ opacity: confirmed ? 0 : 1 - (width - KNOB) / 160 }}>
        {label}
      </span>
      <button
        type="button"
        className="ju-slide__knob"
        aria-label={`${label}. Trascina, o premi Invio`}
        style={{ width, transition: dragging ? "none" : undefined }}
        onPointerDown={(e) => {
          if (confirmed) return;
          startX.current = e.clientX;
          setDragging(true);
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (startX.current !== null && !confirmed) setWidth(Math.max(KNOB, Math.min(max(), KNOB + e.clientX - startX.current)));
        }}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !confirmed) finish();
        }}
      >
        {confirmed ? doneLabel : <ChevronRight size={24} />}
      </button>
    </div>
  );
}
