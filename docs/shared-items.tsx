// Le voci della documentazione per i componenti che usano sia i siti sia le app.
// Ogni voce finisce nella sua sezione (finestre, liste, controlli, stati, calendario).
import type { DocItem, DocSection } from "./app";
import {
  AppBarDemo, CalendarDemo, FabDemo, ListActionsDemo, MessageBarDemo, RangeDemo, SettingsDemo, SkeletonDemo, SlideDemo, TabBarDemo, ToastDemo, ViewDemo, WeekDemo,
} from "./demos";

const ACTION = "{ icon, label, onClick, danger? }[]";

/* ───────────── Finestre e layout ───────────── */

export const VIEW_ITEM: DocItem = {
  id: "viste",
  title: "Viste",
  names: ["View", "ViewHeader"],
  platforms: { ios: "JustScreen, JustAppBar", android: "soon" },
  description: "Il contenitore di ogni pagina, con il titolo in alto.",
  tips: ["Su schermo largo il titolo sta a sinistra e i bottoni a destra.", "Sotto i 700px diventa la barra di un'app: il titolo è grande e, quando scorri, si stringe in una barra che resta in alto."],
  stage: "start",
  preview: <ViewDemo />,
  code: `<View>
  <ViewHeader
    title="Attività"
    subtitle="8 da fare"
    avatar="G"
    onProfile={apriProfilo}
    actions={[
      { icon: Search, label: "Cerca", onClick: cerca },
      { icon: Bell, label: "Notifiche", onClick: apriNotifiche },
    ]}
  />
  <List>…</List>
</View>

// Un bottone al posto delle icone finisce sotto il titolo, come i children
<ViewHeader title="Sicurezza" subtitle="Proteggi il tuo account" actions={<Button size="sm">Vedi piani</Button>}>
  <HealthBar value={80} />
</ViewHeader>`,
  props: [
    ["View.animated", "boolean", "Dissolvenza d'ingresso. Default true."],
    ["ViewHeader.title / subtitle", "ReactNode", "Titolo grande e sottotitolo grigio. Nella cornice il sottotitolo va sotto al titolo piccolo."],
    ["ViewHeader.actions", `${ACTION} | ReactNode`, "Icone a destra nella cornice, oppure un elemento sotto il titolo."],
    ["ViewHeader.avatar / onProfile", "ReactNode / () => void", "Il profilo a sinistra nella cornice."],
    ["ViewHeader.onBack", "() => void", "Freccia indietro: la barra resta sempre in cornice."],
    ["ViewHeader.framed", "boolean", "Forza la cornice. Di base segue lo scorrimento."],
    ["ViewHeader.children", "ReactNode", "Contenuto sotto il sottotitolo, es. HealthBar."],
  ],
};

export const APPBAR_ITEM: DocItem = {
  id: "app-bar",
  title: "App bar",
  names: ["AppBar"],
  platforms: { ios: "JustAppBar", android: "soon" },
  description: "La barra in alto di un'app, con titolo, profilo e azioni.",
  tips: ["In cima alla pagina il titolo è grande. Quando scorri si stringe accanto al profilo.", "Con `onBack` al posto del profilo compare la freccia per tornare indietro.", "`ViewHeader` la contiene già. Usala da sola solo se la pagina scorre dentro un tuo contenitore."],
  stage: "start",
  preview: <AppBarDemo />,
  code: `<AppBar
  title="Attività"
  subtitle="5 da fare"
  avatar="G"
  onProfile={apriProfilo}
  framed={scorrendo}
  actions={[
    { icon: Search, label: "Cerca", onClick: cerca },
    { icon: Bell, label: "Notifiche", onClick: apriNotifiche },
  ]}
/>`,
  props: [
    ["title", "ReactNode", "Il titolo"],
    ["subtitle", "ReactNode", "Si vede solo quando la barra è in cornice"],
    ["avatar / onProfile", "ReactNode / () => void", "L'iniziale o l'immagine del profilo, a sinistra nella cornice"],
    ["onBack", "() => void", "Freccia indietro al posto del profilo"],
    ["actions", ACTION, "Le icone a destra"],
    ["framed", "boolean", "false: titolo libero. true: cornice piena"],
  ],
};

