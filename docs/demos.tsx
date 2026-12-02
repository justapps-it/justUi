// Le anteprime dei componenti condivisi da siti e app: solo i componenti, senza cornici da telefono
import { AnimatePresence } from "framer-motion";
import { Archive, Bell, CalendarDays, House, ListChecks, MessageCircle, Mic, Pause, Pencil, Pin, Play, Plus, Search, Square, SquareCheck, Trash2 } from "lucide-react";
import { useEffect, useState, useSyncExternalStore, type ComponentType, type ReactNode } from "react";
import {
  addDays, AppBar, Button, CalendarHeader, Fab, isoDay, List, ListItem, MessageBar, MonthGrid, monthLabel, RangeCalendar,
  SettingRow, shiftMonth, SkeletonList, SlideConfirm, TabBar, toast, View, ViewHeader, WeekRows, type DayMarks, type DayRange, type TabBarItem,
} from "../src";

const noop = () => {};

/** Un riquadro alto quanto serve: le barre fisse si appoggiano ai suoi bordi */
function Box({ children, height }: { children: ReactNode; height: number }) {
  return (
    <div className="ju-demo-box" style={{ height }}>
      {children}
    </div>
  );
}

// Oggi dipende da chi guarda: la pagina scritta dal server usa un giorno fisso e poi si ricostruisce
const noSubscribe = () => noop;
function withToday(Demo: ComponentType<{ today: string }>) {
  return function WithToday() {
    const today = useSyncExternalStore(noSubscribe, () => isoDay(new Date()), () => "2026-12-01");
    return <Demo key={today} today={today} />;
  };
}

const TABS: TabBarItem[] = [
  { id: "home", label: "Home", icon: House },
  { id: "attivita", label: "Attività", icon: ListChecks, badge: 3 },
  { id: "calendario", label: "Calendario", icon: CalendarDays },
  { id: "chat", label: "Chat", icon: MessageCircle, dot: true },
];

const ROWS = [
  { id: "1", title: "Spesa per la cena", subtitle: "Oggi alle 18:30" },
  { id: "2", title: "Chiamare il medico", subtitle: "Oggi, quando puoi" },
  { id: "3", title: "Prenotare il treno", subtitle: "Domani mattina" },
  { id: "4", title: "Regalo per Giulia", subtitle: "Entro sabato" },
  { id: "5", title: "Cambiare la lampadina", subtitle: "Senza data" },
  { id: "6", title: "Pagare la palestra", subtitle: "Lunedì" },
  { id: "7", title: "Rispondere a Marco", subtitle: "Lunedì" },
  { id: "8", title: "Rivedere il contratto", subtitle: "Martedì alle 10:00" },
];

/* ───────────── Viste e barre ───────────── */

/** Una vista che scorre: il titolo si chiude in cornice come l'app bar */
export function ViewDemo() {
  return (
    <div className="ju-demo-scroll">
      <View animated={false}>
        <ViewHeader
          title="Attività"
          subtitle="8 da fare"
          avatar="G"
          onProfile={noop}
          actions={[
            { icon: Search, label: "Cerca", onClick: noop },
            { icon: Bell, label: "Notifiche", onClick: noop },
          ]}
        />
        <List>
          {ROWS.map((r) => (
            <ListItem key={r.id} icon={<SquareCheck size={20} />} title={r.title} description={r.subtitle} onClick={noop} />
          ))}
        </List>
      </View>
    </div>
  );
}

export function AppBarDemo() {
  // Un'azione sola: la barra sta comoda anche nell'anteprima stretta del telefono
  const actions = [{ icon: Search, label: "Cerca", onClick: noop }];
  return (
    <div className="ju-demo-stack">
      <Box height={104}>
        <AppBar title="Attività" subtitle="5 da fare" avatar="G" onProfile={noop} actions={actions} />
      </Box>
      <Box height={104}>
        <AppBar title="Attività" subtitle="5 da fare" avatar="G" onProfile={noop} actions={actions} framed />
      </Box>
      <Box height={104}>
        <AppBar title="Notifiche" subtitle="3 nuove" onBack={noop} actions={[{ icon: Trash2, label: "Svuota", onClick: noop }]} />
      </Box>
    </div>
  );
}

