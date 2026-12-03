// Documentazione di just UI: ogni anteprima usa i componenti veri della libreria
import { useEffect, useMemo, useState, type MouseEvent, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowRight, Bell, Coffee, CreditCard, Download, ExternalLink, Globe, Key, KeyRound, Laptop, LayoutDashboard,
  LogOut, Mail, Moon, Music, Pencil, ShieldCheck, Sparkles, User, X, Zap,
} from "lucide-react";
import {
  AccountChip, AccordionFooter, AccordionText, Alert, AppRedirectChip, AppWindow, BackupCodes, BottomSheet,
  Button, ButtonGroup, ButtonGroupItem, ButtonLink, CheckList, CirButton, CirTabs, CodeInput, CornerGroup,
  CtaButton, DEFAULT_DASHBOARD_WIDGETS, DesktopViewport, DetailRow, Divider, Drawer, DrawerHeader,
  DrawerSectionTitle, FeatureList, FeatureRow, Field, FormFooter, FormHeader, GlassPanel, HealthBar,
  IconButton, Input, InvertedCornerFillet, List, ListEmpty, ListItem, ListRow, ListRowGroup, Logo, MainContent,
  Metric, ModularPanel, Notice, OverviewEmptyState, PanelHero, PasswordInput, PRESSABLE_WIDGETS, Price,
  ProfileHero, SearchBar, Sidebar, SidePanel, SidebarFooter, SidebarLogout, SidebarNav, SidebarNavItem, SidebarUser,
  Spinner, SplitWindow, Standby, StatusPill, Tag, TokenBox, View, ViewHeader, WALLPAPER_PRESETS, WallpaperPicker,
  WidgetContent, WidgetCustomizer, WidgetSquircle, WidgetTile, useSidePanel, type DashboardWidgetConfig, type WidgetContext,
} from "../src";
import {
  APPBAR_ITEM, CALENDAR_SECTION, FAB_ITEM, LIST_ACTIONS_ITEM, MESSAGEBAR_ITEM, SCREEN_ITEM, SETTINGS_ITEM, SKELETON_ITEM, SLIDE_ITEM, TABBAR_ITEM, TOAST_ITEM, VIEW_ITEM,
} from "./shared-items";

const WALLPAPER = "linear-gradient(rgba(0, 0, 0, 0.14), rgba(0, 0, 0, 0.36)), url('../assets/dolomiti-hero.jpg') center/cover no-repeat, #07090e";
const noop = () => {};

/* ───────────── Parti della pagina ───────────── */

// Evidenziazione minima: tag JSX, stringhe e commenti
function highlight(code: string) {
  return code.split(/("[^"\n]*"|'[^'\n]*'|\/\/[^\n]*|<\/?[A-Za-z][\w.]*)/g).map((part, i) => {
    if (!part) return null;
    if (part.startsWith("//")) return <span key={i} className="c">{part}</span>;
    if (part.startsWith('"') || part.startsWith("'")) return <span key={i} className="s">{part}</span>;
    if (part.startsWith("<")) return <span key={i} className="t">{part}</span>;
    return part;
  });
}

/** Nei testi, quello tra `apici` diventa codice */
function rich(text: ReactNode): ReactNode {
  if (typeof text !== "string") return text;
  return text.split(/`([^`]+)`/g).map((part, i) => (i % 2 ? <code key={i}>{part}</code> : part));
}

function Code({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="doc-code">
      <div className="doc-label">Codice</div>
      <button
        type="button"
        className="doc-copy"
        onClick={() => {
          navigator.clipboard?.writeText(code);
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        }}
      >
        {copied ? "Copiato" : "Copia"}
      </button>
      <pre>
        <code>{highlight(code)}</code>
      </pre>
    </div>
  );
}

type PropRow = [name: string, type: string, description: string];

function Props({ rows }: { rows: PropRow[] }) {
  return (
    <details className="doc-props-box">
      <summary>
        Proprietà <span>{rows.length}</span>
      </summary>
      <div className="doc-props-wrap">
      <table className="doc-props">
        <thead>
          <tr>
            <th>Prop</th>
            <th>Tipo</th>
            <th>Descrizione</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([name, type, description]) => (
            <tr key={name}>
              <td><code>{name}</code></td>
              <td><code>{type}</code></td>
              <td>{description}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </details>
  );
}

// Nelle anteprime i link non portano da nessuna parte
const stopLinks = (e: MouseEvent) => {
  if ((e.target as HTMLElement).closest("a")) e.preventDefault();
};

export interface DocItem {
  id: string;
  title: string;
  names: string[];
  /** Una frase: a cosa serve */
  description: ReactNode;
  /** I dettagli, uno per punto */
  tips?: string[];
  preview?: ReactNode;
  stage?: "plain" | "start" | "wallpaper" | "full";
  code?: string;
  props?: PropRow[];
  /** Componente sconsigliato: mostra l'etichetta e l'avviso */
  deprecated?: ReactNode;
  /** Nomi su iPhone (SwiftUI) e Android (Compose). Senza, il componente è solo per il web. "soon" = in arrivo */
  platforms?: { ios?: string; android?: string };
}

/* I loghi delle piattaforme, disegnati in SVG: niente immagini da scaricare */
function WebLogo() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" />
      <path d="M2.5 12h19M12 2.5c2.6 2.6 3.9 5.8 3.9 9.5s-1.3 6.9-3.9 9.5c-2.6-2.6-3.9-5.8-3.9-9.5s1.3-6.9 3.9-9.5z" />
    </svg>
  );
}

function AppleLogo() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
      <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.913 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
    </svg>
  );
}

function AndroidLogo() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <path d="M7.6 10.2 5.4 6.6M16.4 10.2l2.2-3.6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path fill="currentColor" fillRule="evenodd" d="M2.5 18.5a9.5 9.5 0 0 1 19 0zM8.4 13.4a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2zm7.2 0a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2z" />
    </svg>
  );
}

const PLATFORMS = [
  { key: "web", label: "Web", Logo: WebLogo },
  { key: "ios", label: "iPhone", Logo: AppleLogo },
  { key: "android", label: "Android", Logo: AndroidLogo },
] as const;

/** Dove c'è il componente: web, iPhone e Android, con il logo e il nome da usare su ognuno */
function Platforms({ item }: { item: DocItem }) {
  const p = item.platforms ?? {};
  const names: Record<string, string | undefined> = { web: item.names.join(", "), ios: p.ios, android: p.android };
  return (
    <div className="doc-platforms" aria-label="Dove c'è">
      {PLATFORMS.map(({ key, label, Logo }) => {
        const name = names[key];
        const state = name === "soon" ? "is-soon" : name ? "is-on" : "is-off";
        return (
          <div key={key} className={`doc-platform is-${key} ${state}`}>
            <span className="doc-platform-logo">
              <Logo />
            </span>
            <span className="doc-platform-text">
              <b>
                {label}
                <em>{name === "soon" ? "In arrivo" : name ? "Disponibile" : "Non disponibile"}</em>
              </b>
              {name && name !== "soon" && <code>{name}</code>}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function Item({ item, platforms = true }: { item: DocItem; platforms?: boolean }) {
  const stageClass = item.stage === "start" ? "is-start" : item.stage === "wallpaper" ? "is-wallpaper" : item.stage === "full" ? "is-full" : "";
  return (
    <article className="doc-item" id={item.id}>
      <h3>
        {item.title}
        {item.deprecated && <span className="doc-deprecated-badge">Deprecato</span>}
      </h3>
      <p className="doc-lead">{rich(item.description)}</p>
      {item.tips && item.tips.length > 0 && (
        <ul className="doc-tips">
          {item.tips.map((t) => (
            <li key={t}>{rich(t)}</li>
          ))}
        </ul>
      )}
      {platforms && item.names.length > 0 && <Platforms item={item} />}
      {item.deprecated && (
        <div className="doc-deprecated" role="note">
          <strong>Sconsigliato.</strong> {item.deprecated}
        </div>
      )}
      <div className="doc-card">
        {item.preview && (
          <div className={`doc-stage ${stageClass}`} onClickCapture={stopLinks}>
            {item.preview}
          </div>
        )}
        {item.code && <Code code={item.code} />}
      </div>
      {item.props && <Props rows={item.props} />}
    </article>
  );
}

/* ───────────── Prompt per l'AI ───────────── */

// L'elenco dei componenti nasce dalla documentazione stessa, così resta sempre aggiornato
function componentList() {
  return SECTIONS.filter((s) => s.id !== "inizia")
    .map((s) => {
      const rows = s.items.map((i) => {
        const names = i.names.filter((n) => /^[A-Z]|^use/.test(n)).join(", ");
        const text = [i.description, ...(i.tips ?? [])].filter((t): t is string => typeof t === "string").join(" ");
        const note = text ? ` — ${text.replace(/`/g, "")}` : "";
        return `- ${i.title}${names ? ` (${names})` : ""}${i.deprecated ? " [DEPRECATO, non usarlo]" : ""}${note}`;
      });
      return `${s.title}:\n${rows.join("\n")}`;
    })
    .join("\n\n");
}