export const TABBAR_ITEM: DocItem = {
  id: "tab-bar",
  title: "Tab bar",
  names: ["TabBar"],
  platforms: { ios: "JustTabBar", android: "soon" },
  description: "La barra in basso per passare da una sezione all'altra. La stessa barra si trasforma: ricerca, selezione, azione principale, attività in corso, modifica e procedura a passi.",
  tips: [
    "Ogni tipo si accende passando un oggetto (activity, editing, steps) e si spegne togliendolo: la barra torna alle schede con la stessa animazione.",
    "Se ne passi più di uno vince la selezione, poi modifica, passi e attività in corso.",
    "Con primaryAction il cerchio a destra diventa bianco e fa l'azione, per esempio crea, al posto della ricerca.",
    "Prova i sette tipi con i bottoni sopra l'anteprima. Tocca di nuovo la scheda aperta per onReselect.",
  ],
  stage: "start",
  preview: <TabBarDemo />,
  code: `<TabBar
  tabs={[
    { id: "home", label: "Home", icon: House },
    { id: "attivita", label: "Attività", icon: ListChecks, badge: 3 },
    { id: "chat", label: "Chat", icon: MessageCircle, dot: true },
  ]}
  value={tab}
  onChange={setTab}
  onSearchingChange={setCercando}
  searching={cercando}
  query={testo}
  onQueryChange={setTesto}
  selected={scelte.length}
  selectionActions={[{ icon: Trash2, label: "Elimina", danger: true, onClick: elimina }]}
  onCancelSelection={() => setScelte([])}
/>

// Azione principale: il cerchio crea invece di cercare
<TabBar tabs={tabs} value={tab} onChange={setTab}
  primaryAction={{ icon: Plus, label: "Nuova attività", onClick: crea }} />

// Attività in corso
<TabBar tabs={tabs} value={tab} onChange={setTab}
  activity={registrando ? {
    icon: Mic, label: "Registrazione", detail: "0:42 di 2:00", progress: 0.35,
    onOpen: apri,
    controls: [{ icon: Pause, label: "Pausa", onClick: pausa }, { icon: Square, label: "Ferma", danger: true, onClick: ferma }],
  } : undefined} />

// Modifica
<TabBar tabs={tabs} value={tab} onChange={setTab}
  editing={modificando ? { onCancel: annulla, onSave: salva, saveDisabled: !valido } : undefined} />

// Passi
<TabBar tabs={tabs} value={tab} onChange={setTab}
  steps={{ count: 4, current: passo, onBack: indietro, onNext: avanti, onDone: fine }} />`,
  props: [
    ["tabs", "TabBarItem[]", "Le schede: { id, label, icon, activeIcon?, badge?, dot?, disabled? }"],
    ["value / onChange", "string / (id) => void", "La scheda attiva"],
    ["onReselect", "(id) => void", "Tocco sulla scheda già aperta, per tornare in cima"],
    ["primaryAction", "{ icon, label, onClick }", "Il cerchio fa questa azione al posto della ricerca"],
    ["activity", "{ label, detail?, icon?, progress?, controls?, onOpen? }", "Attività in corso: testo, avanzamento da 0 a 1 e tasti"],
    ["editing", "{ onCancel, onSave, cancelLabel?, saveLabel?, saveDisabled? }", "Le schede diventano Annulla e Salva"],
    ["steps", "{ count, current, onBack, onNext, onDone?, canNext?, nextLabel?, doneLabel?, backLabel? }", "Procedura a passi: Indietro, pallini e Avanti o Fine"],
    ["iconSize", "number", "Default 22"],
    ["badgeMax", "number", "Oltre questo numero il badge diventa \"99+\". Default 99"],
    ["glass", "boolean", "false: barra piena invece che di vetro. Default true"],
    ["position", "\"absolute\" | \"fixed\" | \"static\"", "Dentro MobileScreen, fissa sulla pagina o nel flusso. Default \"absolute\""],
    ["navLabel", "string", "Il nome per i lettori di schermo. Default \"Schede\""],
    ["searching / onSearchingChange", "boolean / (open) => void", "Ricerca aperta. Senza onSearchingChange il cerchio non c'è"],
    ["query / onQueryChange", "string / (query) => void", "Il testo cercato"],
    ["onSearchSubmit", "(query) => void", "Invio nel campo di ricerca"],
    ["searchPlaceholder / searchLabel", "string", "Testo del campo e nome del cerchio. Default \"Cerca\""],
    ["searchIcon", "LucideIcon", "L'icona del cerchio al posto della lente"],
    ["selected", "number", "Quanti elementi sono scelti: sopra lo zero la barra passa alla selezione"],
    ["selectionActions", ACTION, "Le azioni sulla selezione"],
    ["onCancelSelection", "() => void", "Il cerchio diventa una X che annulla la selezione"],
    ["selectionLabel / cancelSelectionLabel", "(n) => string / string", "I testi della selezione, per tradurli"],
    ["…div", "ComponentProps<\"div\">", "id, style, className, data-* e gli altri attributi passano alla barra"],
  ],
};