const TAB_STATES: [string, string][] = [
  ["tabs", "Schede"],
  ["search", "Ricerca"],
  ["select", "Selezione"],
  ["action", "Azione"],
  ["activity", "In corso"],
  ["edit", "Modifica"],
  ["steps", "Passi"],
];

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export function TabBarDemo() {
  const [state, setState] = useState("tabs");
  const [tab, setTab] = useState("home");
  const [query, setQuery] = useState("");
  const [seconds, setSeconds] = useState(42);
  const [paused, setPaused] = useState(false);
  const [step, setStep] = useState(0);
  const back = () => setState("tabs");

  // La registrazione va avanti da sola finché non la metti in pausa
  useEffect(() => {
    if (state !== "activity" || paused) return;
    const t = setInterval(() => setSeconds((s) => (s >= 120 ? 0 : s + 1)), 1000);
    return () => clearInterval(t);
  }, [state, paused]);

  return (
    <div className="ju-demo-stack">
      <div className="ju-demo-choices is-wrap">
        {TAB_STATES.map(([id, label]) => (
          <button
            type="button"
            key={id}
            className={state === id ? "ju-piece is-active" : "ju-piece"}
            onClick={() => {
              setState(id);
              setStep(0);
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <Box height={110}>
        <TabBar
          tabs={TABS}
          value={tab}
          onChange={setTab}
          onReselect={() => toast("Già qui: si torna in cima")}
          primaryAction={state === "action" ? { icon: Plus, label: "Nuova attività", onClick: () => toast("Nuova attività") } : undefined}
          searching={state === "search"}
          onSearchingChange={(open) => setState(open ? "search" : "tabs")}
          query={query}
          onQueryChange={setQuery}
          selected={state === "select" ? 3 : 0}
          selectionActions={[
            { icon: Archive, label: "Archivia", onClick: back },
            { icon: Trash2, label: "Elimina", danger: true, onClick: back },
          ]}
          onCancelSelection={back}
          activity={
            state === "activity"
              ? {
                  icon: Mic,
                  label: paused ? "In pausa" : "Registrazione",
                  detail: `${clock(seconds)} di 2:00`,
                  progress: seconds / 120,
                  onOpen: () => toast("Qui si aprirebbe la registrazione"),
                  controls: [
                    { icon: paused ? Play : Pause, label: paused ? "Riprendi" : "Pausa", onClick: () => setPaused(!paused) },
                    { icon: Square, label: "Ferma", danger: true, onClick: () => { toast(`Registrazione salvata, ${clock(seconds)}`); back(); } },
                  ],
                }
              : undefined
          }
          editing={state === "edit" ? { onCancel: back, onSave: () => { toast("Modifiche salvate"); back(); } } : undefined}
          steps={
            state === "steps"
              ? {
                  count: 4,
                  current: step,
                  onBack: () => setStep(step - 1),
                  onNext: () => setStep(step + 1),
                  onDone: () => { toast("Fatto"); back(); },
                }
              : undefined
          }
        />
      </Box>
    </div>
  );
}

/* ───────────── Lista ───────────── */

/** La lista unica: scorri una riga verso sinistra (o tienila premuta, o tasto destro) per le sue azioni */
export function ListActionsDemo() {
  const [rows, setRows] = useState(ROWS.slice(0, 5));
  const [done, setDone] = useState<string[]>(["2"]);
  const [pinned, setPinned] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  const remove = (id: string) => {
    const before = rows;
    setRows(rows.filter((r) => r.id !== id));
    toast("Attività eliminata", { undo: () => setRows(before) });
  };

  return (
    <List>
      <AnimatePresence initial={false}>
        {rows.map((r) => (
          <ListItem
            key={r.id}
            icon={<SquareCheck size={20} />}
            title={r.title}
            description={r.subtitle}
            strike={done.includes(r.id)}
            dim={done.includes(r.id)}
            selected={pinned === r.id}
            actionsOpen={open === r.id}
            onActionsOpenChange={(o) => setOpen(o ? r.id : null)}
            actions={[
              { icon: Pin, label: pinned === r.id ? "Togli" : "Fissa", onClick: () => setPinned(pinned === r.id ? null : r.id) },
              { icon: Pencil, label: "Rinomina", onClick: () => toast("Qui si aprirebbe la modifica") },
              { icon: Trash2, label: "Elimina", danger: true, onClick: () => remove(r.id) },
            ]}
            onClick={() => setDone((d) => (d.includes(r.id) ? d.filter((x) => x !== r.id) : [...d, r.id]))}
          />
        ))}
      </AnimatePresence>
    </List>
  );
}

export function SettingsDemo() {
  const [on, setOn] = useState<Record<string, boolean>>({ promemoria: true });
  const [before, setBefore] = useState("30 min");
  const toggle = (key: string) => (checked: boolean) => setOn((o) => ({ ...o, [key]: checked }));
  return (
    <List>
      <SettingRow title="Promemoria" subtitle="Prima di ogni evento" checked={!!on.promemoria} onCheckedChange={toggle("promemoria")} options={["10 min", "30 min", "1 ora"]} value={before} onValueChange={setBefore} />
      <SettingRow title="Suoni" subtitle="Quando completi un'attività" checked={!!on.suoni} onCheckedChange={toggle("suoni")} />
      <SettingRow title="Non disturbare" subtitle="Dalle 22:00 alle 7:00" checked={!!on.silenzio} onCheckedChange={toggle("silenzio")} />
    </List>
  );
}

export function SkeletonDemo() {
  return <SkeletonList rows={4} />;
}

/* ───────────── Azioni ───────────── */

export function FabDemo() {
  return (
    <Box height={290}>
      <Fab
        actions={[
          { icon: SquareCheck, label: "Attività", onClick: () => toast("Nuova attività") },
          { icon: CalendarDays, label: "Evento", onClick: () => toast("Nuovo evento") },
          { icon: Mic, label: "A voce", onClick: () => toast("Registrazione") },
        ]}
      />
    </Box>
  );
}

export function MessageBarDemo() {
  return (
    <MessageBar
      onSend={(text) => toast(`Inviato: ${text}`)}
      onFile={(f) => toast(`Allegato: ${f.name}`)}
      onRecordStart={noop}
      onRecordEnd={(s, cancelled) => toast(cancelled ? "Registrazione annullata" : `Messaggio vocale, ${s} s`)}
    />
  );
}

export function ToastDemo() {
  const [count, setCount] = useState(3);
  return (
    <div className="ju-demo-row">
      <Button
        variant="secondary"
        onClick={() => {
          if (!count) return setCount(3);
          setCount(count - 1);
          toast("Attività eliminata", { undo: () => setCount(count) });
        }}
      >
        {count ? `Elimina un'attività (ne restano ${count})` : "Ricomincia"}
      </Button>
      <Button variant="secondary" onClick={() => toast("Modifiche salvate")}>
        Salva
      </Button>
    </div>
  );
}

export function SlideDemo() {
  return <SlideConfirm label="Scorri per eliminare" doneLabel="Account eliminato" onConfirm={noop} />;
}

/* ───────────── Calendario ───────────── */

const demoMarks = (day: string): DayMarks | undefined => {
  const n = Number(day.slice(8));
  if (n % 7 === 3) return { bars: 2 };
  if (n % 5 === 0) return { bars: 1, dot: true };
  return n % 9 === 4 ? { dot: true } : undefined;
};

export const CalendarDemo = withToday(function CalendarView({ today }) {
  const [day, setDay] = useState(today);
  const [month, setMonth] = useState(today);
  return (
    <div className="ju-demo-narrow">
      <CalendarHeader
        title={monthLabel(month)}
        onPrev={() => setMonth(shiftMonth(month, -1))}
        onNext={() => setMonth(shiftMonth(month, 1))}
        onToday={() => {
          setMonth(today);
          setDay(today);
        }}
      />
      <MonthGrid
        month={month}
        range={{ from: day, to: day }}
        marks={demoMarks}
        onPick={(d) => {
          setDay(d);
          setMonth(d);
        }}
      />
    </div>
  );
});

export const RangeDemo = withToday(function RangeView({ today }) {
  const first = shiftMonth(today, 0);
  const [range, setRange] = useState<DayRange>({ from: addDays(first, 8), to: addDays(first, 13) });
  return (
    <div className="ju-demo-narrow">
      <RangeCalendar value={range} onChange={setRange} defaultMonth={today} />
    </div>
  );
});

const WEEK = [["Riunione alle 9:30"], [], ["Dentista", "Spesa"], ["Treno per Trento"], ["Cena con Marco", "Regalo", "Palestra"], [], ["Pranzo in famiglia"]];

export const WeekDemo = withToday(function WeekView({ today }) {
  const [day, setDay] = useState(today);
  return (
    <div className="ju-demo-narrow">
      <WeekRows day={day} onPick={setDay} items={(d) => WEEK[(new Date(`${d}T12:00`).getDay() + 6) % 7]} />
    </div>
  );
});