const AI_RULES = [
  "Usa i componenti di @justapps-it/ui invece di riscriverli: niente Tailwind, niente shadcn/ui, niente altre librerie di componenti.",
  "Importa gli stili una sola volta nel layout principale: import \"@justapps-it/ui/styles.css\".",
  "Il pacchetto è già marcato \"use client\": nei file che usano stato o eventi aggiungi comunque \"use client\" in cima (Next.js App Router).",
  "Lo stile è vetro scuro su uno sfondo fotografico: testo bianco, pannelli sfocati, niente sfondi chiari. Lo sfondo a tutta pagina è DesktopViewport.",
  "Pagine di accesso e moduli brevi: SplitWindow con PanelHero e FeatureList a sinistra, FormHeader, Field e Input a destra.",
  "Dashboard: AppWindow con Sidebar (SidebarNav, SidebarNavItem, SidebarFooter) e MainContent con View e ViewHeader. ViewHeader su schermo largo è un'intestazione classica (titolo a sinistra, bottoni a destra), sotto i 700px diventa l'app bar; le azioni vanno in actions come { icon, label, onClick }.",
  "Scelte tra poche opzioni: ButtonGroup con ButtonGroupItem (orientation \"horizontal\" per le barre, \"vertical\" per i menu).",
  "Impostazioni ed elenchi, nei siti e nelle app: sempre List con ListItem (title, description, trailing, onClick o href; i figli lo rendono una fisarmonica; actions fa uscire le azioni scorrendo la riga). Interruttori: SettingRow dentro List. Caricamento: SkeletonList.",
  "Vedere o modificare un elemento senza cambiare pagina: useSidePanel e SidePanel dentro AppWindow, dopo MainContent; passa panel.windowProps ad AppWindow e panel.mainProps a MainContent.",
  "App a tutto schermo: MobileScreen con AppBar in header, TabBar in footer e Fab in floating. Gli stessi componenti (List, AppBar, TabBar, toast) valgono anche nei siti: non esistono versioni mobile a parte.",
  "Messaggi: toast(\"Fatto\") per gli esiti passeggeri (con { undo } per Annulla: elimina subito senza chiedere conferma), Notice dentro le sezioni, Alert per gli errori dei moduli, StatusPill per gli stati.",
  "Icone: lucide-react. Testi dell'interfaccia nella lingua dell'utente.",
];

const AI_EXAMPLE = `"use client"

import { AppWindow, MainContent, Sidebar, SidebarNav, SidebarNavItem, View, ViewHeader, List, ListItem, SidePanel, useSidePanel, Field, Input, Button } from "@justapps-it/ui"
import { Globe } from "lucide-react"

export function Servizi({ servizi }: { servizi: { id: string; nome: string }[] }) {
  const panel = useSidePanel<{ id: string; nome: string }>()
  return (
    <AppWindow {...panel.windowProps}>
      <Sidebar>
        <SidebarNav>
          <SidebarNavItem icon={<Globe size={18} />} active>Servizi</SidebarNavItem>
        </SidebarNav>
      </Sidebar>
      <MainContent {...panel.mainProps}>
        <View>
          <ViewHeader title="Servizi" subtitle="I servizi collegati" />
          <List variant="compact">
            {servizi.map((s) => <ListItem key={s.id} title={s.nome} onClick={() => panel.show(s)} />)}
          </List>
        </View>
      </MainContent>
      <SidePanel open={panel.open} onClose={panel.close} title={panel.item?.nome} footer={<Button onClick={panel.close}>Salva</Button>}>
        <Field label="Nome"><Input value={panel.item?.nome ?? ""} onChange={(e) => panel.item && panel.update({ ...panel.item, nome: e.target.value })} /></Field>
      </SidePanel>
    </AppWindow>
  )
}`;

// Claude lavora meglio con le parti del prompt chiuse in tag XML
function claudePrompt() {
  return `Lavoriamo con just UI (@justapps-it/ui), la libreria di componenti React in vetro. Quando scrivi o modifichi interfacce in questo progetto, usa questi componenti.

<libreria>
Pacchetto: @justapps-it/ui (npm install github:justapps-it/justUi)
Richiede: React 19 e Next.js 15 o successivo
Codice e guida: https://github.com/justapps-it/justUi
</libreria>

<regole>
${AI_RULES.map((r) => `- ${r}`).join("\n")}
</regole>

<componenti>
${componentList()}
</componenti>

<esempio>
${AI_EXAMPLE}
</esempio>

Se un componente che ti serve non è nell'elenco, dimmelo prima di crearne uno nuovo, e costruiscilo con lo stesso stile (vetro scuro, angoli grandi all'esterno e piccoli dove i pezzi si toccano).`;
}

// Gemini segue bene i prompt divisi in sezioni Markdown, con il compito in cima
function geminiPrompt() {
  return `# Ruolo
Sei uno sviluppatore React che usa just UI (@justapps-it/ui), la libreria di componenti in vetro.

# Compito
Quando scrivi o modifichi interfacce in questo progetto, costruiscile con i componenti di just UI.

# Libreria
- Pacchetto: @justapps-it/ui (npm install github:justapps-it/justUi)
- Richiede: React 19 e Next.js 15 o successivo
- Codice e guida: https://github.com/justapps-it/justUi

# Regole
${AI_RULES.map((r, i) => `${i + 1}. ${r}`).join("\n")}

# Componenti
${componentList()}

# Esempio
\`\`\`tsx
${AI_EXAMPLE}
\`\`\`

# Se manca qualcosa
Se un componente che ti serve non è nell'elenco, chiedimelo prima di crearne uno nuovo, e costruiscilo con lo stesso stile: vetro scuro, angoli grandi all'esterno e piccoli dove i pezzi si toccano.`;
}