export const SCREEN_ITEM: DocItem = {
  id: "schermata",
  title: "Schermata app",
  names: ["MobileScreen"],
  platforms: { ios: "JustScreen", android: "soon" },
  description: "Tiene insieme le parti di un'app a tutto schermo: barra in alto, contenuto che scorre, tasti sopra il contenuto e barra in basso.",
  tips: ["Le singole parti sono spiegate qui intorno, per questo c'è solo il codice."],
  code: `<MobileScreen
  header={(scorrendo) => <AppBar title="Attività" subtitle="8 da fare" framed={scorrendo} />}
  floating={<Fab actions={[{ icon: SquareCheck, label: "Attività", onClick: aggiungi }]} />}
  footer={<TabBar tabs={tabs} value={tab} onChange={setTab} onSearchingChange={setCercando} />}
>
  <List>…</List>
</MobileScreen>`,
  props: [
    ["header", "ReactNode | (scrolled: boolean) => ReactNode", "L'app bar. Con una funzione riceve true quando il contenuto è stato fatto scorrere"],
    ["footer", "ReactNode", "La tab bar o la barra messaggi"],
    ["floating", "ReactNode", "Quello che sta sopra al contenuto, es. Fab"],
    ["style", "CSSProperties", "Di base è alta quanto lo schermo"],
  ],
};

/* ───────────── Liste ───────────── */

export const LIST_ACTIONS_ITEM: DocItem = {
  id: "lista-azioni",
  title: "Azioni sulle righe",
  names: ["actions", "selected", "dim", "strike"],
  platforms: { ios: "JustRow(menu:)", android: "soon" },
  description: "Ogni riga può avere azioni nascoste: scorrila verso sinistra per vederle.",
  tips: ["Con il mouse tieni premuta la riga o usa il tasto destro.", "Si chiudono toccando fuori o con Esc.", "Prova: tocca una riga per segnarla fatta, «Fissa» per evidenziarla, «Elimina» per toglierla (puoi annullare)."],
  stage: "start",
  preview: <ListActionsDemo />,
  code: `<List>
  <AnimatePresence initial={false}>
    {attivita.map((a) => (
      <ListItem
        key={a.id}
        icon={<SquareCheck size={20} />}
        title={a.titolo}
        description={a.quando}
        strike={a.fatta}
        dim={a.fatta}
        selected={scelta === a.id}
        actions={[
          { icon: Pencil, label: "Rinomina", onClick: () => rinomina(a) },
          { icon: Trash2, label: "Elimina", danger: true, onClick: () => elimina(a) },
        ]}
        onClick={() => segna(a)}
      />
    ))}
  </AnimatePresence>
</List>`,
  props: [
    ["actions", ACTION, "Le azioni che escono scorrendo la riga verso sinistra"],
    ["actionsOpen / onActionsOpenChange", "boolean / (open) => void", "Per tenerne aperta una sola alla volta"],
    ["selected", "boolean", "La riga diventa una pillola e le vicine si modellano attorno"],
    ["dim / strike", "boolean", "Testo attenuato e titolo barrato, per le cose già fatte"],
    ["AnimatePresence", "framer-motion", "Attorno alle righe: entrano e escono con l'altezza che si chiude"],
  ],
};

export const SETTINGS_ITEM: DocItem = {
  id: "impostazioni",
  title: "Impostazioni",
  names: ["SettingRow"],
  platforms: { ios: "JustSettingRow", android: "soon" },
  description: "Una riga con interruttore, per le impostazioni.",
  tips: ["Quando è accesa può mostrare delle scelte sotto, per esempio 10 min, 30 min, 1 ora."],
  stage: "start",
  preview: <SettingsDemo />,
  code: `<List>
  <SettingRow
    title="Promemoria"
    subtitle="Prima di ogni evento"
    checked={attivo}
    onCheckedChange={setAttivo}
    options={["10 min", "30 min", "1 ora"]}
    value={anticipo}
    onValueChange={setAnticipo}
  />
</List>`,
  props: [
    ["checked / onCheckedChange", "boolean / (checked) => void", "L'interruttore"],
    ["options", "string[]", "Le scelte che si aprono quando è attivo"],
    ["value / onValueChange", "string / (value) => void", "La scelta attiva"],
  ],
};