function AiPromptDemo() {
  const [ai, setAi] = useState("claude");
  const [copied, setCopied] = useState(false);
  const prompt = ai === "claude" ? claudePrompt() : geminiPrompt();
  const copy = () => {
    navigator.clipboard?.writeText(prompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };
  return (
    <div className="doc-ai">
      <div className="doc-ai-bar">
        <ButtonGroup orientation="horizontal" value={ai} onValueChange={setAi} aria-label="Assistente">
          <ButtonGroupItem value="claude">Claude</ButtonGroupItem>
          <ButtonGroupItem value="gemini">Gemini</ButtonGroupItem>
        </ButtonGroup>
        <Button onClick={copy}>{copied ? "Copiato" : "Copia il prompt"}</Button>
      </div>
      <p className="doc-ai-hint">
        {ai === "claude"
          ? "Incollalo all'inizio della chat, o nel file CLAUDE.md del progetto se usi Claude Code."
          : "Incollalo all'inizio della chat, nelle istruzioni di un Gem o nel file GEMINI.md se usi Gemini CLI."}
      </p>
      <pre className="doc-ai-prompt">
        <code>{prompt}</code>
      </pre>
    </div>
  );
}

/* ───────────── Anteprime con stato ───────────── */

function LoginDemo() {
  return (
    <SplitWindow
      wallpaper={WALLPAPER}
      left={
        <>
          <div>
            <Logo href="#" style={{ fontSize: "1.85rem", marginBottom: "2rem" }} />
            <PanelHero title="Bentornato nel tuo workspace." description="Un'unica identità per musica, chat cifrata, intelligenza artificiale e mobilità." />
          </div>
          <FeatureList>
            <FeatureRow icon={KeyRound} title="Passkey FIDO2 Native" description="Autenticazione biometrica Face ID o Touch ID" />
            <FeatureRow icon={Zap} title="Single Sign-On Ecosistema" description="Sessione crittografata attiva su tutti i servizi" />
          </FeatureList>
        </>
      }
      right={
        <>
          <FormHeader title="Accedi al tuo Account" description="Inserisci le tue credenziali per autenticarti" />
          <div style={{ display: "flex", flexDirection: "column", gap: "1.1rem", marginBottom: "1.5rem" }}>
            <Field label="Email o Username"><Input icon={Mail} placeholder="nome@ticly.it" /></Field>
            <Field label="Password" trailing={<a href="#" style={{ color: "rgba(255,255,255,0.65)", fontSize: "0.78rem" }}>Dimenticata?</a>}>
              <PasswordInput placeholder="••••••••••••" />
            </Field>
          </div>
          <Button size="lg" block><span>Accedi con Password</span><ArrowRight size={16} /></Button>
          <Divider />
          <Button variant="secondary" block style={{ padding: "0.8rem", gap: "9px", fontSize: "0.88rem" }}><KeyRound size={17} /><span>Accedi con Passkey Biometrica</span></Button>
          <FormFooter text="Non hai ancora un account?" linkLabel="Registrati gratis" href="#" />
        </>
      }
    />
  );
}

const NAV = [
  { id: "panoramica", label: "Panoramica", icon: LayoutDashboard },
  { id: "vantaggi", label: "Vantaggi", icon: Sparkles },
  { id: "sicurezza", label: "Sicurezza", icon: ShieldCheck },
  { id: "piani", label: "Piani", icon: CreditCard },
  { id: "profilo", label: "Profilo", icon: User },
];

function AppDemo() {
  const [tab, setTab] = useState("sicurezza");
  const [drawer, setDrawer] = useState(false);
  return (
    <DesktopViewport wallpaper={WALLPAPER}>
      <AppWindow initial={false} editMode={drawer}>
        <Sidebar>
          <Logo href="#" style={{ fontSize: "1.8rem", paddingLeft: "0.5rem", marginBottom: "0.5rem" }} />
          <TokenBox value={1500} max={5000} />
          <SidebarNav>
            {NAV.map(({ id, label, icon: Icon }) => (
              <SidebarNavItem key={id} icon={<Icon size={18} />} active={tab === id} onClick={() => setTab(id)}>
                {label}
              </SidebarNavItem>
            ))}
          </SidebarNav>
          <SidebarFooter>
            <SidebarUser name="Mario Rossi" email="mario.rossi@ticly.it" />
            <SidebarLogout />
          </SidebarFooter>
        </Sidebar>
        <MainContent drawerOpen={drawer}>
          <View>
            <ViewHeader title="Sicurezza & Autenticazione" subtitle="Passkey, verifica in due passaggi e recupero" actions={<Button size="sm" onClick={() => setDrawer(true)}>Configura 2FA</Button>}>
            </ViewHeader>
            <List>
              <ListItem icon={<Key size={20} />} title="Passkeys Biometriche (FIDO2)" category="Hardware Key" description="1 chiave hardware registrata" trailing={<StatusPill active>1 Attive</StatusPill>} defaultOpen>
                <AccordionText>Accedi all'istante con impronta, volto o chiave di sicurezza USB.</AccordionText>
                <ListRowGroup>
                  <ListRow icon={Laptop} title="Passkey Dispositivo" meta="#a1b2c3d4" subtitle="Registrata il 10 gennaio 2026" action={<Button variant="danger" style={{ padding: "0.35rem 0.85rem", fontSize: "0.76rem" }}>Rimuovi</Button>} />
                </ListRowGroup>
              </ListItem>
              <ListItem icon={<ShieldCheck size={20} />} title="Verifica in due passaggi" category="TOTP" description="Non configurata" trailing={<StatusPill>Inattiva</StatusPill>}>
                <ListEmpty>Nessuna app Authenticator collegata.</ListEmpty>
              </ListItem>
            </List>
          </View>
        </MainContent>
        <Drawer open={drawer} variant="split">
          <DrawerHeader icon={ShieldCheck} title="Configura 2FA TOTP" subtitle="Autenticazione a due fattori" onClose={() => setDrawer(false)} />
          <div>
            <DrawerSectionTitle title="Codici di Sicurezza Monouso" meta="6 codici" />
            <BackupCodes codes={["A1B2-C3D4", "E5F6-G7H8", "J9K0-L1M2", "N3P4-Q5R6", "S7T8-U9V0", "W1X2-Y3Z4"]} />
          </div>
        </Drawer>
      </AppWindow>
    </DesktopViewport>
  );
}

type Servizio = { id: string; nome: string; indirizzo: string };
const SERVIZI: Servizio[] = [
  { id: "drive", nome: "ticly Drive", indirizzo: "https://drive.ticly.it" },
  { id: "mail", nome: "ticly Mail", indirizzo: "https://mail.ticly.it" },
  { id: "cal", nome: "Calendario", indirizzo: "https://cal.ticly.it" },
];

function SidePanelDemo() {
  const [servizi, setServizi] = useState(SERVIZI);
  const panel = useSidePanel<Servizio>();
  const bozza = panel.item;
  const salva = () => {
    if (bozza) setServizi((tutti) => tutti.map((x) => (x.id === bozza.id ? bozza : x)));
    panel.close();
  };
  return (
    <DesktopViewport wallpaper={WALLPAPER}>
      <AppWindow initial={false} {...panel.windowProps}>
        <Sidebar>
          <Logo href="#" style={{ fontSize: "1.8rem", paddingLeft: "0.5rem", marginBottom: "0.5rem" }} />
          <SidebarNav>
            <SidebarNavItem icon={<Globe size={18} />} active>Servizi</SidebarNavItem>
            <SidebarNavItem icon={<User size={18} />}>Utenti</SidebarNavItem>
          </SidebarNav>
        </Sidebar>
        <MainContent {...panel.mainProps}>
          <View>
            <ViewHeader title="Servizi" subtitle="Clicca un servizio per modificarlo nel pannello laterale" />
            <List variant="compact">
              {servizi.map((x) => (
                <ListItem key={x.id} icon={<Globe size={18} />} title={x.nome} description={x.indirizzo} onClick={() => panel.show(x)} />
              ))}
            </List>
          </View>
        </MainContent>
        <SidePanel
          open={panel.open}
          onClose={panel.close}
          icon={Pencil}
          title={bozza?.nome || "Servizio"}
          subtitle="Le modifiche valgono dopo Salva"
          footer={
            <>
              <Button variant="secondary" onClick={panel.close}>Annulla</Button>
              <Button onClick={salva}>Salva</Button>
            </>
          }
        >
          {bozza && (
            <>
              <Field label="Nome" htmlFor="doc-sp-nome">
                <Input id="doc-sp-nome" value={bozza.nome} onChange={(e) => panel.update({ ...bozza, nome: e.target.value })} />
              </Field>
              <Field label="Indirizzo" htmlFor="doc-sp-url">
                <Input id="doc-sp-url" icon={Globe} value={bozza.indirizzo} onChange={(e) => panel.update({ ...bozza, indirizzo: e.target.value })} />
              </Field>
            </>
          )}
        </SidePanel>
      </AppWindow>
    </DesktopViewport>
  );
}

function SheetDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Apri il pannello dal basso</Button>
      <BottomSheet open={open} onClose={() => setOpen(false)} aria-label="Esempio">
        <div style={{ padding: "1.5rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
          <DrawerHeader title="Personalizza" subtitle="Bottom sheet su mobile" onClose={() => setOpen(false)} />
          <AccordionText>Tocca fuori dal pannello o la X per chiuderlo.</AccordionText>
        </div>
      </BottomSheet>
    </>
  );
}

function StandbyDemo() {
  const [on, setOn] = useState(true);
  return (
    <DesktopViewport wallpaper={WALLPAPER} style={{ height: 460 }}>
      {on ? (
        <Standby label="Dolomiti (Tramonto)" onExit={() => setOn(false)} onSettings={() => setOn(false)} />
      ) : (
        <Button variant="secondary" onClick={() => setOn(true)}>Torna in standby</Button>
      )}
    </DesktopViewport>
  );
}

function CodeDemo() {
  const [code, setCode] = useState("");
  return (
    <div style={{ width: 300 }}>
      <Field label="Codice 2FA">
        <CodeInput value={code} onValueChange={setCode} />
      </Field>
    </div>
  );
}

function SearchDemo() {
  const [q, setQ] = useState("sic");
  const results = [
    { id: "s", icon: "🔐", title: "Sicurezza", description: "Passkey, 2FA e recupero", action: noop },
    { id: "p", icon: "💳", title: "Piani", description: "Abbonamento e fatture", action: noop },
  ].filter((r) => r.title.toLowerCase().includes(q.toLowerCase()));
  return (
    <OverviewEmptyState style={{ minHeight: 0, paddingBottom: 120 }}>
      <ProfileHero name="Mario Rossi" email="mario.rossi@ticly.it" />
      <SearchBar value={q} onValueChange={setQ} results={results} />
    </OverviewEmptyState>
  );
}

// I preset della libreria puntano alle foto di login (/dolomiti-default.jpg…): qui le anteprime usano le miniature del sito
const THUMBS: Record<string, string> = {
  "/dolomiti-default.jpg": "dolomiti-tramonto-thumb",
  "/dolomiti-tre-cime.jpg": "dolomiti-tre-cime-thumb",
  "/dolomiti-kronplatz.jpg": "dolomiti-kronplatz-thumb",
  "/dolomiti.jpg": "dolomiti-sassolungo-thumb",
};
const DOC_PRESETS = WALLPAPER_PRESETS.map((w) => ({
  ...w,
  preview: w.preview.replace(/url\('(\/[^']+)'\)/, (found, path: string) => (THUMBS[path] ? `url('../assets/${THUMBS[path]}.jpg')` : found)),
}));

function WallpaperDemo() {
  const [wp, setWp] = useState("dolomiti");
  return (
    <div style={{ width: "100%", maxWidth: 760 }}>
      <WallpaperPicker presets={DOC_PRESETS} value={wp} onValueChange={setWp} />
      <p className="doc-note" style={{ marginTop: 12 }}>Selezionato: <code>{wp}</code>. Nel tuo progetto passa lo sfondo a <code>DesktopViewport</code> con <code>getWallpaperStyle(id)</code>.</p>
    </div>
  );
}

const widgetCtx: WidgetContext = {
  user: { id: "usr_8f2a", name: "Mario Rossi", email: "mario.rossi@ticly.it", role: "USER", subscription: "PRO", twoFactorEnabled: true, passkeys: [{}], createdAt: "2026-01-10" },
  now: new Date(),
  securityScore: 80,
  tokens: { balance: 1500, monthly: 5000 },
  apps: [],
  searchQuery: "",
  onSearchQueryChange: noop,
  searchResults: [],
  searchSuggestions: [],
  notes: "Ricordati di rinnovare la passkey",
  onNotesChange: noop,
  onNavigate: noop,
  onManageBilling: noop,
  onExportData: noop,
};

const DEMO_WIDGETS: DashboardWidgetConfig[] = DEFAULT_DASHBOARD_WIDGETS.filter((w) => ["identity", "security", "tokens", "scratchpad"].includes(w.id)).map((w, i) => ({ ...w, enabled: true, order: i + 1, size: w.id === "identity" ? "2x" : "1x" }));

function WidgetsDemo() {
  return (
    <div className="dw-grid-container">
      <div className="dw-grid">
        {DEMO_WIDGETS.map((w) => (
          <WidgetTile key={w.id} widget={w} isEditMode={false} isPressable={PRESSABLE_WIDGETS.has(w.id)} onDragStart={noop} onDrag={noop} onDragEnd={noop} onRemove={noop} onMove={noop} onSizeChange={noop} onResizeStart={noop} onResizePreview={noop} onResizeEnd={noop}>
            <WidgetContent widget={w} ctx={widgetCtx} />
          </WidgetTile>
        ))}
      </div>
    </div>
  );
}

function CustomizerDemo() {
  const [view, setView] = useState<"layout" | "gallery">("layout");
  return (
    <div style={{ width: 384, maxWidth: "100%" }}>
      <WidgetCustomizer widgets={DEFAULT_DASHBOARD_WIDGETS} view={view} onViewChange={setView} renderPreview={(w) => <WidgetContent widget={w} ctx={widgetCtx} />} onApplyPreset={noop} onAdd={noop} onReveal={noop} onRemove={noop} onMove={noop} onSizeChange={noop} onReorderStart={noop} onReorder={noop} onReorderEnd={noop} onReset={noop} onClose={noop} onDone={noop} />
    </div>
  );
}

/* ───────────── Contenuti ───────────── */

export interface DocSection {
  id: string;
  title: string;
  intro: ReactNode;
  items: DocItem[];
}

const SECTIONS: DocSection[] = [
  {
    id: "inizia",
    title: "Inizia",
    intro: "just UI è una libreria di componenti React per siti e app: finestre in vetro, bottoni, liste, calendari e widget. Qui trovi come installarla e ogni componente con un'anteprima da provare e il codice da copiare.",
    items: [
      {
        id: "installazione",
        title: "Installazione",
        names: ["@justapps-it/ui"],
        description: "Installa just UI nel tuo progetto con un solo comando.",
        tips: ["Servono React 19 e Next.js 15 o successivo. Tailwind non serve.", "Framer Motion e le icone Lucide arrivano insieme, non devi installarle tu."],
        code: "npm install github:justapps-it/justUi",
      },
      {
        id: "configurazione",
        title: "Configurazione",
        names: ["styles.css"],
        description: "Importa lo stile una volta sola, nel layout principale dell'app.",
        tips: ["Le foto delle Dolomiti usate come sfondo vanno copiate nella cartella `public/` del progetto.", "Vuoi un tuo sfondo? Passalo a `DesktopViewport` e `SplitWindow` con la prop `wallpaper`."],
        code: `// app/layout.tsx
import "@justapps-it/ui/styles.css"

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it">
      <body>{children}</body>
    </html>
  )
}`,
      },
      {
        id: "con-l-ai",
        title: "Con l'AI",
        names: ["Claude", "Gemini"],
        description: "Un testo pronto da dare al tuo assistente AI, così scrive codice con just UI invece di inventare componenti.",
        tips: ["Scegli Claude o Gemini: il testo si adatta a ognuno.", "Copialo e incollalo all'inizio della conversazione."],
        stage: "start",
        preview: <AiPromptDemo />,
      },
      {
        id: "primo-esempio",
        title: "Primo esempio",
        names: ["\"use client\""],
        description: "Il punto di partenza più semplice: due bottoni in una pagina.",
        tips: ["I componenti hanno stato e animazioni: usali in file che iniziano con `\"use client\"`."],
        preview: (
          <div style={{ display: "flex", gap: 12 }}>
            <Button>Primario</Button>
            <Button variant="secondary">Secondario</Button>
          </div>
        ),
        code: `"use client"

import { Button } from "@justapps-it/ui"

export function Azioni() {
  return (
    <div style={{ display: "flex", gap: 12 }}>
      <Button>Primario</Button>
      <Button variant="secondary">Secondario</Button>
    </div>
  )
}`,
      },
    ],
  },
  {
    id: "finestre",
    title: "Finestre e layout",
    intro: "Le strutture che tengono insieme una pagina: le finestre, le viste con il titolo, la barra in alto e quella in basso.",
    items: [
      {
        id: "split-window",
        title: "Split window",
        names: ["SplitWindow"],
        description: "Una finestra divisa in due: presentazione a sinistra, modulo a destra. Fatta per le pagine di accesso e registrazione.",
        tips: ["Sotto gli 860px di larghezza resta solo il modulo."],
        stage: "full",
        preview: <LoginDemo />,
        code: `<SplitWindow
  left={
    <>
      <div>
        <Logo style={{ fontSize: "1.85rem", marginBottom: "2rem" }} />
        <PanelHero title="Bentornato nel tuo workspace." description="Un'unica identità per tutti i servizi." />
      </div>
      <FeatureList>
        <FeatureRow icon={KeyRound} title="Passkey FIDO2 Native" description="Face ID o Touch ID" />
      </FeatureList>
    </>
  }
  right={
    <form>
      <FormHeader title="Accedi al tuo Account" description="Inserisci le tue credenziali" />
      <Field label="Email o Username"><Input icon={Mail} placeholder="nome@ticly.it" /></Field>
      <Field label="Password"><PasswordInput placeholder="••••••••••••" /></Field>
      <Button type="submit" size="lg" block>Accedi con Password</Button>
      <Divider />
      <Button variant="secondary" block>Accedi con Passkey Biometrica</Button>
      <FormFooter text="Non hai ancora un account?" linkLabel="Registrati gratis" href="/register" />
    </form>
  }
/>`,
        props: [
          ["left", "ReactNode", "Contenuto del pannello sinistro."],
          ["right", "ReactNode", "Contenuto del pannello destro (il modulo)."],
          ["wallpaper", "string", "Sfondo CSS. Default: Dolomiti al tramonto."],
          ["contentWidth", "number | string", "Larghezza massima del contenuto a destra. Default 390."],
        ],
      },
      {
        id: "finestra-app",
        title: "Finestra app",
        names: ["DesktopViewport", "AppWindow", "Sidebar", "MainContent", "Drawer"],
        description: "La finestra di una dashboard: menu a sinistra, contenuti al centro e un pannello che si apre di lato.",
        tips: ["Prova a cliccare le voci del menu e il bottone «Configura 2FA»."],
        stage: "full",
        preview: <AppDemo />,
        code: `<DesktopViewport>
  <AppWindow editMode={drawerOpen}>
    <Sidebar>
      <Logo />
      <TokenBox value={1500} max={5000} />
      <SidebarNav>
        <SidebarNavItem icon={<ShieldCheck size={18} />} active>Sicurezza</SidebarNavItem>
        <SidebarNavItem icon={<CreditCard size={18} />}>Piani</SidebarNavItem>
      </SidebarNav>
      <SidebarFooter>
        <SidebarUser name="Mario Rossi" email="mario.rossi@ticly.it" />
        <SidebarLogout onClick={esci} />
      </SidebarFooter>
    </Sidebar>
    <MainContent drawerOpen={drawerOpen}>
      <View>
        <ViewHeader title="Sicurezza & Autenticazione" subtitle="Passkey, 2FA e recupero" />
        {/* contenuto */}
      </View>
    </MainContent>
    <Drawer open={drawerOpen} variant="split">
      <DrawerHeader icon={ShieldCheck} title="Configura 2FA TOTP" onClose={chiudi} />
    </Drawer>
  </AppWindow>
</DesktopViewport>`,
        props: [
          ["DesktopViewport.wallpaper", "string", "Sfondo a tutto schermo."],
          ["AppWindow.editMode", "boolean", "Allarga la finestra quando è aperto un pannello laterale."],
          ["Sidebar.open / onClose", "boolean / () => void", "Su mobile apre la sidebar sopra i contenuti, con l'overlay."],
          ["SidebarNavItem.active", "boolean", "Voce selezionata: diventa una pillola e le vicine si modellano attorno."],
          ["MainContent.drawerOpen", "boolean", "Stringe gli angoli quando c'è un pannello accanto."],
          ["Drawer.variant", "\"panel\" | \"split\"", "Pannello da 384px (personalizzazione) o da 420px (2FA)."],
        ],
      },
      VIEW_ITEM,
      APPBAR_ITEM,
      TABBAR_ITEM,
      SCREEN_ITEM,
      {
        id: "pannelli",
        title: "Pannelli",
        names: ["GlassPanel", "ModularPanel", "CornerGroup"],
        description: "Riquadri in vetro per raggruppare informazioni, da soli o uno accanto all'altro.",
        tips: ["Quando sono raggruppati, gli angoli esterni sono molto tondi e quelli in mezzo quasi dritti: sembrano un pezzo unico."],
        stage: "start",
        preview: (
          <div style={{ display: "grid", gap: 16 }}>
            <GlassPanel style={{ padding: "1.5rem" }}>
              <strong>GlassPanel</strong>
              <p style={{ color: "#999", marginTop: 6 }}>Vetro scuro con bordo, come le card dei piani.</p>
            </GlassPanel>
            <CornerGroup direction="row">
              <ModularPanel><Metric label="Token AI" value="1.500" sub="disponibili su 5.000" /></ModularPanel>
              <ModularPanel><DetailRow label="Piano" value="Pro" /><DetailRow label="Membro da" value="Gennaio 2026" /></ModularPanel>
            </CornerGroup>
          </div>
        ),
        code: `<GlassPanel>Contenuto</GlassPanel>

<CornerGroup direction="row">
  <ModularPanel><Metric label="Token AI" value="1.500" sub="disponibili su 5.000" /></ModularPanel>
  <ModularPanel><DetailRow label="Piano" value="Pro" /></ModularPanel>
</CornerGroup>`,
        props: [
          ["GlassPanel.animated", "boolean", "Dissolvenza d'ingresso."],
          ["CornerGroup.direction", "\"column\" | \"row\"", "Pannelli impilati o affiancati (in colonna sotto i 900px)."],
        ],
      },
      {
        id: "barra-mobile",
        title: "Barra mobile",
        names: ["MobileHeaderBar"],
        description: "La barra in alto della dashboard sul telefono: menu, titolo e avatar.",
        tips: ["È trasparente in cima alla pagina e diventa sfocata quando scorri.", "Si vede solo sotto gli 860px, per questo qui c'è solo il codice."],
        code: `<MainContent onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 8)}>
  <MobileHeaderBar
    title="Sicurezza"
    scrolled={scrolled}
    onMenuClick={() => setMenuOpen(true)}
    avatarFallback={user.name}
  />
</MainContent>`,
        props: [
          ["scrolled", "boolean", "Mostra il materiale sfocato e il titolo."],
          ["onMenuClick / onAvatarClick", "() => void", "Pulsanti a sinistra e a destra."],
          ["avatarSrc / avatarFallback", "string", "Immagine, o nome da cui prendere l'iniziale."],
        ],
      },
    ],
  },
  {
    id: "controlli",
    title: "Controlli",
    intro: "Bottoni, campi e selettori.",
    items: [
      {
        id: "bottoni",
        title: "Bottoni",
        names: ["Button", "ButtonLink"],
        description: "I bottoni a pillola per le azioni.",
        tips: ["Tre stili e tre misure. Con `block` il bottone occupa tutta la riga.", "`ButtonLink` è lo stesso bottone, ma porta a un'altra pagina."],
        preview: (
          <>
            <Button>Primario</Button>
            <Button variant="secondary">Secondario</Button>
            <Button variant="danger">Elimina</Button>
            <Button size="sm">Piccolo</Button>
            <ButtonLink href="#" size="sm"><span>Link</span><ExternalLink size={13} /></ButtonLink>
            <Button disabled>Disabilitato</Button>
          </>
        ),
        code: `<Button>Primario</Button>
<Button variant="secondary">Secondario</Button>
<Button variant="danger">Elimina</Button>
<Button size="sm">Piccolo</Button>
<ButtonLink href="https://music.ticly.it" size="sm">Link</ButtonLink>
<Button size="lg" block>Accedi con Password</Button>`,
        props: [
          ["variant", "\"primary\" | \"secondary\" | \"danger\"", "Bianco, vetro o rosso. Default primary (ButtonLink: secondary)."],
          ["size", "\"sm\" | \"md\" | \"lg\"", "Piccolo per liste e intestazioni, grande per i moduli di accesso."],
          ["block", "boolean", "Larghezza piena."],
        ],
      },
      {
        id: "bottoni-connessi",
        title: "Bottoni connessi",
        names: ["ButtonGroup", "ButtonGroupItem"],
        description: "Bottoni uniti in un blocco per scegliere una sola opzione, come le voci di un menu.",
        tips: ["Quello scelto diventa una pillola e i vicini si adattano attorno.", "Funzionano in colonna, come un menu laterale, o in riga.", "Senza `value` sono semplici bottoni uniti, senza scelta."],
        stage: "start",
        preview: (
          <div style={{ display: "flex", gap: 24, flexWrap: "wrap", alignItems: "flex-start" }}>
            <div style={{ width: 220 }}>
              <ButtonGroup defaultValue="sicurezza" aria-label="Sezioni">
                <ButtonGroupItem value="account" icon={<User size={18} />}>Account</ButtonGroupItem>
                <ButtonGroupItem value="sicurezza" icon={<ShieldCheck size={18} />}>Sicurezza</ButtonGroupItem>
                <ButtonGroupItem value="notifiche" icon={<Bell size={18} />}>Notifiche</ButtonGroupItem>
                <ButtonGroupItem value="piani" icon={<CreditCard size={18} />}>Piani</ButtonGroupItem>
              </ButtonGroup>
            </div>
            <div style={{ width: 200 }}>
              <ButtonGroup aria-label="Azioni">
                <ButtonGroupItem icon={<Download size={18} />}>Esporta dati</ButtonGroupItem>
                <ButtonGroupItem icon={<LogOut size={18} />}>Esci</ButtonGroupItem>
              </ButtonGroup>
            </div>
            <ButtonGroup orientation="horizontal" defaultValue="mese" aria-label="Periodo">
              <ButtonGroupItem value="giorno">Giorno</ButtonGroupItem>
              <ButtonGroupItem value="settimana">Settimana</ButtonGroupItem>
              <ButtonGroupItem value="mese">Mese</ButtonGroupItem>
              <ButtonGroupItem value="anno">Anno</ButtonGroupItem>
            </ButtonGroup>
          </div>
        ),
        code: `// Selettore verticale, come la sidebar
<ButtonGroup defaultValue="sicurezza">
  <ButtonGroupItem value="account" icon={<User size={18} />}>Account</ButtonGroupItem>
  <ButtonGroupItem value="sicurezza" icon={<ShieldCheck size={18} />}>Sicurezza</ButtonGroupItem>
  <ButtonGroupItem value="piani" icon={<CreditCard size={18} />}>Piani</ButtonGroupItem>
</ButtonGroup>

// Azioni connesse, senza selezione
<ButtonGroup>
  <ButtonGroupItem icon={<Download size={18} />} onClick={esporta}>Esporta dati</ButtonGroupItem>
  <ButtonGroupItem icon={<LogOut size={18} />} onClick={esci}>Esci</ButtonGroupItem>
</ButtonGroup>

// Orizzontale, controllato
<ButtonGroup orientation="horizontal" value={periodo} onValueChange={setPeriodo}>
  <ButtonGroupItem value="mese">Mese</ButtonGroupItem>
  <ButtonGroupItem value="anno">Anno</ButtonGroupItem>
</ButtonGroup>`,
        props: [
          ["orientation", "\"vertical\" | \"horizontal\"", "Default vertical."],
          ["value / defaultValue", "string", "Bottone selezionato, controllato o iniziale."],
          ["onValueChange", "(value: string) => void", "Chiamata quando si sceglie un bottone con value."],
          ["ButtonGroupItem.value", "string", "Senza value il bottone è solo un'azione."],
          ["ButtonGroupItem.icon / active", "ReactNode / boolean", "Icona a sinistra; active forza la pillola."],
        ],
      },
      {
        id: "altri-bottoni",
        title: "Altri bottoni",
        names: ["CtaButton", "CirButton", "IconButton"],
        description: "Tre bottoni per casi particolari.",
        tips: ["Il bottone grande che occupa tutta la larghezza, per l'azione principale di una pagina.", "La pillola bianca con la freccia.", "Il bottone quadrato con solo l'icona."],
        preview: (
          <>
            <div style={{ display: "flex", gap: 12, width: 420 }}>
              <CtaButton>CTA primario</CtaButton>
              <CtaButton variant="secondary">CTA secondario</CtaButton>
            </div>
            <CirButton href="#">Scopri</CirButton>
            <IconButton aria-label="Chiudi"><X size={14} /></IconButton>
            <IconButton round aria-label="Chiudi"><X size={14} /></IconButton>
          </>
        ),
        code: `<CtaButton>Abbonati</CtaButton>
<CtaLink href="/pricing" variant="secondary">Annulla</CtaLink>
<CirButton href="/ui/">Scopri</CirButton>
<IconButton round aria-label="Chiudi"><X size={14} /></IconButton>`,
        props: [
          ["CtaButton.variant", "\"primary\" | \"secondary\"", "Viola pieno o vetro."],
          ["CirButton.arrow", "boolean", "Freccia a destra. Default true."],
          ["IconButton.round", "boolean", "Tondo da 28px, come la chiusura dei drawer."],
        ],
      },
      {
        id: "campi",
        title: "Campi",
        names: ["Field", "Input", "PasswordInput"],
        description: "I campi di un modulo: etichetta, campo con icona e password.",
        tips: ["Accanto all'etichetta puoi mettere un elemento, per esempio «Password dimenticata?».", "Il campo password ha il tasto per mostrarla."],
        stage: "start",
        preview: (
          <div style={{ display: "flex", flexDirection: "column", gap: "1.1rem", maxWidth: 390 }}>
            <Field label="Email o Username"><Input icon={Mail} placeholder="nome@ticly.it" /></Field>
            <Field label="Password" trailing={<a href="#" style={{ color: "rgba(255,255,255,0.65)", fontSize: "0.78rem" }}>Dimenticata?</a>}>
              <PasswordInput placeholder="••••••••••••" defaultValue="segreta" />
            </Field>
            <Field label="Nome"><Input placeholder="Mario Rossi" /></Field>
          </div>
        ),
        code: `<Field label="Email o Username">
  <Input icon={Mail} placeholder="nome@ticly.it" />
</Field>

<Field label="Password" trailing={<Link href="/recover">Dimenticata?</Link>}>
  <PasswordInput placeholder="••••••••••••" />
</Field>`,
        props: [
          ["Field.label / trailing", "ReactNode", "Etichetta e, a destra, un link o un'azione."],
          ["Input.icon", "LucideIcon", "Icona a sinistra, es. Mail."],
          ["PasswordInput.icon", "LucideIcon | null", "Default Lock; null per nessuna icona."],
        ],
      },
      {
        id: "codice-2fa",
        title: "Codice 2FA",
        names: ["CodeInput"],
        description: "Il campo per il codice della verifica in due passaggi, grande e centrato.",
        tips: ["`onValueChange` riceve solo le cifre.", "Con `backup` accetta anche i codici di recupero, nel formato XXXX-XXXX."],
        preview: <CodeDemo />,
        code: `const [code, setCode] = useState("")

<CodeInput value={code} onValueChange={setCode} />
<CodeInput backup value={backupCode} onValueChange={setBackupCode} />`,
        props: [
          ["backup", "boolean", "Codice di backup invece delle 6 cifre."],
          ["onValueChange", "(value: string) => void", "Valore già ripulito."],
        ],
      },
      {
        id: "cir-tabs",
        title: "Tabs a pillola",
        names: ["CirTabs"],
        description: "Un selettore a pillola con la scheda scelta in bianco, in riga o in colonna.",
        deprecated: (
          <>
            Continua a funzionare, ma per i nuovi progetti usa i <a href="#bottoni-connessi">bottoni connessi</a> (<code>ButtonGroup</code>), orizzontali o verticali.
          </>
        ),
        stage: "start",
        preview: (
          <div style={{ display: "flex", gap: 24, flexWrap: "wrap", alignItems: "flex-start" }}>
            <CirTabs items={[{ value: "self", label: "Self-hosted" }, { value: "cloud", label: "Cloud" }, { value: "ibrido", label: "Ibrido" }]} />
            <div style={{ width: 240 }}>
              <CirTabs vertical items={[{ value: "account", label: "Account" }, { value: "sicurezza", label: "Sicurezza" }, { value: "piani", label: "Piani" }]} />
            </div>
          </div>
        ),
        code: `<CirTabs
  items={[
    { value: "self", label: "Self-hosted" },
    { value: "cloud", label: "Cloud" },
  ]}
  value={modo}
  onValueChange={setModo}
/>

<CirTabs vertical items={voci} />`,
        props: [
          ["items", "{ value, label, icon? }[]", "Le schede."],
          ["value / defaultValue / onValueChange", "string", "Scheda selezionata."],
          ["vertical", "boolean", "In colonna."],
        ],
      },
      FAB_ITEM,
      MESSAGEBAR_ITEM,
      SLIDE_ITEM,
    ],
  },
  {
    id: "liste",
    title: "Liste",
    intro: "Una sola lista per siti e app. Ogni riga può essere solo testo, un link, una fisarmonica che si apre, o avere azioni nascoste.",
    items: [
      {
        id: "lista",
        title: "Lista",
        names: ["List", "ListItem"],
        platforms: { ios: "JustList, JustRow", android: "soon" },
        description: "La lista di base: righe unite in un unico blocco.",
        tips: ["Una riga può essere solo testo, un link o una fisarmonica che si apre.", "Nell'anteprima trovi un esempio di ognuna."],
        stage: "start",
        preview: (
          <List>
            <ListItem icon={<Globe size={20} />} title="Lingua" description="Lingua dell'interfaccia" trailing="Italiano" />
            <ListItem icon={<Moon size={20} />} title="Aspetto" description="Scuro, sfondo Dolomiti" onClick={noop} />
            <ListItem icon={<Key size={20} />} title="Passkeys" category="Hardware Key" description="1 chiave registrata" trailing={<StatusPill active>1 Attive</StatusPill>}>
              <AccordionText>Accedi all'istante con impronta, volto o chiave di sicurezza USB.</AccordionText>
              <AccordionFooter><Button size="sm">Aggiungi passkey</Button></AccordionFooter>
            </ListItem>
            <ListItem index="02" icon={<Music size={18} />} title="ticly music" category="Streaming Audio" description="Ascolto Hi-Fi FLAC e download offline" trailing="Hi-Fi FLAC">
              <AccordionText>Qualità studio fino a 24-bit / 192kHz.</AccordionText>
              <CheckList items={["Download offline", "Skip illimitati", "Nessuna pubblicità"]} />
              <AccordionFooter status="Hi-Fi FLAC"><ButtonLink href="#" size="sm"><span>Ascolta</span><ExternalLink size={13} /></ButtonLink></AccordionFooter>
            </ListItem>
          </List>
        ),
        code: `<List>
  <ListItem icon={<Globe size={20} />} title="Lingua" trailing="Italiano" />
  <ListItem icon={<Moon size={20} />} title="Aspetto" description="Scuro" onClick={apriAspetto} />
  <ListItem icon={<Key size={20} />} title="Passkeys" category="Hardware Key"
    description="1 chiave registrata" trailing={<StatusPill active>1 Attive</StatusPill>}>
    <AccordionText>Accedi con impronta, volto o chiave USB.</AccordionText>
    <AccordionFooter><Button size="sm">Aggiungi passkey</Button></AccordionFooter>
  </ListItem>
  <ListItem index="02" title="ticly music" trailing="Hi-Fi FLAC">
    <CheckList items={["Download offline", "Skip illimitati"]} />
    <AccordionFooter status="Hi-Fi FLAC"><ButtonLink href="/music" size="sm">Ascolta</ButtonLink></AccordionFooter>
  </ListItem>
</List>`,
        props: [
          ["List.variant", "\"stack\" | \"compact\"", "Righe grandi (default) o piccole."],
          ["title / description / category", "ReactNode", "Titolo, riga sotto (da chiusa) ed etichetta maiuscola."],
          ["icon / index / trailing", "ReactNode", "Icona, numero a sinistra, testo o elemento a destra."],
          ["onClick / href", "() => void / string", "Riga cliccabile o link."],
          ["children", "ReactNode", "Contenuto che si apre: la riga diventa una fisarmonica."],
          ["open / defaultOpen / onOpenChange", "boolean", "Stato della fisarmonica, controllato o iniziale."],
          ["actions", "{ icon, label, onClick, danger? }[]", "Azioni che escono scorrendo la riga: vedi Azioni sulle righe."],
        ],
      },
      LIST_ACTIONS_ITEM,
      {
        id: "lista-piani",
        title: "Varianti per piano",
        names: ["tone", "highlighted", "Price", "Tag"],
        description: "Righe colorate per mettere in evidenza un piano o un'opzione.",
        tips: ["Il bordo può essere viola, oro o bianco.", "La riga attiva è evidenziata, con il prezzo e le etichette accanto al nome."],
        stage: "start",
        preview: (
          <List>
            <ListItem highlighted leading={<Price value="€0" />} title="Free" description="Modelli gratuiti • 1 Space" badges={<Tag tone="success">Piano Attivo</Tag>} trailing="In uso">
              <CheckList items={["5 modelli gratuiti", "1 Space"]} />
            </ListItem>
            <ListItem tone="pro" leading={<Price value="€9" />} title="Pro" description="2.000.000 token/mese" badges={<Tag>Consigliato</Tag>} trailing={<Button size="sm">Scegli</Button>}>
              <CheckList items={["Claude Haiku 4.5, Kimi K2.6", "5 Spaces"]} />
            </ListItem>
            <ListItem tone="mega" leading={<Price value="€29" />} title="Mega" description="10.000.000 token/mese" badges={<Tag tone="gold">Potenza 5x</Tag>} trailing={<Button variant="secondary" size="sm">Scegli</Button>}>
              <CheckList items={["Claude Opus 5, GPT-5.5", "20 Spaces"]} />
            </ListItem>
            <ListItem tone="ultra" leading={<Price value="€99" />} title="Ultra" description="Crediti estesi e Spaces illimitati" badges={<Tag tone="white">Top di Gamma</Tag>} trailing={<Button variant="secondary" size="sm">Scegli</Button>}>
              <CheckList items={["Claude Fable 5.1, GPT-6 Astra", "Spaces illimitati"]} />
            </ListItem>
          </List>
        ),
        code: `<List>
  <ListItem highlighted leading={<Price value="€0" />} title="Free"
    badges={<Tag tone="success">Piano Attivo</Tag>} trailing="In uso" />
  <ListItem tone="pro" leading={<Price value="€9" />} title="Pro"
    badges={<Tag>Consigliato</Tag>} trailing={<Button size="sm">Scegli</Button>}>
    <CheckList items={["5 Spaces", "Modelli avanzati"]} />
  </ListItem>
  <ListItem tone="mega" leading={<Price value="€29" />} title="Mega"
    badges={<Tag tone="gold">Potenza 5x</Tag>} />
  <ListItem tone="ultra" leading={<Price value="€99" />} title="Ultra"
    badges={<Tag tone="white">Top di Gamma</Tag>} />
</List>`,
        props: [
          ["tone", "\"pro\" | \"mega\" | \"ultra\"", "Colore del bordo (solo variante stack)."],
          ["highlighted", "boolean", "Evidenzia la riga, come il piano attivo."],
          ["leading", "ReactNode", "Blocco prima del titolo, es. <Price />."],
          ["badges", "ReactNode", "Etichette accanto al titolo, es. <Tag />."],
          ["Price.value / period", "ReactNode", "Prezzo e periodo (default \"/mese\")."],
          ["Tag.tone", "\"neutral\" | \"gold\" | \"white\" | \"success\"", "Colore dell'etichetta."],
        ],
      },
      {
        id: "lista-compatta",
        title: "Lista compatta",
        names: ["List variant=\"compact\""],
        description: "Righe più piccole, per elenchi lunghi come i risultati di una ricerca.",
        tips: ["Anche qui una riga può essere un link, un'azione o una fisarmonica."],
        stage: "start",
        preview: (
          <div style={{ maxWidth: 420 }}>
            <List variant="compact">
              <ListItem icon="🔐" title="Sicurezza" description="Passkey e 2FA" href="#" />
              <ListItem icon="💳" title="Abbonamento" description="Gestisci il piano" onClick={noop} />
              <ListItem icon="🎧" title="ticly music" description="Hi-Fi FLAC">
                <AccordionText style={{ marginBottom: 0 }}>Streaming in alta fedeltà e download offline.</AccordionText>
              </ListItem>
            </List>
          </div>
        ),
        code: `<List variant="compact">
  <ListItem icon="🔐" title="Sicurezza" description="Passkey e 2FA" href="/sicurezza" />
  <ListItem icon="💳" title="Abbonamento" description="Gestisci il piano" onClick={apri} />
  <ListItem icon="🎧" title="ticly music" description="Hi-Fi FLAC">
    <AccordionText>Streaming in alta fedeltà.</AccordionText>
  </ListItem>
</List>`,
      },
      {
        id: "righe",
        title: "Righe di dispositivi",
        names: ["ListRowGroup", "ListRow", "ListEmpty"],
        description: "Righe separate per elencare oggetti, per esempio i dispositivi collegati.",
        tips: ["Quando l'elenco è vuoto c'è il riquadro tratteggiato."],
        stage: "start",
        preview: (
          <div style={{ maxWidth: 560 }}>
            <ListRowGroup>
              <ListRow icon={Laptop} title="Passkey Dispositivo" meta="#a1b2c3d4" subtitle="Registrata il 10 gennaio 2026" action={<Button variant="danger" style={{ padding: "0.35rem 0.85rem", fontSize: "0.76rem" }}>Rimuovi</Button>} />
              <ListRow icon={Laptop} title="Passkey Dispositivo" meta="#e5f6a7b8" subtitle="Registrata il 2 marzo 2026" />
            </ListRowGroup>
            <ListEmpty>Nessuna Passkey biometrica attiva.</ListEmpty>
          </div>
        ),
        code: `<ListRowGroup>
  <ListRow
    icon={Laptop}
    title="Passkey Dispositivo"
    meta="#a1b2c3d4"
    subtitle="Registrata il 10 gennaio 2026"
    action={<Button variant="danger" size="sm">Rimuovi</Button>}
  />
</ListRowGroup>

<ListEmpty>Nessuna Passkey biometrica attiva.</ListEmpty>`,
      },
      {
        id: "dettagli",
        title: "Etichetta e valore",
        names: ["DetailRow", "Metric"],
        description: "Coppie di etichetta e valore, come «Piano: Pro», e numeri grandi con la loro etichetta.",
        stage: "start",
        preview: (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32, maxWidth: 640 }}>
            <Metric label="Token AI" value="1.500" sub="disponibili su 5.000" />
            <div>
              <DetailRow label="Piano" value="Pro" />
              <DetailRow label="Membro da" value="Gennaio 2026" />
              <DetailRow label="ID account" value="usr_8f2a" />
            </div>
          </div>
        ),
        code: `<Metric label="Token AI" value="1.500" sub="disponibili su 5.000" />

<DetailRow label="Piano" value="Pro" />
<DetailRow label="Membro da" value="Gennaio 2026" />`,
      },
      SETTINGS_ITEM,
      SKELETON_ITEM,
    ],
  },
  {
    id: "accesso",
    title: "Accesso e profilo",
    intro: "I pezzi delle pagine di accesso, registrazione e profilo.",
    items: [
      {
        id: "intestazioni",
        title: "Logo e intestazioni",
        names: ["Logo", "PanelHero", "FormHeader", "FeatureRow"],
        description: "Il logo e i titoli di una pagina di accesso.",
        tips: ["Il logo testuale, il titolo grande, il titolo del modulo e le righe con icona."],
        stage: "start",
        preview: (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32 }}>
            <div>
              <Logo href="#" style={{ fontSize: "1.85rem", marginBottom: "1.5rem" }} />
              <PanelHero title="Bentornato nel tuo workspace." description="Un'unica identità crittografata." />
              <FeatureList>
                <FeatureRow icon={KeyRound} title="Passkey FIDO2 Native" description="Face ID o Touch ID" />
              </FeatureList>
            </div>
            <div>
              <FormHeader title="Accedi al tuo Account" description="Inserisci le tue credenziali per autenticarti">
                <AppRedirectChip name="just UI" logo="../assets/just-ui-icona-192.png" />
              </FormHeader>
            </div>
          </div>
        ),
        code: `<Logo />
<PanelHero title="Bentornato nel tuo workspace." description="Un'unica identità crittografata." />
<FeatureList>
  <FeatureRow icon={KeyRound} title="Passkey FIDO2 Native" description="Face ID o Touch ID" />
</FeatureList>

<FormHeader title="Accedi al tuo Account" description="Inserisci le tue credenziali">
  <AppRedirectChip name="ticly music" logo="/logos/ticly-music.png" />
</FormHeader>`,
        props: [
          ["Logo.href", "string", "Default \"/\". Il testo di default è ticly."],
          ["FeatureRow.icon", "LucideIcon", "Icona nel quadratino a sinistra."],
          ["AppRedirectChip.name / logo", "string", "App verso cui si verrà reindirizzati (usa next/image)."],
        ],
      },
      {
        id: "account",
        title: "Account ricordato",
        names: ["AccountChip", "Alert", "FormFooter"],
        description: "Per quando l'utente è già conosciuto: il saluto sopra il modulo, il messaggio d'errore e il link per registrarsi.",
        stage: "start",
        preview: (
          <div style={{ maxWidth: 390 }}>
            <AccountChip name="Mario" email="mario.rossi@ticly.it" onChange={noop} />
            <Alert>Password non corretta. Riprova.</Alert>
            <FormFooter text="Non hai ancora un account?" linkLabel="Registrati gratis" href="#" />
          </div>
        ),
        code: `<AccountChip name="Mario" email="mario.rossi@ticly.it" onChange={usaAltroAccount} />
{errore && <Alert>{errore}</Alert>}
<FormFooter text="Non hai ancora un account?" linkLabel="Registrati gratis" href="/register" />`,
        props: [
          ["AccountChip.onChange", "() => void", "Mostra il pulsante Cambia."],
          ["AccountChip.greeting", "(name) => ReactNode", "Default \"Ciao, nome!\"."],
        ],
      },
      {
        id: "profilo",
        title: "Profilo e ricerca",
        names: ["ProfileHero", "SearchBar", "OverviewEmptyState"],
        description: "La foto del profilo con nome ed email, e una ricerca con i risultati che compaiono sotto.",
        tips: ["Prova a scrivere nella ricerca."],
        preview: <SearchDemo />,
        code: `<OverviewEmptyState>
  <ProfileHero name={user.name} email={user.email} avatarSrc={user.avatar} />
  <SearchBar value={query} onValueChange={setQuery} results={risultati} />
</OverviewEmptyState>`,
        props: [
          ["SearchBar.results", "{ id, icon?, title, description?, action }[]", "Se presente, mostra la tendina mentre si scrive."],
          ["ProfileHero.online", "boolean", "Pallino verde sull'avatar. Default true."],
        ],
      },
      {
        id: "sfondi",
        title: "Sfondi",
        names: ["WallpaperPicker", "WallpaperSwatch"],
        description: "Per scegliere lo sfondo: le foto delle Dolomiti o il nero.",
        stage: "start",
        preview: <WallpaperDemo />,
        code: `const [sfondo, setSfondo] = useState("dolomiti")

<WallpaperPicker value={sfondo} onValueChange={setSfondo} />
<DesktopViewport wallpaper={getWallpaperStyle(sfondo)}>…</DesktopViewport>`,
      },
    ],
  },
  {
    id: "stati",
    title: "Stati e pannelli",
    intro: "Messaggi, caricamento e pannelli che si aprono sopra la pagina.",
    items: [
      {
        id: "avvisi",
        title: "Avvisi e indicatori",
        names: ["Notice", "StatusPill", "HealthBar", "Divider", "Spinner"],
        description: "Messaggi ed etichette che dicono come stanno le cose.",
        tips: ["Messaggi di esito, come riuscito o errore, dentro una sezione.", "Etichette a pillola per lo stato.", "La barra della salute dell'account: verde da 80, gialla da 50.", "Il separatore «Oppure» e l'indicatore di caricamento."],
        stage: "start",
        preview: (
          <div style={{ display: "grid", gap: 4, maxWidth: 560 }}>
            <Notice>Passkey registrata con successo.</Notice>
            <Notice variant="error">Impossibile salvare le modifiche.</Notice>
            <div style={{ display: "flex", gap: 8, margin: "4px 0 8px" }}>
              <StatusPill active>2 Attive</StatusPill>
              <StatusPill>Inattiva</StatusPill>
            </div>
            <HealthBar value={80} style={{ marginTop: 0 }} />
            <HealthBar value={45} />
            <Divider />
            <Spinner label="Sincronizzazione workspace..." />
          </div>
        ),
        code: `<Notice>Passkey registrata con successo.</Notice>
<Notice variant="error">Impossibile salvare le modifiche.</Notice>
<StatusPill active>2 Attive</StatusPill>
<HealthBar value={80} />
<Divider />
<Spinner label="Sincronizzazione workspace..." />`,
        props: [
          ["Notice.variant", "\"success\" | \"error\"", "Verde o rosso."],
          ["StatusPill.active", "boolean", "Verde se attivo, grigio altrimenti."],
          ["HealthBar.value / label", "number / ReactNode", "Punteggio 0-100 ed etichetta."],
          ["Divider.label", "ReactNode", "Default \"Oppure\"."],
        ],
      },
      TOAST_ITEM,
      {
        id: "bottom-sheet",
        title: "Bottom sheet",
        names: ["BottomSheet"],
        description: "Il pannello che sale dal basso sul telefono, con lo sfondo che si scurisce.",
        tips: ["Copre tutta la pagina."],
        preview: <SheetDemo />,
        code: `<BottomSheet open={open} onClose={() => setOpen(false)} aria-label="Personalizza">
  <DrawerHeader title="Personalizza" onClose={() => setOpen(false)} />
</BottomSheet>`,
      },
      {
        id: "pannello-laterale",
        title: "Pannello laterale",
        names: ["SidePanel", "useSidePanel", "useCompactLayout"],
        description: "Un pannello per vedere o modificare qualcosa senza cambiare pagina.",
        tips: ["Sul computer entra da destra, accanto ai contenuti.", "Sul telefono, sotto gli 860px, sale dal basso.", "Si chiude con Esc. I bottoni in fondo restano sempre visibili."],
        stage: "full",
        preview: <SidePanelDemo />,
        code: `const panel = useSidePanel<Servizio>()

<AppWindow {...panel.windowProps}>
  <Sidebar>…</Sidebar>
  <MainContent {...panel.mainProps}>
    {servizi.map((s) => (
      <ListItem key={s.id} title={s.nome} onClick={() => panel.show(s)} />
    ))}
  </MainContent>
  <SidePanel
    open={panel.open}
    onClose={panel.close}
    icon={Pencil}
    title={panel.item?.nome}
    footer={
      <>
        <Button variant="secondary" onClick={panel.close}>Annulla</Button>
        <Button onClick={salva}>Salva</Button>
      </>
    }
  >
    <Field label="Nome">
      <Input value={panel.item?.nome} onChange={(e) => panel.update({ ...panel.item!, nome: e.target.value })} />
    </Field>
  </SidePanel>
</AppWindow>`,
        props: [
          ["open / onClose", "boolean / () => void", "Aperto o chiuso; onClose arriva anche da Esc, dalla X e dal tocco fuori sul telefono."],
          ["title / subtitle / icon", "ReactNode / ReactNode / LucideIcon", "L'intestazione (DrawerHeader)."],
          ["footer", "ReactNode", "Azioni sempre visibili in fondo, di solito Annulla e Salva."],
          ["variant", "\"panel\" | \"split\"", "384px (default) o 420px."],
          ["compact", "boolean", "Forza il bottom sheet (true) o il pannello (false). Di default dipende dallo schermo."],
          ["useSidePanel<T>()", "{ item, open, show, close, update, windowProps, mainProps }", "show(x) apre il pannello su x, update cambia la bozza, close chiude. windowProps va ad AppWindow, mainProps a MainContent."],
          ["useCompactLayout(query?)", "boolean", "true sotto gli 860px (o la media query che passi)."],
        ],
      },
      {
        id: "standby",
        title: "Standby",
        names: ["Standby"],
        description: "Un orologio a tutto schermo sopra lo sfondo, come un salvaschermo.",
        tips: ["Clicca per uscire."],
        stage: "full",
        preview: <StandbyDemo />,
        code: `<DesktopViewport>
  {standby ? (
    <Standby label="Dolomiti (Tramonto)" onExit={esci} onSettings={apriImpostazioni} />
  ) : (
    <AppWindow>…</AppWindow>
  )}
</DesktopViewport>`,
        props: [
          ["now", "Date", "Orario da mostrare; senza, un orologio interno aggiornato ogni secondo."],
          ["label", "ReactNode", "Capsula in basso a sinistra."],
          ["onExit / onSettings", "() => void", "Clic ovunque / pulsante in basso a destra."],
        ],
      },
    ],
  },
  CALENDAR_SECTION,
  {
    id: "widget",
    title: "Widget della dashboard",
    intro: "Widget come quelli della schermata Home di un telefono: si spostano, si ridimensionano e si scelgono da un pannello.",
    items: [
      {
        id: "widget-tile",
        title: "Griglia di widget",
        names: ["WidgetTile", "WidgetContent"],
        description: "La griglia dei widget, come la schermata Home di un telefono.",
        tips: ["Tieni premuto un widget per spostarlo o cambiargli misura.", "Ogni widget è un `WidgetTile` con dentro un `WidgetContent`. I dati arrivano tutti da un unico oggetto `ctx`."],
        stage: "start",
        preview: <WidgetsDemo />,
        code: `<div className="dw-grid-container">
  <div className="dw-grid">
    {widgets.filter((w) => w.enabled).map((w) => (
      <WidgetTile key={w.id} widget={w} isEditMode={editing}
        isPressable={PRESSABLE_WIDGETS.has(w.id)}
        onDragStart={…} onDrag={…} onDragEnd={…}
        onRemove={…} onMove={…} onSizeChange={…}
        onResizeStart={…} onResizePreview={…} onResizeEnd={…}>
        <WidgetContent widget={w} ctx={ctx} />
      </WidgetTile>
    ))}
  </div>
</div>`,
      },
      {
        id: "widget-customizer",
        title: "Personalizzazione",
        names: ["WidgetCustomizer"],
        deprecated: "Continua a funzionare, ma non viene più aggiornato: evitalo nei nuovi progetti.",
        description: "Il pannello per scegliere quali widget mostrare.",
        tips: ["Ha i layout pronti, l'elenco dei widget attivi e la galleria.", "Di solito si apre in un pannello laterale accanto alla dashboard."],
        preview: <CustomizerDemo />,
        code: `<Drawer open={editing}>
  <WidgetCustomizer
    widgets={widgets}
    view={view}
    onViewChange={setView}
    renderPreview={(w) => <WidgetContent widget={w} ctx={ctx} />}
    onAdd={…} onRemove={…} onMove={…} onSizeChange={…}
    onReorderStart={…} onReorder={…} onReorderEnd={…}
    onApplyPreset={…} onReveal={…} onReset={…} onClose={…} onDone={…}
  />
</Drawer>`,
      },
      {
        id: "widget-extra",
        title: "Icone e angoli",
        names: ["WidgetSquircle", "InvertedCornerFillet"],
        deprecated: "Continua a funzionare, ma non viene più aggiornato: evitalo nei nuovi progetti.",
        description: "Le icone colorate dei widget e l'angolo arrotondato verso l'interno.",
        preview: (
          <>
            <WidgetSquircle id="security" size={40} />
            <WidgetSquircle id="tokens" size={40} />
            <WidgetSquircle id="scratchpad" size={40} />
            <WidgetSquircle id="aiModels" size={40} />
            <InvertedCornerFillet size={28} color="#8c52ff" />
          </>
        ),
        code: `<WidgetSquircle id="security" size={40} />
<InvertedCornerFillet position="bottom-right" size={28} color="#8c52ff" />`,
      },
      {
        id: "manutenzione",
        title: "Manutenzione",
        names: ["MaintenanceGuard"],
        description: "Quando la attivi, mostra una pagina di manutenzione a tutti tranne agli amministratori.",
        tips: ["Usa le rotte di Next.js, per questo qui c'è solo il codice."],
        code: `// app/layout.tsx
<MaintenanceGuard isMaintenance={inManutenzione} isAdmin={isAdmin} message={messaggio}>
  {children}
</MaintenanceGuard>`,
      },
    ],
  },
];