export const SKELETON_ITEM: DocItem = {
  id: "caricamento",
  title: "Caricamento",
  names: ["SkeletonList"],
  platforms: { ios: "JustSkeletonList", android: "soon" },
  description: "Righe grigie che tengono il posto mentre arrivano i dati.",
  stage: "start",
  preview: <SkeletonDemo />,
  code: `{caricamento ? <SkeletonList rows={7} /> : <List>…</List>}`,
  props: [["rows", "number", "Quante righe mostrare. Default 7"]],
};

/* ───────────── Controlli ───────────── */

export const FAB_ITEM: DocItem = {
  id: "fab",
  title: "Tasto che si apre",
  names: ["Fab"],
  platforms: { ios: "JustFab", android: "soon" },
  description: "Il tasto in basso a destra che apre altre azioni.",
  tips: ["Al tocco diventa tondo e mostra le azioni in colonna.", "Dentro `AppScreen` va nella parte `floating`."],
  stage: "start",
  preview: <FabDemo />,
  code: `<Fab
  actions={[
    { icon: SquareCheck, label: "Attività", onClick: nuovaAttivita },
    { icon: CalendarDays, label: "Evento", onClick: nuovoEvento },
  ]}
/>`,
  props: [
    ["actions", ACTION, "Le azioni che si aprono"],
    ["label", "string", "Il nome del tasto per chi usa un lettore di schermo. Default \"Aggiungi\""],
  ],
};

export const MESSAGEBAR_ITEM: DocItem = {
  id: "barra-messaggi",
  title: "Barra messaggi",
  names: ["MessageBar"],
  platforms: { ios: "JustMessageBar", android: "soon" },
  description: "La barra per scrivere un messaggio, allegare file e registrare un vocale.",
  tips: ["Il tasto tondo cambia da solo: microfono se il campo è vuoto, invio quando scrivi, stop mentre registri.", "La registrazione la fa la tua pagina: la barra mostra il tempo e l'onda."],
  stage: "start",
  preview: <MessageBarDemo />,
  code: `<MessageBar
  onSend={(testo) => invia(testo)}
  onFile={(file) => allega(file)}
  onRecordStart={avviaRegistrazione}
  onRecordEnd={(secondi, annullata) => (annullata ? scarta() : inviaVocale())}
  level={volume}
/>`,
  props: [
    ["onSend", "(text: string) => void", "Il messaggio scritto"],
    ["onFile", "(file: File) => void", "Con questa il + apre foto, fotocamera e file"],
    ["extraActions", ACTION, "Altre voci accanto a foto e file"],
    ["onRecordStart / onRecordEnd", "() => void / (seconds, cancelled) => void", "Con onRecordEnd compare il microfono"],
    ["level", "number", "Volume da 0 a 1 mentre si registra; senza, l'onda si muove da sola"],
    ["placeholder", "string", "Default \"Messaggio\""],
  ],
};

export const SLIDE_ITEM: DocItem = {
  id: "conferma",
  title: "Conferma a scorrimento",
  names: ["SlideConfirm"],
  platforms: { ios: "JustSlideConfirm", android: "soon" },
  description: "Per le azioni che non si possono annullare: bisogna trascinare fino in fondo.",
  tips: ["Da tastiera basta premere Invio."],
  stage: "start",
  preview: <SlideDemo />,
  code: `<SlideConfirm label="Scorri per eliminare" doneLabel="Account eliminato" onConfirm={eliminaAccount} />`,
  props: [
    ["label", "string", "Il testo prima della conferma"],
    ["doneLabel", "string", "Il testo che resta dopo"],
    ["onConfirm", "() => void", "Chiamata quando si arriva in fondo"],
  ],
};

/* ───────────── Stati ───────────── */