/* ───────────── Pagina ───────────── */

function Sidebar_() {
  const ids = useMemo(() => SECTIONS.flatMap((s) => s.items.map((i) => i.id)), []);
  const [active, setActive] = useState(ids[0]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-80px 0px -65% 0px" }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [ids]);

  return (
    <nav className="doc-side" aria-label="Indice">
      {SECTIONS.map((s) => (
        <div key={s.id}>
          <div className="doc-side-title">{s.title}</div>
          <ButtonGroup value={active} onValueChange={(id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" })} aria-label={s.title}>
            {s.items.map((i) => (
              <ButtonGroupItem key={i.id} value={i.id}>
                {i.title}
                {i.deprecated && <small className="doc-side-deprecated">deprecato</small>}
              </ButtonGroupItem>
            ))}
          </ButtonGroup>
        </div>
      ))}
    </nav>
  );
}

function App() {
  // Il contenuto nasce dopo il caricamento: l'ancora dell'indirizzo va raggiunta a mano
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    const go = () => document.getElementById(id)?.scrollIntoView({ block: "start", behavior: "instant" as ScrollBehavior });
    requestAnimationFrame(go);
    // Font e immagini cambiano l'altezza della pagina: si ripete quando sono pronti
    document.fonts?.ready.then(go);
    window.addEventListener("load", go, { once: true });
    return () => window.removeEventListener("load", go);
  }, []);

  return (
    <>
      <header className="doc-top">
        <a className="doc-brand" href="../">
          <img src="../assets/just-ui-icona.svg" alt="" width="26" height="26" />
          <span>just UI</span>
          <small>@justapps-it/ui</small>
        </a>
        <nav className="doc-top-links">
          <a href="../" className="doc-hide-xs">just UI</a>
          <a href="https://github.com/justapps-it/justUi" target="_blank" rel="noopener noreferrer">GitHub</a>
          <a className="doc-coffee" href="https://buymeacoffee.com/justproject" target="_blank" rel="noopener noreferrer" aria-label="Offrici un caffè su Buy Me a Coffee">
            <Coffee size={15} strokeWidth={2.2} aria-hidden="true" />
            <span>Offrici un caffè</span>
          </a>
        </nav>
      </header>
      <div className="doc-layout">
        <Sidebar_ />
        <main className="doc-main">
          <section className="doc-hero">
            <h1>just UI</h1>
            <p>I componenti React di just UI: le finestre in vetro, i bottoni, le liste e i widget di login.ticly.it, e i componenti per le app da telefono, pronti da installare. Open source con licenza AGPL-3.0.</p>
            <div className="doc-pills">
              <span className="doc-pill">React 19</span>
              <span className="doc-pill">Next.js 15+</span>
              <span className="doc-pill">TypeScript</span>
              <span className="doc-pill">Framer Motion</span>
              <span className="doc-pill">AGPL-3.0</span>
            </div>
          </section>
          <section className="doc-dolomiti" aria-labelledby="dolomiti-title">
            <img src="../assets/dolomiti-hero.jpg" alt="Le Dolomiti, lo sfondo delle finestre di just UI" />
            <div className="doc-dolomiti-text">
              <span className="doc-dolomiti-pill">Aggiornamento Dolomiti · 0.1</span>
              <h2 id="dolomiti-title">Una boccata d'aria fresca</h2>
              <p>
                Questo aggiornamento porta il nome delle Dolomiti, che fanno da sfondo alle finestre e alle anteprime di just UI. Le abbiamo scelte perché just UI vuole essere una boccata d'aria fresca per le interfacce, proprio come le Dolomiti.
              </p>
            </div>
          </section>
          {SECTIONS.map((s) => (
            <section key={s.id} className="doc-section" id={`sezione-${s.id}`}>
              <h2>{s.title}</h2>
              <p>{rich(s.intro)}</p>
              {s.items.map((item) => (
                <Item key={item.id} item={item} platforms={s.id !== "inizia"} />
              ))}
            </section>
          ))}
        </main>
      </div>
    </>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