export const TOAST_ITEM: DocItem = {
  id: "toast",
  title: "Avviso automatico",
  names: ["toast", "Toaster"],
  platforms: { ios: "JustUndoToast", android: "soon" },
  description: "Un messaggio breve in fondo alla pagina, che sparisce da solo.",
  tips: ["Basta scrivere `toast(\"Salvato\")` da qualsiasi punto: non devi preparare niente.", "Con `undo` compare il tasto Annulla. Così puoi eliminare subito, senza chiedere conferma prima.", "Se c'è la tab bar, il messaggio compare sopra."],
  stage: "start",
  preview: <ToastDemo />,
  code: `import { toast } from "@justapps-it/ui"

const elimina = (a: Attivita) => {
  const prima = attivita
  setAttivita(attivita.filter((x) => x.id !== a.id))
  toast("Attività eliminata", { undo: () => setAttivita(prima) })
}

toast("Modifiche salvate")

// Facoltativo: mettilo nel layout se vuoi decidere tu dove sta
<Toaster />`,
  props: [
    ["toast(text, options?)", "(string, { undo?, duration? }) => number", "Mostra l'avviso. Ne resta uno solo: il nuovo prende il posto del vecchio"],
    ["undo", "() => void", "Con questa compare il tasto Annulla"],
    ["duration", "number", "Quanto resta, in millisecondi. Default 5000"],
    ["toast.dismiss()", "() => void", "Chiude l'avviso aperto"],
  ],
};

/* ───────────── Calendario ───────────── */

export const CALENDAR_SECTION: DocSection = {
  id: "calendario",
  title: "Calendario",
  intro: "Un mese, un periodo o una settimana. I giorni sono testi come `\"2026-12-01\"`: `isoDay`, `addDays`, `shiftMonth` e `monthLabel` ti aiutano a crearli.",
  items: [
    {
      id: "calendario-mese",
      title: "Mese",
      names: ["MonthGrid", "CalendarHeader"],
      platforms: { ios: "JustCalendarHeader, JustMonthGrid", android: "soon" },
      description: "Il calendario di un mese: tocca un giorno per sceglierlo.",
      tips: ["Sotto il numero puoi segnare gli eventi (barrette) e le attività (puntino)."],
      stage: "start",
      preview: <CalendarDemo />,
      code: `import { CalendarHeader, MonthGrid, isoDay, monthLabel, shiftMonth } from "@justapps-it/ui"

const oggi = isoDay(new Date())
const [giorno, setGiorno] = useState(oggi)
const [mese, setMese] = useState(oggi)

<CalendarHeader
  title={monthLabel(mese)}
  onPrev={() => setMese(shiftMonth(mese, -1))}
  onNext={() => setMese(shiftMonth(mese, 1))}
  onToday={() => setMese(oggi)}
/>
<MonthGrid
  month={mese}
  range={{ from: giorno, to: giorno }}
  onPick={setGiorno}
  marks={(g) => ({ bars: eventi(g).length, dot: attivita(g).length > 0 })}
/>`,
      props: [
        ["month", "string", "Un giorno qualsiasi del mese da mostrare"],
        ["range", "{ from?: string; to?: string }", "Il giorno o l'intervallo scelto"],
        ["onPick", "(day: string) => void", "Il giorno toccato"],
        ["marks", "(day) => { bars?, dot? }", "I segni sotto al numero: fino a due barrette e un puntino"],
      ],
    },
    {
      id: "calendario-intervallo",
      title: "Intervallo",
      names: ["RangeCalendar"],
      platforms: { ios: "JustRangeCalendar", android: "soon" },
      description: "Per scegliere un periodo: tocca il primo e l'ultimo giorno.",
      tips: ["Funziona anche toccandoli al contrario.", "Il titolo del mese e le frecce sono già inclusi."],
      stage: "start",
      preview: <RangeDemo />,
      code: `const [giorni, setGiorni] = useState<DayRange>({})

<RangeCalendar value={giorni} onChange={setGiorni} />`,
      props: [
        ["value / onChange", "DayRange / (range) => void", "L'intervallo scelto"],
        ["defaultMonth", "string", "Il mese mostrato all'apertura, se non c'è ancora una scelta"],
      ],
    },
    {
      id: "calendario-settimana",
      title: "Settimana",
      names: ["WeekRows"],
      platforms: { ios: "JustWeekRows", android: "soon" },
      description: "La settimana in sette righe, una per giorno, con i primi impegni di ognuno.",
      stage: "start",
      preview: <WeekDemo />,
      code: `<WeekRows day={giorno} onPick={setGiorno} items={(g) => eventi(g).map((e) => e.titolo)} />`,
      props: [
        ["day / onPick", "string / (day) => void", "Il giorno scelto: si vede la sua settimana"],
        ["items", "(day) => string[]", "I titoli degli impegni di un giorno"],
      ],
    },
  ],
};
