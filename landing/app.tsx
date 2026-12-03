// Landing di just UI: la pagina di un design system, fatta con la libreria.
// Scorre in sezioni: hero, demo dal vivo, fondamenta, galleria dei componenti con il banco di prova,
// e open source. La barra in alto (e sul telefono quella a schede) porta alle sezioni.
// Durante la build diventa HTML (server.tsx); nel browser React la rende interattiva (client.tsx).
import { useEffect, useId, useRef, useState, useSyncExternalStore, type ComponentType, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import {
  ArrowRight,
  ArrowUpRight,
  MonitorPlay,
  Atom,
  Bell,
  Blocks,
  BookOpen,
  Check,
  ChevronRight,
  Clock,
  Copy,
  CreditCard,
  Eye,
  FileCode,
  Globe,
  House,
  Image as ImageIcon,
  Key,
  KeyRound,
  Laptop,
  Layers,
  LayoutDashboard,
  LayoutGrid,
  List as ListIcon,
  Lock,
  Mail,
  Moon,
  Palette,
  Shapes,
  Download,
  Pencil,
  MousePointerClick,
  PanelBottom,
  PanelsTopLeft,
  RotateCcw,
  Rows3,
  Scale,
  Search,
  ShieldCheck,
  Smartphone,
  Coffee,
  Terminal,
  TextCursorInput,
  User,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import {
  AccordionFooter,
  AccordionText,
  AccountChip,
  Alert,
  AppWindow,
  BottomSheet,
  Button,
  ButtonGroup,
  ButtonGroupItem,
  ButtonLink,
  CheckList,
  CodeInput,
  CornerGroup,
  CtaLink,
  DEFAULT_DASHBOARD_WIDGETS,
  DesktopViewport,
  Divider,
  DrawerHeader,
  DrawerSectionTitle,
  FeatureList,
  FeatureRow,
  Field,
  FormFooter,
  FormHeader,
  GlassPanel,
  HealthBar,
  Input,
  List,
  ListEmpty,
  ListItem,
  ListRow,
  ListRowGroup,
  MainContent,
  MobileHeaderBar,
  ModularPanel,
  Notice,
  OverviewEmptyState,
  PanelHero,
  PasswordInput,
  PRESSABLE_WIDGETS,
  Price,
  ProfileHero,
  SearchBar,
  Sidebar,
  SidePanel,
  SidebarFooter,
  SidebarLogout,
  SidebarNav,
  SidebarNavItem,
  SidebarUser,
  SplitWindow,
  Standby,
  StatusPill,
  Tag,
  TokenBox,
  useSidePanel,
  View,
  ViewHeader,
  toast,
  WallpaperPicker,
  WidgetContent,
  WidgetTile,
  type ButtonSize,
  type ButtonVariant,
  type DashboardTab,
  type DashboardWidgetConfig,
  type ListItemTone,
  type ListVariant,
  type WallpaperPreset,
  type WidgetContext,
  type WidgetSize,
} from "../src";

const DOCS = "docs/";
const GITHUB = "https://github.com/justapps-it/justUi";
const COFFEE = "https://buymeacoffee.com/justproject";
const LICENSE = "https://github.com/justapps-it/justUi/blob/main/LICENSE";
const EXTERNAL = { target: "_blank", rel: "noopener noreferrer" } as const;
const ASSETS = "assets/";
const TITLE = "just UI · I componenti React in vetro";
const noop = () => {};

/* ───────────── Le sezioni della pagina ───────────── */

// La pagina scorre come i siti dei design system: hero, demo, fondamenta, componenti, open source.
// La barra in alto e la barra a schede portano alle sezioni e accendono quella che stai leggendo.
export const SECTIONS = [
  { id: "panoramica", label: "Panoramica", short: "Home", icon: House },
  { id: "dal-vivo", label: "Dal vivo", short: "Dal vivo", icon: MousePointerClick },
  { id: "componenti", label: "Componenti", short: "Componenti", icon: LayoutGrid },
  { id: "open-source", label: "Open source", short: "Open source", icon: Scale },
] as const;

// Anche le Fondamenta contano: lì nessuna voce è accesa
const SPY = ["panoramica", "dal-vivo", "fondamenta", "componenti", "open-source"];

const hashParts = (): string[] => {
  try {
    return decodeURIComponent(window.location.hash.slice(1)).split("/");
  } catch {
    return [];
  }
};

// La sezione attiva è l'ultima che ha superato una linea poco sotto la barra in alto
const readActive = () => {
  const line = Math.min(window.innerHeight * 0.4, 320);
  const root = document.documentElement;
  if (window.scrollY + window.innerHeight >= root.scrollHeight - 4) return SPY[SPY.length - 1];
  let active = SPY[0];
  for (const id of SPY) {
    const el = document.getElementById(id);
    if (el && el.getBoundingClientRect().top <= line) active = id;
  }
  return active;
};

const subscribeActive = (onChange: () => void) => {
  window.addEventListener("scroll", onChange, { passive: true });
  window.addEventListener("resize", onChange);
  return () => {
    window.removeEventListener("scroll", onChange);
    window.removeEventListener("resize", onChange);
  };
};

const useActive = () => useSyncExternalStore(subscribeActive, readActive, () => "panoramica");

/* ───────────── Gli sfondi del selettore ───────────── */

// Gli sfondi: la serie Dolomiti. preview è la miniatura, style lo sfondo a tutta pagina (sul telefono la versione -m, più leggera)
const dolomiti = (id: string, name: string, file: string): WallpaperPreset => ({
  id,
  name,
  style: `linear-gradient(rgba(0, 0, 0, .14), rgba(0, 0, 0, .36)), url("${ASSETS}${file}.jpg") center / cover no-repeat, #07090e`,
  preview: `url("${ASSETS}dolomiti-${id}-thumb.jpg") center / cover, #07090e`,
});
const WALLPAPER_PRESETS: WallpaperPreset[] = [
  dolomiti("tramonto", "Tramonto", "dolomiti-wallpaper"),
  dolomiti("tre-cime", "Tre Cime", "dolomiti-tre-cime"),
  dolomiti("kronplatz", "Kronplatz", "dolomiti-kronplatz"),
  dolomiti("sassolungo", "Sassolungo", "dolomiti-sassolungo"),
];

// Sotto questa larghezza la pagina passa alla versione telefono
const MOBILE = "(max-width: 860px)";

// Lo script in <head>: segna che c'è JavaScript prima che la pagina si disegni
export function bootScript() {
  return `document.documentElement.classList.add("lp-js");`;
}

/* ───────────── Pezzi comuni ───────────── */

// Il marchio di GitHub (lucide non ha più le icone dei marchi)
function GitHubMark({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M8 0c4.42 0 8 3.58 8 8a8.01 8.01 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z" />
    </svg>
  );
}

// Il logo: il marchio a nove pezzi e la scritta, crema e arancio sul nero
function Brand({ className }: { className?: string }) {
  return <img className={className ? `lp-brand ${className}` : "lp-brand"} src={`${ASSETS}just-ui-logo-negativo.svg`} alt="just UI" width={349} height={97} />;
}

function useCopy(value: string) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard?.writeText(value).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    }, noop);
  };
  return [copied, copy] as const;
}

function CopyButton({ copied, onCopy }: { copied: boolean; onCopy: () => void }) {
  return (
    <button type="button" className="lp-copy" onClick={onCopy}>
      {copied ? <Check size={13} /> : <Copy size={13} />}
      <span>{copied ? "Copiato" : "Copia"}</span>
    </button>
  );
}

// Campo in sola lettura con il comando da copiare
function CopyField({ label, value, icon }: { label: string; value: string; icon: LucideIcon }) {
  const id = useId();
  const [copied, copy] = useCopy(value);

  return (
    <Field className="lp-field" label={label} htmlFor={id} trailing={<CopyButton copied={copied} onCopy={copy} />}>
      <Input id={id} icon={icon} value={value} readOnly spellCheck={false} className="lp-mono-input" onFocus={(e) => e.currentTarget.select()} />
    </Field>
  );
}

// Colori minimi per il codice JSX: commenti, stringhe, tag, attributi e parentesi
const TOKEN = /(\/\/[^\n]*)|("(?:[^"\\\n]|\\.)*")|(<\/?[A-Za-z][\w.]*|\/?>)|([A-Za-z]+(?==))|([{}()[\]])/g;
const TOKEN_CLASS = ["c", "s", "t", "a", "p"];

function highlight(code: string) {
  const out: ReactNode[] = [];
  let last = 0;
  let key = 0;
  for (const m of code.matchAll(TOKEN)) {
    const at = m.index ?? 0;
    if (at > last) out.push(code.slice(last, at));
    const kind = TOKEN_CLASS[m.slice(1).findIndex(Boolean)];
    out.push(
      <span key={key++} className={`lp-tok-${kind}`}>
        {m[0]}
      </span>,
    );
    last = at + m[0].length;
  }
  if (last < code.length) out.push(code.slice(last));
  return out;
}

function CodeBlock({ code }: { code: string }) {
  const [copied, copy] = useCopy(code);
  return (
    <div className="lp-code">
      <div className="lp-code-bar">
        <span>Codice</span>
        <CopyButton copied={copied} onCopy={copy} />
      </div>
      <pre>
        <code>{highlight(code)}</code>
      </pre>
    </div>
  );
}

// Sul telefono la griglia dei widget ha una colonna: i widget larghi passano alla versione piccola.
// La build non conosce lo schermo, quindi l'HTML parte dalla versione desktop.
const subscribeNarrow = (onChange: () => void) => {
  const query = window.matchMedia(MOBILE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
const useNarrow = () =>
  useSyncExternalStore(
    subscribeNarrow,
    () => window.matchMedia(MOBILE).matches,
    () => false,
  );

/* ───────────── Stai vedendo: i nomi dei componenti sullo schermo ───────────── */

// Dove trovare ogni componente nella pagina, con le classi della libreria.
// Chi non ha una classe sua sta dentro un <Part> con il suo nome.
const SPOTS: Record<string, string> = {
  SplitWindow: ".login-window-frame",
  AppWindow: ".app-window-frame",
  Sidebar: ".premium-sidebar",
  SidebarNav: ".premium-nav-group:not([role])",
  SidebarNavItem: ".premium-nav-group:not([role]) > .premium-nav-item",
  SidebarFooter: ".bottom-corner-group",
  TokenBox: ".token-box",
  MainContent: ".premium-main-content",
  ViewHeader: ".view-header",
  ButtonGroup: ".premium-nav-group[role], .arc-corner-row[role]",
  ButtonGroupItem: "[role] > .premium-nav-item, [role] > .arc-corner-row__item",
  Button: "button.modular-btn-primary, button.modular-btn-secondary, button.modular-btn-danger",
  ButtonLink: "a.modular-btn-primary, a.modular-btn-secondary, a.modular-btn-danger",
  Field: ".lp-field",
  Input: "input.modular-input:not([type=password]):not([maxlength])",
  CodeInput: "input.modular-input[maxlength]",
  FeatureRow: ".lp-launch > div, .lp-features > div",
  List: ".accordion-stack-group, .search-results-group",
  ListItem: ".accordion-stack-item, .search-result-item",
  "ListItem tone": ".accordion-stack-item",
  AccordionText: ".accordion-stack-body > p",
  WidgetTile: ".dw-tile",
  WidgetContent: ".dw-tile-body",
  WallpaperPicker: ".lp-wallpapers > div",
  WallpaperSwatch: ".wallpaper-swatch",
  OverviewEmptyState: ".overview-empty-state",
  SearchBar: ".overview-search-bar",
  SidePanel: ".arc-side-panel",
  DrawerHeader: ".arc-side-panel__header > div",
};

// Un contenitore invisibile (display: contents) che dà il nome al componente che avvolge
function Part({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="lp-part" data-part={name}>
      {children}
    </div>
  );
}

// Illumina i pezzi con quel nome dentro scope; con reveal li porta anche sullo schermo
function spotlight(scope?: string, name?: string, reveal = false) {
  document.querySelectorAll(".lp-spot").forEach((el) => el.classList.remove("lp-spot"));
  if (!scope || !name) return;
  const selector = (SPOTS[name] ?? `[data-part="${name}"] > *`)
    .split(",")
    .map((s) => `${scope} ${s.trim()}`)
    .join(", ");
  const found = [...document.querySelectorAll<HTMLElement>(selector)].filter((el) => el.getClientRects().length > 0);
  found.forEach((el) => el.classList.add("lp-spot"));
  if (reveal) found[0]?.scrollIntoView({ block: "nearest", behavior: "smooth" });
}

// I nomi dei componenti: passandoci sopra (o toccandoli) si illumina il componente
function PartChips({ names, scope, className }: { names: string[]; scope: string; className?: string }) {
  return (
    <div className={className ? `lp-chips ${className}` : "lp-chips"} onMouseLeave={() => spotlight()}>
      {names.map((name) => (
        <button
          key={name}
          type="button"
          className="lp-chip"
          title={`Mostra ${name} nella pagina`}
          onMouseEnter={() => spotlight(scope, name)}
          onFocus={() => spotlight(scope, name)}
          onBlur={() => spotlight()}
          onClick={() => spotlight(scope, name, true)}
        >
          {name}
        </button>
      ))}
    </div>
  );
}

/* ───────────── Barra in alto ───────────── */

const NAV = SECTIONS.filter((w) => w.id !== "panoramica");

// La sezione che stai leggendo: la sua voce diventa la pillola del corner game
function useActiveSection() {
  const active = useActive();
  return active === "panoramica" ? "" : active;
}

// Come MobileHeaderBar: trasparente in cima, in vetro appena la pagina scorre
const subscribeScroll = (onChange: () => void) => {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
};

const useScrolled = () =>
  useSyncExternalStore(
    subscribeScroll,
    () => window.scrollY > 4,
    () => false,
  );

function TopBar() {
  const active = useActiveSection();
  const scrolled = useScrolled();
  return (
    <header className={scrolled ? "lp-nav is-scrolled" : "lp-nav"}>
      <div className="lp-nav-inner">
        <a className="lp-nav-logo" href="#panoramica">
          <Brand />
        </a>
        <nav className="arc-corner-row lp-nav-links" aria-label="Sezioni della pagina">
          {NAV.map((n) => (
            <a key={n.id} href={`#${n.id}`} className={`arc-corner-row__item${active === n.id ? " active" : ""}`} aria-current={active === n.id ? "true" : undefined}>
              {n.label}
            </a>
          ))}
        </nav>
        <div className="lp-nav-actions">
          <a className="lp-nav-coffee" href={COFFEE} {...EXTERNAL} aria-label="Offrici un caffè su Buy Me a Coffee">
            <Coffee size={16} strokeWidth={2.2} aria-hidden="true" />
            <span>Offrici un caffè</span>
          </a>
          <a className="lp-nav-round" href={GITHUB} {...EXTERNAL} aria-label="just UI su GitHub">
            <GitHubMark />
          </a>
          <CtaLink href={DOCS} variant="secondary" className="lp-nav-cta">
            <span className="lp-nav-long">Documentazione</span>
            <span className="lp-nav-short">Docs</span>
          </CtaLink>
        </div>
      </div>
    </header>
  );
}

/* ───────────── Barra a schede (telefono e tablet) ───────────── */

function TabBar() {
  const win = useActive();
  return (
    <nav className="lp-tabbar" aria-label="Sezioni">
      <div className="arc-corner-row lp-tabbar-row">
        {SECTIONS.map(({ id, short, icon: Icon }) => (
          <a key={id} href={`#${id}`} className={`arc-corner-row__item${win === id ? " active" : ""}`} aria-current={win === id ? "true" : undefined}>
            <Icon size={19} strokeWidth={win === id ? 2.3 : 1.9} aria-hidden="true" />
            <span>{short}</span>
          </a>
        ))}
      </div>
    </nav>
  );
}

/* ───────────── Pezzi delle sezioni ───────────── */

// Il titolo di ogni sezione: etichetta, titolo grande e una riga di spiegazione
function SectionHead({ eyebrow, title, text, actions }: { eyebrow: string; title: ReactNode; text: ReactNode; actions?: ReactNode }) {
  return (
    <div className="lp-head">
      <span className="lp-eyebrow">{eyebrow}</span>
      <h2 className="lp-h2">{title}</h2>
      <p className="lp-lead">{text}</p>
      {actions && <div className="lp-head-actions">{actions}</div>}
    </div>
  );
}

// I loghi delle tre piattaforme, disegnati a mano (lucide non ha più le icone dei marchi)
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

// Le tre piattaforme: un cerchio acceso vuol dire che il pacchetto c'è, spento che è in arrivo
type Install = { key: string; label: string; Logo: () => ReactNode; prompt?: string; command?: string; copyLabel?: string; soon?: string };
const INSTALLS: Install[] = [
  { key: "web", label: "Web", Logo: WebLogo, prompt: "$", command: "npm install github:justapps-it/justUi", copyLabel: "Copia il comando" },
  { key: "apple", label: "Apple", Logo: AppleLogo, prompt: "Xcode ›", command: "https://github.com/justapps-it/justUi", copyLabel: "Copia l'indirizzo da incollare in Xcode" },
  { key: "android", label: "Android", Logo: AndroidLogo, soon: "Jetpack Compose · in arrivo" },
];

// Il comando di installazione, da copiare con un clic. I cerchi sopra scelgono la piattaforma
function InstallPill() {
  const [key, setKey] = useState("web");
  const current = INSTALLS.find((p) => p.key === key)!;
  const [copied, copy] = useCopy(current.command ?? "");
  return (
    <div className="lp-install-box">
      <div className="lp-platforms" role="radiogroup" aria-label="Piattaforma">
        {INSTALLS.map((p) => (
          <button
            key={p.key}
            type="button"
            role="radio"
            aria-checked={p.key === key}
            className={`lp-platform${p.soon ? " is-soon" : ""}${p.key === key ? " is-on" : ""}`}
            onClick={() => setKey(p.key)}
          >
            <span className="lp-platform-logo">
              <p.Logo />
            </span>
            <span className="lp-platform-label">{p.label}</span>
          </button>
        ))}
      </div>
      {current.command ? (
        <button key={current.key} type="button" className="lp-install" onClick={copy} aria-label={`${current.copyLabel}: ${current.command}`}>
          <span className="lp-install-prompt" aria-hidden="true">
            {current.prompt}
          </span>
          <code>{current.command}</code>
          <span className="lp-install-icon">{copied ? <Check size={15} /> : <Copy size={15} />}</span>
        </button>
      ) : (
        <p key={current.key} className="lp-install is-soon">
          <span className="lp-install-prompt" aria-hidden="true">
            {current.label}
          </span>
          <span>{current.soon}</span>
        </p>
      )}
    </div>
  );
}

/* ───────────── Panoramica: l'apertura della pagina ───────────── */

// Il marchio in grande: ogni pezzo è una parte di just UI e porta lì. Il punto arancione porta alla guida.
type MarkPiece = { href: string; icon: LucideIcon; title: string; note: string; shape?: "u-left" | "u-right" };

function markPieces(): (MarkPiece | "dot")[] {
  const fam = (id: string, shape?: MarkPiece["shape"]): MarkPiece => {
    const c = CATALOG.find((x) => x.id === id)!;
    return { href: `${DOCS}#sezione-${c.id}`, icon: c.icon, title: c.title.split(" ")[0], note: `${c.items.length} componenti`, shape };
  };
  return [
    fam("finestre"),
    fam("controlli"),
    "dot",
    fam("liste"),
    fam("accesso"),
    fam("stati"),
    fam("widget", "u-left"),
    { href: "#fondamenta", icon: Palette, title: "Fondamenta", note: "Vetro e colori", shape: "u-right" },
    { href: "#dal-vivo", icon: MonitorPlay, title: "Dal vivo", note: "Una dashboard vera" },
  ];
}

function HeroMark() {
  return (
    <figure className="lp-mark">
      <nav className="lp-mark-grid" aria-label="Le parti di just UI">
        {markPieces().map((p, i) =>
          p === "dot" ? (
            <a key="dot" className="lp-mark-dot" href={DOCS} style={{ "--i": i } as CSSProperties}>
              <span>Inizia</span>
              <ArrowUpRight size={18} aria-hidden="true" />
            </a>
          ) : (
            <a key={p.title} className={p.shape ? `lp-mark-piece is-${p.shape}` : "lp-mark-piece"} href={p.href} style={{ "--i": i } as CSSProperties}>
              <p.icon size={20} aria-hidden="true" />
              <span className="lp-mark-text">
                <strong>{p.title}</strong>
                <small>{p.note}</small>
              </span>
            </a>
          ),
        )}
      </nav>
      <figcaption>Ogni pezzo del marchio è una parte di just UI</figcaption>
    </figure>
  );
}

function Hero() {
  return (
    <div className="lp-hero">
      <div className="lp-hero-copy">
        <a className="lp-hero-badge" href="#open-source">
          <Tag tone="gold">Novità</Tag>
          <span>Versione 0.1 · Ora si chiama just UI</span>
          <ChevronRight size={14} aria-hidden="true" />
        </a>
        <h1 className="lp-hero-title">
          Il design system
          <br />
          in vetro.
        </h1>
        <p className="lp-hero-text">
          just UI raccoglie i componenti React di login.ticly.it: finestre che sfocano lo sfondo, bottoni connessi, liste e widget. Si installa con npm e funziona senza Tailwind.
        </p>
        <div className="lp-hero-actions">
          <ButtonLink href={DOCS} variant="primary" size="lg">
            <span>Inizia</span>
            <ArrowRight size={16} />
          </ButtonLink>
          <ButtonLink href="#componenti" size="lg">
            <LayoutGrid size={16} />
            <span>Sfoglia i componenti</span>
          </ButtonLink>
        </div>
        <InstallPill />
        <ul className="lp-hero-facts" aria-label="In breve">
          <li>
            <Blocks size={15} aria-hidden="true" />
            {`${COMPONENT_COUNT} componenti`}
          </li>
          <li>
            <Atom size={15} aria-hidden="true" />
            React 19
          </li>
          <li>
            <FileCode size={15} aria-hidden="true" />
            TypeScript
          </li>
          <li>
            <Scale size={15} aria-hidden="true" />
            AGPL-3.0
          </li>
        </ul>
      </div>
      <HeroMark />
    </div>
  );
}

/* ───────────── Fondamenta: materiali, colori, tipografia e forme ───────────── */

function TileHead({ icon: Icon, title, text }: { icon: LucideIcon; title: string; text: string }) {
  return (
    <div className="lp-tile-head">
      <span className="lp-tile-icon">
        <Icon size={18} aria-hidden="true" />
      </span>
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );
}

const MATERIALS = [
  { name: "Finestra", use: "SplitWindow, AppWindow, Sidebar", value: "rgba(16, 18, 26, .68) · blur 32px", className: "lp-glass--window" },
  { name: "Barra", use: "MobileHeaderBar, barre fisse", value: "rgba(22, 22, 26, .72) · blur 24px", className: "lp-glass--bar" },
  { name: "Pannello", use: "GlassPanel, piani e checkout", value: "rgba(16, 18, 26, .85) · blur 14px", className: "lp-glass--panel" },
];

const COLORS = [
  { name: "Testo", token: "--text-primary", value: "#ffffff", swatch: "#ffffff" },
  { name: "Secondario", token: "--text-secondary", value: "65%", swatch: "rgba(255,255,255,.65)" },
  { name: "Tenue", token: "--text-muted", value: "45%", swatch: "rgba(255,255,255,.45)" },
  { name: "Viola", token: "--brand-purple", value: "#8652ff", swatch: "#8652ff" },
  { name: "Successo", token: "Tag success", value: "#4ade80", swatch: "#4ade80" },
  { name: "Oro", token: "Tag gold", value: "#fcd34d", swatch: "#fcd34d" },
  { name: "Pericolo", token: "Button danger", value: "#fca5a5", swatch: "#fca5a5" },
  { name: "Vetro", token: "--glass-bg", value: "#10121a · 85%", swatch: "rgba(16,18,26,.85)" },
];

const TYPE_SCALE = [
  { sample: "Panoramica", spec: "Titolo vista · 2.2rem · 600", className: "lp-type--view" },
  { sample: "Inizia in un minuto", spec: "Titolo modulo · 1.5rem · 600", className: "lp-type--form" },
  { sample: "Le modifiche restano aperte a tutti.", spec: "Testo · 0.95rem · 400", className: "lp-type--body" },
  { sample: "REGISTRATA IL 10 GENNAIO 2026", spec: "Etichetta · 0.7rem · 600", className: "lp-type--label" },
];

const RADII = [
  { name: "sm", value: "12px" },
  { name: "md", value: "16px" },
  { name: "lg", value: "24px" },
  { name: "pill", value: "9999px" },
];

function Foundations() {
  const [corner, setCorner] = useState("sicurezza");
  return (
    <div className="lp-bento">
      <GlassPanel className="lp-tile lp-tile--wide">
        <TileHead icon={Layers} title="Materiali" text="Tre vetri scuri che sfocano quello che c'è sotto e ne prendono i colori." />
        <div className="lp-glass-row">
          {MATERIALS.map((m) => (
            <div key={m.name} className={`lp-glass ${m.className}`}>
              <strong>{m.name}</strong>
              <span>{m.use}</span>
              <code>{m.value}</code>
            </div>
          ))}
        </div>
      </GlassPanel>

      <GlassPanel className="lp-tile">
        <TileHead icon={Atom} title="Colori" text="Testo bianco su vetro scuro. Il colore serve solo agli stati." />
        <ul className="lp-swatches">
          {COLORS.map((c) => (
            <li key={c.name}>
              <span className="lp-swatch" style={{ background: c.swatch }} aria-hidden="true" />
              <span className="lp-swatch-name">{c.name}</span>
              <code>{c.token}</code>
            </li>
          ))}
        </ul>
      </GlassPanel>

      <GlassPanel className="lp-tile">
        <TileHead icon={TextCursorInput} title="Tipografia" text="Allo per tutti i testi, dai titoli alle etichette. Il marchio è un disegno a parte." />
        <div className="lp-type">
          <div className="lp-type-hero">
            <span className="lp-type-aa">Aa</span>
            <img className="lp-type-logo" src={`${ASSETS}just-ui-marchio-negativo.svg`} alt="" width={56} height={56} />
          </div>
          {TYPE_SCALE.map((t) => (
            <div key={t.spec} className="lp-type-row">
              <span className={t.className}>{t.sample}</span>
              <code>{t.spec}</code>
            </div>
          ))}
        </div>
      </GlassPanel>

      <GlassPanel className="lp-tile lp-tile--wide">
        <TileHead
          icon={PanelsTopLeft}
          title="Forme"
          text="Il corner game: dove due pezzi si toccano gli angoli diventano piccoli, all'esterno restano grandi. Così bottoni, pannelli e liste sembrano un unico oggetto."
        />
        <div className="lp-shapes">
          <CornerGroup className="lp-shape-stack">
            <ModularPanel>Account</ModularPanel>
            <ModularPanel>Sicurezza</ModularPanel>
            <ModularPanel>Notifiche</ModularPanel>
          </CornerGroup>
          <div className="lp-shape-side">
            <ButtonGroup orientation="horizontal" value={corner} onValueChange={setCorner} aria-label="Esempio di corner game">
              <ButtonGroupItem value="account">Account</ButtonGroupItem>
              <ButtonGroupItem value="sicurezza">Sicurezza</ButtonGroupItem>
              <ButtonGroupItem value="piani">Piani</ButtonGroupItem>
            </ButtonGroup>
            <ul className="lp-radii">
              {RADII.map((r) => (
                <li key={r.name}>
                  <span className="lp-radius" style={{ borderTopLeftRadius: r.value === "9999px" ? 999 : r.value }} aria-hidden="true" />
                  <code>--radius-{r.name}</code>
                  <span>{r.value}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </GlassPanel>
    </div>
  );
}

/* ───────────── Dal vivo: la finestra app della dashboard ───────────── */

type DemoTab = "panoramica" | "piani" | "sicurezza" | "profilo";

const DEMO_NAV: { id: DemoTab; label: string; icon: LucideIcon; iconName: string }[] = [
  { id: "panoramica", label: "Panoramica", icon: LayoutDashboard, iconName: "LayoutDashboard" },
  { id: "piani", label: "Piani", icon: CreditCard, iconName: "CreditCard" },
  { id: "sicurezza", label: "Sicurezza", icon: ShieldCheck, iconName: "ShieldCheck" },
  { id: "profilo", label: "Profilo", icon: User, iconName: "User" },
];
const isDemoTab = (tab: string): tab is DemoTab => DEMO_NAV.some((n) => n.id === tab);

// Dati fissi: l'HTML della build e il primo render nel browser devono coincidere
const DEMO_NOW = new Date(2026, 9, 30, 10, 0);
const DEMO_USER = {
  id: "usr_8f2a",
  name: "Mario Rossi",
  email: "mario.rossi@ticly.it",
  role: "USER",
  subscription: "PRO",
  twoFactorEnabled: true,
  passkeys: [{}],
  createdAt: "2026-01-10",
};

const pickWidgets = (ids: string[]): DashboardWidgetConfig[] => ids.map((id, i) => ({ ...DEFAULT_DASHBOARD_WIDGETS.find((w) => w.id === id)!, enabled: true, order: i + 1 }));

const DEMO_WIDGETS = pickWidgets(["identity", "security", "tokens", "actions"]);

const demoContext = (onNavigate: (tab: DashboardTab) => void = noop): WidgetContext => ({
  user: DEMO_USER,
  now: DEMO_NOW,
  securityScore: 80,
  tokens: { balance: 1500, monthly: 5000 },
  apps: [],
  searchQuery: "",
  onSearchQueryChange: noop,
  searchResults: [],
  searchSuggestions: [],
  notes: "",
  onNotesChange: noop,
  onNavigate,
  onManageBilling: () => onNavigate("piani" as DashboardTab),
  onExportData: noop,
});

function WidgetGrid({ widgets, ctx }: { widgets: DashboardWidgetConfig[]; ctx: WidgetContext }) {
  return (
    <div className="dw-grid-container">
      <div className="dw-grid">
        {widgets.map((w) => (
          <WidgetTile
            key={w.id}
            widget={w}
            isEditMode={false}
            isPressable={PRESSABLE_WIDGETS.has(w.id)}
            onDragStart={noop}
            onDrag={noop}
            onDragEnd={noop}
            onRemove={noop}
            onMove={noop}
            onSizeChange={noop}
            onResizeStart={noop}
            onResizePreview={noop}
            onResizeEnd={noop}
          >
            <WidgetContent widget={w} ctx={ctx} />
          </WidgetTile>
        ))}
      </div>
    </div>
  );
}

function DemoOverview({ onNavigate }: { onNavigate: (tab: DemoTab) => void }) {
  const narrow = useNarrow();
  const widgets = narrow ? DEMO_WIDGETS.map((w) => ({ ...w, size: "1x" as const })) : DEMO_WIDGETS;
  const ctx = demoContext((tab) => {
    if (isDemoTab(tab)) onNavigate(tab);
  });

  return (
    <>
      <ViewHeader title="Bentornato, Mario" subtitle="Il tuo workspace a colpo d'occhio" />
      <WidgetGrid widgets={widgets} ctx={ctx} />
    </>
  );
}

const DEMO_PLANS: { id: string; name: string; monthly: number; description: string; tone?: ListItemTone; badge?: ReactNode; features: string[] }[] = [
  { id: "free", name: "Free", monthly: 0, description: "Modelli gratuiti · 1 Space", features: ["1 Space", "Modelli gratuiti", "Sincronizzazione su tutti i dispositivi"] },
  {
    id: "pro",
    name: "Pro",
    monthly: 9,
    tone: "pro",
    badge: <Tag>Consigliato</Tag>,
    description: "2.000.000 token al mese",
    features: ["5 Spaces", "Modelli avanzati", "Supporto via email"],
  },
  {
    id: "mega",
    name: "Mega",
    monthly: 29,
    tone: "mega",
    badge: <Tag tone="gold">Potenza 5x</Tag>,
    description: "10.000.000 token al mese",
    features: ["20 Spaces", "Tutti i modelli", "Supporto prioritario"],
  },
  {
    id: "ultra",
    name: "Ultra",
    monthly: 99,
    tone: "ultra",
    badge: <Tag tone="white">Top di gamma</Tag>,
    description: "Crediti estesi e Spaces illimitati",
    features: ["Spaces illimitati", "Crediti estesi", "Accesso anticipato alle novità"],
  },
];

function DemoPlans() {
  const narrow = useNarrow();
  const [period, setPeriod] = useState("mese");
  const [plan, setPlan] = useState("pro");
  const yearly = period === "anno";

  return (
    <>
      <ViewHeader
        title="Piani"
        subtitle="Scegli il piano adatto al tuo lavoro"
        actions={
          <ButtonGroup orientation="horizontal" value={period} onValueChange={setPeriod} aria-label="Periodo di fatturazione">
            <ButtonGroupItem value="mese">Mensile</ButtonGroupItem>
            <ButtonGroupItem value="anno">Annuale</ButtonGroupItem>
          </ButtonGroup>
        }
      />
      <List>
        {DEMO_PLANS.map((p) => {
          const current = plan === p.id;
          const choose = (
            <Button size="sm" variant={p.monthly > 9 ? "secondary" : "primary"} onClick={() => setPlan(p.id)}>
              Scegli
            </Button>
          );
          return (
            <ListItem
              key={p.id}
              tone={p.tone}
              highlighted={current}
              leading={
                <Part name="Price">
                  <Price value={`€${yearly ? p.monthly * 10 : p.monthly}`} period={yearly ? "/anno" : "/mese"} />
                </Part>
              }
              title={p.name}
              description={p.description}
              badges={current ? <Tag tone="success">Piano attivo</Tag> : p.badge}
              // Sul telefono la riga non ha spazio: il bottone va dentro, sotto le spunte
              trailing={narrow ? undefined : current ? "In uso" : choose}
            >
              <CheckList items={p.features} />
              {narrow && !current && <div className="lp-plan-action">{choose}</div>}
            </ListItem>
          );
        })}
      </List>
    </>
  );
}

function DemoSecurity() {
  const [twoFactor, setTwoFactor] = useState(false);
  const [phoneSession, setPhoneSession] = useState(true);

  return (
    <>
      <ViewHeader title="Sicurezza" subtitle="Passkey, verifica in due passaggi e sessioni">
        <Part name="HealthBar">
          <HealthBar value={twoFactor ? 100 : 80} label="Salute dell'account" />
        </Part>
      </ViewHeader>
      <List>
        <ListItem
          icon={<Key size={20} />}
          title="Passkey"
          category="FIDO2"
          description="1 chiave registrata"
          trailing={
            <Part name="StatusPill">
              <StatusPill active>1 attiva</StatusPill>
            </Part>
          }
          defaultOpen
        >
          <AccordionText>Accedi con impronta, volto o una chiave di sicurezza USB, senza password.</AccordionText>
          <ListRowGroup>
            <ListRow icon={Laptop} title="MacBook Pro" meta="#a1b2c3d4" subtitle="Registrata il 10 gennaio 2026" />
          </ListRowGroup>
        </ListItem>
        <ListItem
          icon={<ShieldCheck size={20} />}
          title="Verifica in due passaggi"
          category="TOTP"
          description={twoFactor ? "Attiva con un'app Authenticator" : "Non configurata"}
          trailing={
            <Part name="StatusPill">
              <StatusPill active={twoFactor}>{twoFactor ? "Attiva" : "Inattiva"}</StatusPill>
            </Part>
          }
        >
          <AccordionText>A ogni accesso serve anche un codice a sei cifre generato dal telefono.</AccordionText>
          <Button size="sm" variant={twoFactor ? "secondary" : "primary"} onClick={() => setTwoFactor(!twoFactor)} style={{ marginBottom: "1.25rem" }}>
            {twoFactor ? "Disattiva" : "Attiva la verifica"}
          </Button>
        </ListItem>
        <ListItem
          icon={<Smartphone size={20} />}
          title="Sessioni attive"
          category={phoneSession ? "2 dispositivi" : "1 dispositivo"}
          description={phoneSession ? "Questo Mac e un iPhone" : "Solo questo Mac"}
        >
          <ListRowGroup>
            <ListRow icon={Laptop} title="Safari su macOS" subtitle="Questo dispositivo" />
            {phoneSession && (
              <ListRow
                icon={Smartphone}
                title="Safari su iOS"
                subtitle="Ultimo accesso 2 ore fa"
                action={
                  <Button variant="secondary" size="sm" onClick={() => setPhoneSession(false)}>
                    Disconnetti
                  </Button>
                }
              />
            )}
          </ListRowGroup>
        </ListItem>
      </List>
    </>
  );
}

type DemoUser = { name: string; email: string; role: string };

function DemoProfile({ onNavigate, user, onEdit }: { onNavigate: (tab: DemoTab) => void; user: DemoUser; onEdit: () => void }) {
  const [query, setQuery] = useState("");
  const items = [
    { id: "sicurezza", icon: "🔐", title: "Sicurezza", description: "Passkey, 2FA e sessioni", action: () => onNavigate("sicurezza") },
    { id: "piani", icon: "💳", title: "Piani", description: "Abbonamento e fatture", action: () => onNavigate("piani") },
    { id: "panoramica", icon: "🏔️", title: "Panoramica", description: "I widget del workspace", action: () => onNavigate("panoramica") },
  ];
  const q = query.trim().toLowerCase();
  const results = items.filter((r) => `${r.title} ${r.description}`.toLowerCase().includes(q));

  return (
    <OverviewEmptyState style={{ minHeight: 0 }}>
      <Part name="ProfileHero">
        <ProfileHero name={user.name} email={user.email} />
      </Part>
      <Button size="sm" className="lp-edit-profile" onClick={onEdit}>
        <Pencil size={14} />
        <span>Modifica profilo</span>
      </Button>
      <SearchBar value={query} onValueChange={setQuery} placeholder="Cerca nelle impostazioni, per esempio «piani»" results={results} />
    </OverviewEmptyState>
  );
}

// Cosa c'è in ogni vista della demo, oltre alla finestra
const DEMO_PARTS: Record<DemoTab, string[]> = {
  panoramica: ["TokenBox", "WidgetTile"],
  piani: ["ButtonGroup", "List", "Price"],
  sicurezza: ["HealthBar", "List", "StatusPill"],
  profilo: ["ProfileHero", "Button", "SearchBar", "SidePanel"],
};

function ProfileFields({ draft, onChange }: { draft: DemoUser; onChange: (next: DemoUser) => void }) {
  const id = useId();
  return (
    <>
      <Field className="lp-field" label="Nome" htmlFor={`${id}-n`}>
        <Input id={`${id}-n`} icon={User} value={draft.name} onChange={(e) => onChange({ ...draft, name: e.target.value })} />
      </Field>
      <Field className="lp-field" label="Email" htmlFor={`${id}-e`}>
        <Input id={`${id}-e`} icon={Mail} type="email" value={draft.email} onChange={(e) => onChange({ ...draft, email: e.target.value })} />
      </Field>
      <DrawerSectionTitle title="Ruolo" />
      <ButtonGroup orientation="horizontal" value={draft.role} onValueChange={(role) => onChange({ ...draft, role })} aria-label="Ruolo">
        <ButtonGroupItem value="Sviluppatore">Sviluppatore</ButtonGroupItem>
        <ButtonGroupItem value="Designer">Designer</ButtonGroupItem>
      </ButtonGroup>
    </>
  );
}

function LiveDemo() {
  const [tab, setTab] = useState<DemoTab>("panoramica");
  const [menuOpen, setMenuOpen] = useState(false);
  const go = (next: DemoTab) => {
    setTab(next);
    setMenuOpen(false);
  };
  const current = DEMO_NAV.find((n) => n.id === tab)!;
  // Modifica profilo: il pannello lavora su una copia, che diventa il profilo solo con Salva
  const [user, setUser] = useState<DemoUser>({ name: "Mario Rossi", email: "mario.rossi@ticly.it", role: "Sviluppatore" });
  const panel = useSidePanel<DemoUser>();
  const draft = panel.item;

  return (
    <>
      <AppWindow initial={false} className="lp-app" {...panel.windowProps}>
        <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} aria-label="Menu della demo">
          <Brand className="lp-app-brand" />
          <TokenBox value={1500} max={5000} />
          <SidebarNav>
            {DEMO_NAV.map(({ id, label, icon: Icon }) => (
              <SidebarNavItem key={id} icon={<Icon size={18} />} active={tab === id} onClick={() => go(id)}>
                {label}
              </SidebarNavItem>
            ))}
          </SidebarNav>
          <SidebarFooter>
            <SidebarUser name={user.name} email={user.email} />
            <SidebarLogout onClick={() => go("panoramica")}>Esci</SidebarLogout>
          </SidebarFooter>
        </Sidebar>
        <MainContent {...panel.mainProps}>
          <MobileHeaderBar title={current.label} scrolled onMenuClick={() => setMenuOpen(true)} onAvatarClick={() => go("profilo")} avatarFallback={user.name} />
          <View key={tab}>
            {tab === "panoramica" && <DemoOverview onNavigate={go} />}
            {tab === "piani" && <DemoPlans />}
            {tab === "sicurezza" && <DemoSecurity />}
            {tab === "profilo" && <DemoProfile onNavigate={go} user={user} onEdit={() => panel.show(user)} />}
          </View>
        </MainContent>
        <SidePanel
          open={panel.open}
          onClose={panel.close}
          icon={User}
          title="Modifica profilo"
          subtitle="Le modifiche valgono dopo Salva"
          footer={
            <>
              <Button variant="secondary" onClick={panel.close}>
                Annulla
              </Button>
              <Button
                onClick={() => {
                  if (draft) setUser(draft);
                  panel.close();
                }}
              >
                Salva
              </Button>
            </>
          }
        >
          {draft && <ProfileFields draft={draft} onChange={panel.update} />}
        </SidePanel>
      </AppWindow>
    </>
  );
}

/* ───────────── Componenti: il catalogo da provare ───────────── */

type Values = Record<string, string>;

interface PreviewProps {
  v: Values;
  set: (key: string, value: string) => void;
}

interface Control {
  key: string;
  label: string;
  options: [value: string, label: string][];
}

interface Showcase {
  /** È anche l'ancora della documentazione */
  id: string;
  group: string;
  title: string;
  names: string[];
  icon: LucideIcon;
  description: string;
  controls?: Control[];
  /** Valori iniziali che non hanno un controllo (es. il bottone scelto) */
  defaults?: Values;
  /** Contenuto in alto a sinistra invece che al centro */
  stage?: "start";
  /** Senza il riquadro dell'anteprima */
  bare?: boolean;
  Preview: ComponentType<PreviewProps>;
  code: (v: Values) => string;
}

const GROUPS = [
  { id: "controlli", title: "Controlli" },
  { id: "liste", title: "Liste" },
  { id: "stati", title: "Stati e pannelli" },
  { id: "accesso", title: "Accesso e profilo" },
  { id: "finestre", title: "Finestre e widget" },
];

// Un attributo nel codice, omesso quando ha il valore predefinito
const attr = (name: string, value: string, fallback?: string) => (value === fallback ? "" : ` ${name}="${value}"`);

// Bottoni
const BUTTON_LABELS: Values = { primary: "Salva le modifiche", secondary: "Annulla", danger: "Elimina account" };

function ButtonPreview({ v }: PreviewProps) {
  return (
    <Button variant={v.variant as ButtonVariant} size={v.size as ButtonSize} disabled={v.state === "off"}>
      {BUTTON_LABELS[v.variant]}
    </Button>
  );
}

// Bottoni connessi
const GROUP_ITEMS = [
  { value: "account", label: "Account", icon: User, iconName: "User" },
  { value: "sicurezza", label: "Sicurezza", icon: ShieldCheck, iconName: "ShieldCheck" },
  { value: "notifiche", label: "Notifiche", icon: Bell, iconName: "Bell" },
  { value: "piani", label: "Piani", icon: CreditCard, iconName: "CreditCard" },
];

function GroupPreview({ v, set }: PreviewProps) {
  const vertical = v.orientation === "vertical";
  return (
    <div className={vertical ? "lp-sample-group" : undefined}>
      <ButtonGroup orientation={vertical ? "vertical" : "horizontal"} value={v.value} onValueChange={(value) => set("value", value)} aria-label="Sezioni">
        {GROUP_ITEMS.map(({ value, label, icon: Icon }) => (
          <ButtonGroupItem key={value} value={value} icon={v.icons === "yes" ? <Icon size={18} /> : undefined}>
            {label}
          </ButtonGroupItem>
        ))}
      </ButtonGroup>
    </div>
  );
}

// Campi
function FieldsPreview({ v }: PreviewProps) {
  const email = useId();
  const password = useId();
  const icons = v.icons === "yes";
  return (
    <div className="lp-sample-form">
      <Field className="lp-field" label="Email o username" htmlFor={email}>
        <Input id={email} icon={icons ? Mail : undefined} placeholder="nome@ticly.it" />
      </Field>
      <Field
        className="lp-field"
        label="Password"
        htmlFor={password}
        trailing={
          v.trailing === "yes" ? (
            <a className="lp-field-link" href="#componenti/campi">
              Dimenticata?
            </a>
          ) : undefined
        }
      >
        <Part name="PasswordInput">
          <PasswordInput id={password} icon={icons ? Lock : null} placeholder="••••••••••••" defaultValue="nove-pezzi-e-un-punto" />
        </Part>
      </Field>
    </div>
  );
}

// Codice 2FA
function CodePreview({ v }: PreviewProps) {
  const id = useId();
  const [code, setCode] = useState("");
  const backup = v.kind === "backup";
  // Cambiando tipo il codice riparte da zero
  const [kind, setKind] = useState(v.kind);
  if (kind !== v.kind) {
    setKind(v.kind);
    setCode("");
  }
  return (
    <div className="lp-sample-form lp-sample-narrow">
      <Field className="lp-field" label={backup ? "Codice di backup" : "Codice dell'app Authenticator"} htmlFor={id}>
        <CodeInput id={id} backup={backup} value={code} onValueChange={setCode} autoComplete="one-time-code" />
      </Field>
      <p className="lp-stage-note">
        onValueChange riceve <code>&quot;{code}&quot;</code>
      </p>
    </div>
  );
}

// Lista
function ListPreview({ v }: PreviewProps) {
  return (
    <div className="lp-sample-list">
      <List variant={v.variant as ListVariant}>
        <ListItem icon={<Globe size={20} />} title="Lingua" description="Lingua dell'interfaccia" trailing="Italiano" />
        <ListItem icon={<Moon size={20} />} title="Componenti" description="Apre la sezione Componenti" href="#componenti" />
        <ListItem icon={<Key size={20} />} title="Passkey" category="FIDO2" description="1 chiave registrata" trailing={<StatusPill active>1 attiva</StatusPill>}>
          <AccordionText>Accedi con impronta, volto o una chiave USB, senza password.</AccordionText>
          <Part name="AccordionFooter">
            <AccordionFooter>
              <Button size="sm">Aggiungi passkey</Button>
            </AccordionFooter>
          </Part>
        </ListItem>
      </List>
    </div>
  );
}

// Varianti per piano
const findPlan = (id: string) => DEMO_PLANS.find((x) => x.id === id) ?? DEMO_PLANS[1];

function PlanPreview({ v }: PreviewProps) {
  const p = findPlan(v.plan);
  const active = v.active === "yes";
  return (
    <div className="lp-sample-list">
      <List>
        <ListItem
          key={`${p.id}-${v.active}`}
          tone={p.tone}
          highlighted={active}
          leading={
            <Part name="Price">
              <Price value={`€${p.monthly}`} />
            </Part>
          }
          title={p.name}
          description={p.description}
          badges={<Part name="Tag">{active ? <Tag tone="success">Piano attivo</Tag> : p.badge}</Part>}
          trailing={
            active ? (
              "In uso"
            ) : (
              <Button size="sm" variant={p.monthly > 9 ? "secondary" : "primary"}>
                Scegli
              </Button>
            )
          }
          defaultOpen
        >
          <Part name="CheckList">
            <CheckList items={p.features} />
          </Part>
        </ListItem>
      </List>
    </div>
  );
}

const PLAN_BADGES: Values = { pro: "<Tag>Consigliato</Tag>", mega: '<Tag tone="gold">Potenza 5x</Tag>', ultra: '<Tag tone="white">Top di gamma</Tag>' };

// Righe di dispositivi
const DEVICES = [
  { meta: "#a1b2c3d4", title: "MacBook Pro", subtitle: "Registrata il 10 gennaio 2026", icon: Laptop },
  { meta: "#e5f6a7b8", title: "iPhone", subtitle: "Registrata il 2 marzo 2026", icon: Smartphone },
];

function RowsPreview() {
  const [rows, setRows] = useState(DEVICES);
  return (
    <div className="lp-sample-list">
      {rows.length ? (
        <Part name="ListRowGroup">
          <ListRowGroup>
            {rows.map((r) => (
              <Part key={r.meta} name="ListRow">
                <ListRow
                  icon={r.icon}
                  title={r.title}
                  meta={r.meta}
                  subtitle={r.subtitle}
                  action={
                    <Button variant="danger" size="sm" onClick={() => setRows(rows.filter((x) => x !== r))}>
                      Rimuovi
                    </Button>
                  }
                />
              </Part>
            ))}
          </ListRowGroup>
        </Part>
      ) : (
        <div className="lp-stage-stack">
          <Part name="ListEmpty">
            <ListEmpty>Nessuna passkey registrata.</ListEmpty>
          </Part>
          <Button variant="secondary" size="sm" onClick={() => setRows(DEVICES)}>
            <RotateCcw size={14} />
            <span>Ripristina</span>
          </Button>
        </div>
      )}
    </div>
  );
}

// Avvisi e indicatori
function StatusPreview({ v }: PreviewProps) {
  const ok = v.notice === "success";
  const on = v.pill === "on";
  return (
    <div className="lp-sample-list">
      <Part name="Notice">
        <Notice variant={ok ? "success" : "error"}>{ok ? "Passkey registrata con successo." : "Impossibile salvare le modifiche."}</Notice>
      </Part>
      <div className="lp-pill-row">
        <span>Verifica in due passaggi</span>
        <Part name="StatusPill">
          <StatusPill active={on}>{on ? "Attiva" : "Inattiva"}</StatusPill>
        </Part>
      </div>
      <Part name="HealthBar">
        <HealthBar value={Number(v.health)} label="Salute dell'account" />
      </Part>
    </div>
  );
}

// Bottom sheet
function SheetPreview() {
  const [open, setOpen] = useState(false);
  const [period, setPeriod] = useState("mese");
  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <PanelBottom size={16} />
        <span>Apri il pannello</span>
      </Button>
      <BottomSheet open={open} onClose={() => setOpen(false)} aria-label="Esempio di bottom sheet">
        <div className="lp-sheet">
          <DrawerHeader title="Personalizza" subtitle="Il pannello che sale dal basso" onClose={() => setOpen(false)} />
          <AccordionText>Tocca fuori dal pannello o la X per chiuderlo.</AccordionText>
          <ButtonGroup orientation="horizontal" value={period} onValueChange={setPeriod} aria-label="Periodo">
            <ButtonGroupItem value="giorno">Giorno</ButtonGroupItem>
            <ButtonGroupItem value="mese">Mese</ButtonGroupItem>
            <ButtonGroupItem value="anno">Anno</ButtonGroupItem>
          </ButtonGroup>
        </div>
      </BottomSheet>
    </>
  );
}

// Pannello laterale: si sceglie un servizio e lo si modifica di lato
type DemoService = { id: string; name: string; url: string; active: string };
const SERVICES: DemoService[] = [
  { id: "drive", name: "ticly Drive", url: "https://drive.ticly.it", active: "si" },
  { id: "mail", name: "ticly Mail", url: "https://mail.ticly.it", active: "si" },
  { id: "calendario", name: "Calendario", url: "https://cal.ticly.it", active: "no" },
];

function SidePanelPreview({ v }: PreviewProps) {
  const card = v.card === "yes";
  const id = useId();
  const [services, setServices] = useState(SERVICES);
  const panel = useSidePanel<DemoService>();
  const draft = panel.item;
  // Nella scheda della galleria il pannello è già aperto sul primo servizio
  const [first, setFirst] = useState(card);
  useEffect(() => {
    if (first) {
      panel.show(SERVICES[0]);
      setFirst(false);
    }
  }, [first, panel]);

  const save = () => {
    if (draft) setServices((all) => all.map((x) => (x.id === draft.id ? draft : x)));
    panel.close();
  };

  return (
    <div className="lp-sample-split">
      <MainContent {...panel.mainProps} className="lp-sample-main">
        <Part name="List">
          <List variant="compact">
            {services.map((x) => (
              <ListItem
                key={x.id}
                icon={<Globe size={18} />}
                title={x.name}
                description={x.url.replace("https://", "")}
                trailing={<StatusPill active={x.active === "si"}>{x.active === "si" ? "Attivo" : "In pausa"}</StatusPill>}
                onClick={() => panel.show(x)}
              />
            ))}
          </List>
        </Part>
        <p className="lp-stage-note">Clicca un servizio per modificarlo.</p>
      </MainContent>
      <SidePanel
        open={panel.open}
        onClose={card ? noop : panel.close}
        // Nella scheda resta un pannello dentro l'anteprima: come bottom sheet coprirebbe tutta la pagina
        compact={card ? false : undefined}
        variant={v.variant as "panel" | "split"}
        icon={Pencil}
        title={draft?.name || "Servizio"}
        subtitle="Modifica il servizio collegato"
        footer={
          <>
            <Button variant="secondary" onClick={panel.close}>
              Annulla
            </Button>
            <Button onClick={save}>Salva</Button>
          </>
        }
      >
        {draft && (
          <>
            <Field className="lp-field" label="Nome" htmlFor={`${id}-n`}>
              <Input id={`${id}-n`} value={draft.name} onChange={(e) => panel.update({ ...draft, name: e.target.value })} />
            </Field>
            <Field className="lp-field" label="Indirizzo" htmlFor={`${id}-u`}>
              <Input id={`${id}-u`} icon={Globe} value={draft.url} onChange={(e) => panel.update({ ...draft, url: e.target.value })} />
            </Field>
            <DrawerSectionTitle title="Stato" />
            <ButtonGroup orientation="horizontal" value={draft.active} onValueChange={(active) => panel.update({ ...draft, active })} aria-label="Stato">
              <ButtonGroupItem value="si">Attivo</ButtonGroupItem>
              <ButtonGroupItem value="no">In pausa</ButtonGroupItem>
            </ButtonGroup>
          </>
        )}
      </SidePanel>
    </div>
  );
}

// Standby: l'orologio copre tutta la pagina, sopra i colori del marchio
function StandbyPreview() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!on) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOn(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [on]);

  return (
    <div className="lp-stage-stack">
      <Button size="lg" onClick={() => setOn(true)}>
        <Clock size={17} />
        <span>Avvia lo standby</span>
      </Button>
      <p className="lp-stage-note">L&apos;orologio copre tutta la pagina. Clicca ovunque, o premi Esc, per tornare qui.</p>
      {on &&
        createPortal(
          <div className="lp-standby">
            <Standby
              label="just UI"
              hint="Clicca ovunque per tornare al sito"
              onExit={() => setOn(false)}
              onSettings={() => {
                setOn(false);
                window.location.hash = "fondamenta";
              }}
              settingsLabel="Le fondamenta"
            />
          </div>,
          document.body,
        )}
    </div>
  );
}

// Account ricordato
function AccountPreview({ v }: PreviewProps) {
  const id = useId();
  return (
    <div className="lp-sample-form">
      <Part name="AccountChip">
        <AccountChip name="Mario" email="mario.rossi@ticly.it" onChange={noop} />
      </Part>
      {v.error === "yes" && (
        <Part name="Alert">
          <Alert>Password non corretta. Riprova.</Alert>
        </Part>
      )}
      <Field className="lp-field" label="Password" htmlFor={id}>
        <PasswordInput id={id} placeholder="••••••••••••" />
      </Field>
      <Button size="lg" block className="lp-sample-submit">
        Accedi
      </Button>
      <Part name="FormFooter">
        <FormFooter text="Non hai ancora un account?" linkLabel="Registrati gratis" href="#componenti/account" />
      </Part>
    </div>
  );
}

// Profilo e ricerca: i risultati aprono le altre finestre
function SearchPreview() {
  const [query, setQuery] = useState("");
  const open = (hash: string) => () => {
    window.location.hash = hash;
  };
  const items = [
    { id: "vivo", icon: "🖥️", title: "Dal vivo", description: "La dashboard da provare", action: open("dal-vivo") },
    { id: "fondamenta", icon: "🎨", title: "Fondamenta", description: "Vetro, colori e tipo", action: open("fondamenta") },
    { id: "bottoni", icon: "🔘", title: "Bottoni connessi", description: "Il corner game", action: open("componenti/bottoni-connessi") },
    { id: "codice", icon: "⭐", title: "Open source", description: "GitHub e licenza", action: open("open-source") },
  ];
  const q = query.trim().toLowerCase();
  const results = items.filter((r) => `${r.title} ${r.description}`.toLowerCase().includes(q));

  return (
    <OverviewEmptyState className="lp-sample-search" style={{ minHeight: 0 }}>
      <Part name="ProfileHero">
        <ProfileHero name="Mario Rossi" email="mario.rossi@ticly.it" />
      </Part>
      <SearchBar value={query} onValueChange={setQuery} placeholder="Cerca, per esempio «fondamenta»" results={results} />
    </OverviewEmptyState>
  );
}

// Sfondi: il selettore con le miniature della serie Dolomiti.
// Lo sfondo scelto compare dietro tutta la pagina solo mentre il selettore è sullo schermo.
function WallpaperPreview() {
  const [choice, setChoice] = useState("tramonto");
  const [inView, setInView] = useState(false);
  const [seen, setSeen] = useState(false);
  const [host, setHost] = useState<HTMLElement | null>(null);
  const narrow = useNarrow();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    setHost(document.body);
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setInView(e.isIntersecting);
        if (e.isIntersecting) setSeen(true);
      },
      { rootMargin: "-20% 0px -20% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  // La foto si scarica solo la prima volta che arrivi qui
  const style = WALLPAPER_PRESETS.find((w) => w.id === choice)?.style ?? "";
  const background = seen ? (narrow ? style.replace(/\.jpg"\)/, '-m.jpg")') : style) : undefined;
  return (
    <div ref={ref} className="lp-sample-list lp-wallpapers">
      <WallpaperPicker presets={WALLPAPER_PRESETS} value={choice} onValueChange={setChoice} />
      <p className="lp-stage-note">La serie Dolomiti: scegli una foto e cambia lo sfondo dietro tutta la pagina.</p>
      {host && createPortal(<div className={inView ? "lp-pagebg is-on" : "lp-pagebg"} style={{ background }} aria-hidden="true" />, host)}
    </div>
  );
}

// Sidebar della finestra app
function SidebarPreview({ v, set }: PreviewProps) {
  return (
    <div className="lp-sample-sidebar">
      <TokenBox value={Number(v.credits)} max={5000} />
      <SidebarNav>
        {DEMO_NAV.map(({ id, label, icon: Icon }) => (
          <SidebarNavItem key={id} icon={<Icon size={18} />} active={v.active === id} onClick={() => set("active", id)}>
            {label}
          </SidebarNavItem>
        ))}
      </SidebarNav>
      <SidebarFooter>
        <SidebarUser name="Mario Rossi" email="mario.rossi@ticly.it" />
        <SidebarLogout onClick={() => set("active", "panoramica")}>Esci</SidebarLogout>
      </SidebarFooter>
    </div>
  );
}

// Griglia di widget
const SAMPLE_WIDGETS = pickWidgets(["identity", "security", "tokens"]);
const SAMPLE_CTX = demoContext();

function WidgetPreview({ v }: PreviewProps) {
  const narrow = useNarrow();
  const widgets = SAMPLE_WIDGETS.map((w) => ({ ...w, size: narrow ? ("1x" as const) : w.id === "identity" ? (v.size as WidgetSize) : w.size }));
  return (
    <div className="lp-sample-widgets">
      <WidgetGrid widgets={widgets} ctx={SAMPLE_CTX} />
    </div>
  );
}

const SHOWCASES: Showcase[] = [
  {
    id: "bottoni",
    group: "controlli",
    title: "Bottoni",
    names: ["Button", "ButtonLink"],
    icon: MousePointerClick,
    description: "I bottoni a pillola della dashboard e dell'accesso: tre varianti e tre misure. ButtonLink è lo stesso bottone come link.",
    controls: [
      {
        key: "variant",
        label: "Variante",
        options: [
          ["primary", "Primario"],
          ["secondary", "Secondario"],
          ["danger", "Elimina"],
        ],
      },
      {
        key: "size",
        label: "Misura",
        options: [
          ["md", "Media"],
          ["sm", "Piccola"],
          ["lg", "Grande"],
        ],
      },
      {
        key: "state",
        label: "Stato",
        options: [
          ["on", "Attivo"],
          ["off", "Disabilitato"],
        ],
      },
    ],
    Preview: ButtonPreview,
    code: (v) => `<Button${attr("variant", v.variant, "primary")}${attr("size", v.size, "md")}${v.state === "off" ? " disabled" : ""}>
  ${BUTTON_LABELS[v.variant]}
</Button>`,
  },
  {
    id: "bottoni-connessi",
    group: "controlli",
    title: "Bottoni connessi",
    names: ["ButtonGroup", "ButtonGroupItem"],
    icon: Rows3,
    description: "Il corner game: il bottone scelto diventa una pillola e i vicini arrotondano gli angoli attorno. Cliccali.",
    controls: [
      {
        key: "orientation",
        label: "Direzione",
        options: [
          ["vertical", "Verticale"],
          ["horizontal", "Orizzontale"],
        ],
      },
      {
        key: "icons",
        label: "Icone",
        options: [
          ["yes", "Con icone"],
          ["no", "Senza"],
        ],
      },
    ],
    defaults: { value: "sicurezza" },
    Preview: GroupPreview,
    code: (v) => `const [sezione, setSezione] = useState("${v.value}")

<ButtonGroup${attr("orientation", v.orientation, "vertical")} value={sezione} onValueChange={setSezione}>
${GROUP_ITEMS.map((i) => `  <ButtonGroupItem value="${i.value}"${v.icons === "yes" ? ` icon={<${i.iconName} size={18} />}` : ""}>${i.label}</ButtonGroupItem>`).join("\n")}
</ButtonGroup>`,
  },
  {
    id: "campi",
    group: "controlli",
    title: "Campi",
    names: ["Field", "Input", "PasswordInput"],
    icon: TextCursorInput,
    description: "L'etichetta maiuscola con un link a destra, il campo con icona e la password da mostrare con l'occhio.",
    controls: [
      {
        key: "icons",
        label: "Icone",
        options: [
          ["yes", "Con icona"],
          ["no", "Senza"],
        ],
      },
      {
        key: "trailing",
        label: "Link a destra",
        options: [
          ["yes", "Sì"],
          ["no", "No"],
        ],
      },
    ],
    Preview: FieldsPreview,
    code: (v) => `<Field label="Email o username">
  <Input${v.icons === "yes" ? " icon={Mail}" : ""} placeholder="nome@ticly.it" />
</Field>

<Field label="Password"${v.trailing === "yes" ? ' trailing={<Link href="/recupera">Dimenticata?</Link>}' : ""}>
  <PasswordInput${v.icons === "yes" ? "" : " icon={null}"} placeholder="••••••••••••" />
</Field>`,
  },
  {
    id: "codice-2fa",
    group: "controlli",
    title: "Codice 2FA",
    names: ["CodeInput"],
    icon: KeyRound,
    description: "Il codice grande e centrato della verifica in due passaggi. onValueChange riceve solo le cifre, o il codice di backup in maiuscolo.",
    controls: [
      {
        key: "kind",
        label: "Tipo",
        options: [
          ["digits", "6 cifre"],
          ["backup", "Codice di backup"],
        ],
      },
    ],
    Preview: CodePreview,
    code: (v) => `const [codice, setCodice] = useState("")

<CodeInput${v.kind === "backup" ? " backup" : ""} value={codice} onValueChange={setCodice} />`,
  },
  {
    id: "lista",
    group: "liste",
    title: "Lista",
    names: ["List", "ListItem", "AccordionText", "AccordionFooter"],
    icon: ListIcon,
    description: "Righe connesse dal corner game: una statica, un link e una a fisarmonica. Apri la passkey, o clicca Aspetto.",
    controls: [
      {
        key: "variant",
        label: "Variante",
        options: [
          ["stack", "Stack"],
          ["compact", "Compatta"],
        ],
      },
    ],
    stage: "start",
    Preview: ListPreview,
    code: (v) => `<List${attr("variant", v.variant, "stack")}>
  <ListItem icon={<Globe size={20} />} title="Lingua" trailing="Italiano" />
  <ListItem icon={<Moon size={20} />} title="Componenti" href="#componenti" />
  <ListItem icon={<Key size={20} />} title="Passkey" category="FIDO2"
    trailing={<StatusPill active>1 attiva</StatusPill>}>
    <AccordionText>Accedi con impronta, volto o una chiave USB.</AccordionText>
    <AccordionFooter><Button size="sm">Aggiungi passkey</Button></AccordionFooter>
  </ListItem>
</List>`,
  },
  {
    id: "lista-piani",
    group: "liste",
    title: "Varianti per piano",
    names: ["ListItem tone", "Price", "Tag", "CheckList"],
    icon: CreditCard,
    description: "Il bordo viola, oro o bianco di ogni piano, il prezzo in evidenza e il piano attivo evidenziato.",
    controls: [
      {
        key: "plan",
        label: "Piano",
        options: [
          ["pro", "Pro"],
          ["mega", "Mega"],
          ["ultra", "Ultra"],
          ["free", "Free"],
        ],
      },
      {
        key: "active",
        label: "Riga",
        options: [
          ["no", "Normale"],
          ["yes", "Piano attivo"],
        ],
      },
    ],
    stage: "start",
    Preview: PlanPreview,
    code: (v) => {
      const p = findPlan(v.plan);
      const active = v.active === "yes";
      const badge = active ? '<Tag tone="success">Piano attivo</Tag>' : PLAN_BADGES[p.id];
      const features = p.features
        .slice(0, 2)
        .map((f) => `"${f}"`)
        .join(", ");
      return `<ListItem${p.tone ? ` tone="${p.tone}"` : ""}${active ? " highlighted" : ""}
  leading={<Price value="€${p.monthly}" />}
  title="${p.name}"${badge ? `\n  badges={${badge}}` : ""}
  trailing=${active ? '"In uso"' : '{<Button size="sm">Scegli</Button>}'}>
  <CheckList items={[${features}]} />
</ListItem>`;
    },
  },
  {
    id: "righe",
    group: "liste",
    title: "Righe di dispositivi",
    names: ["ListRowGroup", "ListRow", "ListEmpty"],
    icon: Laptop,
    description: "Le righe separate dentro una sezione aperta, come l'elenco delle passkey. Rimuovile tutte per vedere l'elenco vuoto.",
    Preview: RowsPreview,
    code: () => `<ListRowGroup>
  <ListRow
    icon={Laptop}
    title="MacBook Pro"
    meta="#a1b2c3d4"
    subtitle="Registrata il 10 gennaio 2026"
    action={<Button variant="danger" size="sm">Rimuovi</Button>}
  />
</ListRowGroup>

<ListEmpty>Nessuna passkey registrata.</ListEmpty>`,
  },
  {
    id: "avvisi",
    group: "stati",
    title: "Avvisi e indicatori",
    names: ["Notice", "StatusPill", "HealthBar"],
    icon: Bell,
    description: "Gli esiti dentro le sezioni, le pillole di stato e la barra della salute dell'account, verde da 80 e gialla da 50.",
    controls: [
      {
        key: "notice",
        label: "Esito",
        options: [
          ["success", "Successo"],
          ["error", "Errore"],
        ],
      },
      {
        key: "health",
        label: "Salute",
        options: [
          ["80", "80"],
          ["55", "55"],
          ["30", "30"],
          ["100", "100"],
        ],
      },
      {
        key: "pill",
        label: "Pillola",
        options: [
          ["on", "Attiva"],
          ["off", "Inattiva"],
        ],
      },
    ],
    Preview: StatusPreview,
    code: (v) => `<Notice${attr("variant", v.notice, "success")}>${v.notice === "success" ? "Passkey registrata con successo." : "Impossibile salvare le modifiche."}</Notice>
<StatusPill${v.pill === "on" ? " active" : ""}>${v.pill === "on" ? "Attiva" : "Inattiva"}</StatusPill>
<HealthBar value={${v.health}} label="Salute dell'account" />`,
  },
  {
    id: "bottom-sheet",
    group: "stati",
    title: "Bottom sheet",
    names: ["BottomSheet", "DrawerHeader"],
    icon: PanelBottom,
    description: "Il pannello che sale dal basso, con lo sfondo scuro. Si monta su <body>, quindi copre tutta la pagina.",
    Preview: SheetPreview,
    code: () => `const [open, setOpen] = useState(false)

<Button onClick={() => setOpen(true)}>Apri il pannello</Button>
<BottomSheet open={open} onClose={() => setOpen(false)} aria-label="Personalizza">
  <DrawerHeader title="Personalizza" onClose={() => setOpen(false)} />
</BottomSheet>`,
  },
  {
    id: "pannello-laterale",
    group: "stati",
    title: "Pannello laterale",
    names: ["SidePanel", "useSidePanel", "DrawerHeader"],
    icon: PanelsTopLeft,
    description:
      "Per vedere e modificare un contenuto senza cambiare pagina. Su desktop entra da destra dentro la finestra app, sul telefono diventa un bottom sheet. Esc lo chiude.",
    stage: "start",
    controls: [
      {
        key: "variant",
        label: "Larghezza",
        options: [
          ["panel", "Pannello · 384px"],
          ["split", "Split · 420px"],
        ],
      },
    ],
    Preview: SidePanelPreview,
    code: (v) => `const panel = useSidePanel<Servizio>()

<AppWindow {...panel.windowProps}>
  <Sidebar>…</Sidebar>
  <MainContent {...panel.mainProps}>
    {servizi.map((s) => (
      <ListItem key={s.id} title={s.nome} onClick={() => panel.show(s)} />
    ))}
  </MainContent>
  <SidePanel
    open={panel.open}
    onClose={panel.close}${attr("variant", v.variant, "panel")}
    title={panel.item?.nome}
    footer={<Button onClick={salva}>Salva</Button>}
  >
    <Field label="Nome">
      <Input value={panel.item?.nome} onChange={…} />
    </Field>
  </SidePanel>
</AppWindow>`,
  },
  {
    id: "standby",
    group: "stati",
    title: "Standby",
    names: ["Standby"],
    icon: Clock,
    description: "L'orologio a tutto schermo sopra lo sfondo, come quando la dashboard di login resta ferma.",
    Preview: StandbyPreview,
    code: () => `<DesktopViewport>
  {standby ? (
    <Standby label="just UI" onExit={esci} onSettings={apriImpostazioni} />
  ) : (
    <AppWindow>…</AppWindow>
  )}
</DesktopViewport>`,
  },
  {
    id: "account",
    group: "accesso",
    title: "Account ricordato",
    names: ["AccountChip", "Alert", "FormFooter"],
    icon: UserRound,
    description: "Il saluto sopra il modulo quando l'account è già noto, l'errore animato e la riga per registrarsi.",
    controls: [
      {
        key: "error",
        label: "Errore",
        options: [
          ["no", "Nessuno"],
          ["yes", "Password errata"],
        ],
      },
    ],
    Preview: AccountPreview,
    code: (v) => `<AccountChip name="Mario" email="mario.rossi@ticly.it" onChange={usaAltroAccount} />
${v.error === "yes" ? "<Alert>Password non corretta. Riprova.</Alert>\n" : ""}<Field label="Password">
  <PasswordInput placeholder="••••••••••••" />
</Field>
<Button size="lg" block>Accedi</Button>
<FormFooter text="Non hai ancora un account?" linkLabel="Registrati gratis" href="/register" />`,
  },
  {
    id: "profilo",
    group: "accesso",
    title: "Profilo e ricerca",
    names: ["ProfileHero", "SearchBar", "OverviewEmptyState"],
    icon: Search,
    description: "L'avatar grande e la ricerca a pillola con i risultati a tendina. Scrivi «fondamenta» e apri un risultato.",
    stage: "start",
    Preview: SearchPreview,
    code: () => `const [query, setQuery] = useState("")

<OverviewEmptyState>
  <ProfileHero name="Mario Rossi" email="mario.rossi@ticly.it" />
  <SearchBar value={query} onValueChange={setQuery} results={risultati} />
</OverviewEmptyState>`,
  },
  {
    id: "sfondi",
    group: "accesso",
    title: "Sfondi",
    names: ["WallpaperPicker", "WallpaperSwatch"],
    icon: ImageIcon,
    description: "La scelta dello sfondo del profilo, con le miniature da cliccare.",
    Preview: WallpaperPreview,
    code: () => `const [sfondo, setSfondo] = useState("notte")

<WallpaperPicker value={sfondo} onValueChange={setSfondo} />
<DesktopViewport wallpaper={getWallpaperStyle(sfondo)}>…</DesktopViewport>`,
  },
  {
    id: "finestra-app",
    group: "finestre",
    title: "Sidebar",
    names: ["SidebarNav", "SidebarNavItem", "TokenBox", "SidebarFooter"],
    icon: PanelsTopLeft,
    description: "La sidebar della finestra app: il saldo dei crediti, le voci con il corner game e l'utente in fondo. Clicca le voci.",
    controls: [
      {
        key: "credits",
        label: "Crediti",
        options: [
          ["1500", "1.500"],
          ["3800", "3.800"],
          ["5000", "5.000"],
        ],
      },
    ],
    defaults: { active: "panoramica" },
    Preview: SidebarPreview,
    code: (v) => `<Sidebar>
  <TokenBox value={${v.credits}} max={5000} />
  <SidebarNav>
${DEMO_NAV.map((n) => `    <SidebarNavItem icon={<${n.iconName} size={18} />}${v.active === n.id ? " active" : ""}>${n.label}</SidebarNavItem>`).join("\n")}
  </SidebarNav>
  <SidebarFooter>
    <SidebarUser name="Mario Rossi" email="mario.rossi@ticly.it" />
    <SidebarLogout onClick={esci}>Esci</SidebarLogout>
  </SidebarFooter>
</Sidebar>`,
  },
  {
    id: "widget-tile",
    group: "finestre",
    title: "Widget",
    names: ["WidgetTile", "WidgetContent"],
    icon: LayoutGrid,
    description: "La griglia in stile iOS della dashboard. Ogni widget è un WidgetTile con dentro un WidgetContent.",
    controls: [
      {
        key: "size",
        label: "Misura di Account",
        options: [
          ["2x", "Media"],
          ["1x", "Piccola"],
          ["full", "Grande"],
        ],
      },
    ],
    stage: "start",
    Preview: WidgetPreview,
    code: (v) => `const widgets = [
  { id: "identity", size: "${v.size}", enabled: true, order: 1 },
  { id: "security", size: "1x", enabled: true, order: 2 },
  { id: "tokens", size: "1x", enabled: true, order: 3 },
]

<div className="dw-grid-container">
  <div className="dw-grid">
    {widgets.map((w) => (
      <WidgetTile key={w.id} widget={w} isEditMode={false} …>
        <WidgetContent widget={w} ctx={ctx} />
      </WidgetTile>
    ))}
  </div>
</div>`,
  },
];

// Tutte le famiglie della libreria, con i nomi dei componenti
const CATALOG: { id: string; icon: LucideIcon; title: string; description: string; text: string; items: string[] }[] = [
  {
    id: "finestre",
    icon: PanelsTopLeft,
    title: "Finestre e layout",
    description: "Split window, finestra app, sidebar e viste",
    text: "Lo sfondo a tutto schermo, la finestra divisa del login e quella della dashboard, con sidebar, viste e pannelli.",
    items: [
      "DesktopViewport",
      "SplitWindow",
      "AppWindow",
      "MainContent",
      "Sidebar",
      "SidebarNav",
      "SidebarNavItem",
      "SidebarFooter",
      "SidebarUser",
      "SidebarLogout",
      "TokenBox",
      "MobileHeaderBar",
      "View",
      "ViewHeader",
      "GlassPanel",
      "ModularPanel",
      "CornerGroup",
    ],
  },
  {
    id: "controlli",
    icon: MousePointerClick,
    title: "Controlli",
    description: "Bottoni, bottoni connessi e campi",
    text: "I bottoni a pillola, i gruppi con il corner game, i campi dei moduli e il codice 2FA.",
    items: [
      "Button",
      "ButtonLink",
      "ButtonGroup",
      "ButtonGroupItem",
      "CtaButton",
      "CtaLink",
      "CirButton",
      "IconButton",
      "Field",
      "Input",
      "PasswordInput",
      "CodeInput",
      "CirTabs (deprecato)",
    ],
  },
  {
    id: "liste",
    icon: Rows3,
    title: "Liste",
    description: "Righe statiche, cliccabili o a fisarmonica",
    text: "Elenchi connessi in due varianti, con prezzi, etichette, spunte e righe di dettaglio.",
    items: ["List", "ListItem", "Price", "Tag", "AccordionText", "CheckList", "AccordionFooter", "ListRowGroup", "ListRow", "ListEmpty", "DetailRow", "Metric"],
  },
  {
    id: "accesso",
    icon: KeyRound,
    title: "Accesso e profilo",
    description: "Intestazioni, account e sfondi",
    text: "Tutto quello che serve alle pagine di accesso e al profilo, compresa la scelta dello sfondo.",
    items: ["Logo", "PanelHero", "FormHeader", "FeatureList", "FeatureRow", "AccountChip", "AppRedirectChip", "FormFooter", "ProfileHero", "WallpaperPicker", "WallpaperSwatch"],
  },
  {
    id: "stati",
    icon: Bell,
    title: "Stati e pannelli",
    description: "Avvisi, ricerca, drawer e standby",
    text: "Messaggi, indicatori, la ricerca della panoramica, i pannelli che scorrono e lo standby a tutto schermo.",
    items: [
      "Alert",
      "Notice",
      "StatusPill",
      "HealthBar",
      "Divider",
      "Spinner",
      "SearchBar",
      "OverviewEmptyState",
      "Drawer",
      "DrawerHeader",
      "DrawerSectionTitle",
      "BottomSheet",
      "BackupCodes",
      "Standby",
    ],
  },
  {
    id: "widget",
    icon: LayoutGrid,
    title: "Widget della dashboard",
    description: "La griglia in stile iOS da personalizzare",
    text: "Riquadri da trascinare e ridimensionare, il pannello per sceglierli e le parti per costruirne di nuovi.",
    items: ["WidgetTile", "WidgetContent", "WidgetCustomizer", "WidgetSquircle", "InvertedCornerFillet", "MaintenanceGuard"],
  },
];
const COMPONENT_COUNT = CATALOG.reduce((n, c) => n + c.items.length, 0);

const findShowcase = (id: string | undefined) => SHOWCASES.find((s) => s.id === id);

// Le schede della galleria aprono il componente nel banco di prova
const OPEN_EVENT = "lp-open-showcase";

function openShowcase(id: string) {
  window.history.replaceState(null, "", `#componenti/${id}`);
  window.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: id }));
}

const defaultsOf = (s: Showcase): Values => ({
  ...Object.fromEntries((s.controls ?? []).map((c) => [c.key, c.options[0][0]])),
  ...s.defaults,
});

function Explorer() {
  const [selected, setSelected] = useState("bottoni");
  const [values, setValues] = useState<Record<string, Values>>({});
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const mainRef = useRef<HTMLDivElement>(null);

  // Un componente si apre dalla galleria o dall'indirizzo (#componenti/bottoni); il banco di prova viene sullo schermo
  useEffect(() => {
    const show = (id: string | undefined, scroll: boolean) => {
      if (!findShowcase(id)) return;
      setSelected(id!);
      mainRef.current?.scrollTo({ top: 0 });
      if (scroll) document.getElementById("banco")?.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    const fromHash = () => {
      const [section, id] = hashParts();
      if (section === "componenti") show(id, true);
    };
    const fromCard = (e: Event) => show((e as CustomEvent<string>).detail, true);
    fromHash();
    window.addEventListener("hashchange", fromHash);
    window.addEventListener(OPEN_EVENT, fromCard);
    return () => {
      window.removeEventListener("hashchange", fromHash);
      window.removeEventListener(OPEN_EVENT, fromCard);
    };
  }, []);

  const current = findShowcase(selected) ?? SHOWCASES[0];
  const v: Values = { ...defaultsOf(current), ...values[current.id] };
  const set = (key: string, value: string) => setValues((all) => ({ ...all, [current.id]: { ...all[current.id], [key]: value } }));

  const pick = (id: string) => {
    spotlight();
    setSelected(id);
    setMenuOpen(false);
    window.history.replaceState(null, "", `#componenti/${id}`);
    mainRef.current?.scrollTo({ top: 0 });
  };

  const q = query.trim().toLowerCase();
  const visible = SHOWCASES.filter((s) => !q || `${s.title} ${s.names.join(" ")} ${s.description}`.toLowerCase().includes(q));
  const Preview = current.Preview;

  return (
    <>
      <AppWindow initial={false} className="lp-app lp-explorer">
        <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} aria-label="Elenco dei componenti">
          <div className="lp-explorer-head">
            <span className="lp-explorer-title">Componenti</span>
            <Tag tone="white">{`${COMPONENT_COUNT} in tutto`}</Tag>
          </div>
          <Input icon={Search} type="search" placeholder="Cerca un componente" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Cerca un componente" />
          {GROUPS.map((g) => {
            const items = visible.filter((s) => s.group === g.id);
            if (!items.length) return null;
            return (
              <div key={g.id} className="lp-explorer-group">
                <div className="lp-explorer-label">{g.title}</div>
                <SidebarNav>
                  {items.map((s) => (
                    <SidebarNavItem key={s.id} icon={<s.icon size={18} />} active={s.id === current.id} onClick={() => pick(s.id)}>
                      {s.title}
                    </SidebarNavItem>
                  ))}
                </SidebarNav>
              </div>
            );
          })}
          {q && !visible.length && <p className="lp-explorer-empty">Nessun componente per «{query.trim()}».</p>}
        </Sidebar>
        <MainContent ref={mainRef}>
          <MobileHeaderBar title={current.title} scrolled onMenuClick={() => setMenuOpen(true)} menuLabel="Apri l'elenco dei componenti" />
          <View key={current.id} className="lp-showcase">
            <ViewHeader
              title={current.title}
              subtitle={current.description}
              actions={
                <ButtonLink href={`${DOCS}#${current.id}`} size="sm">
                  <BookOpen size={14} />
                  <span>Documentazione</span>
                </ButtonLink>
              }
              style={{ marginBottom: 0 }}
            />
            {current.names.length > 0 && <PartChips names={current.names} scope="#banco .lp-stage" className="lp-names" />}
            {current.bare ? (
              <Preview v={v} set={set} />
            ) : (
              <div className={current.stage === "start" ? "lp-stage lp-stage--start" : "lp-stage"}>
                <Preview v={v} set={set} />
              </div>
            )}
            {current.controls && (
              <div className="lp-controls">
                {current.controls.map((c) => (
                  <div key={c.key} className="lp-control">
                    <span className="lp-control-label">{c.label}</span>
                    <ButtonGroup orientation="horizontal" value={v[c.key]} onValueChange={(value) => set(c.key, value)} aria-label={c.label}>
                      {c.options.map(([value, label]) => (
                        <ButtonGroupItem key={value} value={value}>
                          {label}
                        </ButtonGroupItem>
                      ))}
                    </ButtonGroup>
                  </div>
                ))}
              </div>
            )}
            <CodeBlock code={current.code(v)} />
          </View>
        </MainContent>
      </AppWindow>
    </>
  );
}

/* ───────────── Componenti: la galleria e le famiglie ───────────── */

// Ogni scheda mostra il componente vero, fermo e rimpicciolito; il link copre tutta la scheda
function Gallery() {
  return (
    <div className="lp-gallery">
      {SHOWCASES.map((s) => {
        const Preview = s.Preview;
        const group = GROUPS.find((g) => g.id === s.group)?.title;
        return (
          <article key={s.id} className="lp-card">
            <div className={s.stage === "start" ? "lp-card-preview lp-card-preview--start" : "lp-card-preview"} inert aria-hidden="true">
              <div className="lp-card-zoom">
                <Preview v={{ ...defaultsOf(s), card: "yes" }} set={noop} />
              </div>
            </div>
            <div className="lp-card-body">
              <span className="lp-card-group">{group}</span>
              <h3>
                <a
                  className="lp-card-link"
                  href={`#componenti/${s.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    openShowcase(s.id);
                  }}
                >
                  {s.title}
                </a>
              </h3>
              <p>{s.names.join(" · ")}</p>
            </div>
            <span className="lp-card-try" aria-hidden="true">
              Prova
              <ArrowRight size={13} />
            </span>
          </article>
        );
      })}
    </div>
  );
}

// Le sei famiglie della libreria, con il link alla loro pagina della documentazione
function Families() {
  return (
    <ul className="lp-families">
      {CATALOG.map((c) => (
        <li key={c.id}>
          <a href={`${DOCS}#sezione-${c.id}`} title={c.items.join(", ")}>
            <c.icon size={17} aria-hidden="true" />
            <span>{c.title}</span>
            <small>{c.items.length}</small>
          </a>
        </li>
      ))}
    </ul>
  );
}

/* ───────────── Open source: come iniziare e dove trovarlo ───────────── */

const USAGE = `import { Button, ButtonGroup, ButtonGroupItem } from "@justapps-it/ui"

export function Impostazioni() {
  return (
    <ButtonGroup defaultValue="account">
      <ButtonGroupItem value="account">Account</ButtonGroupItem>
      <ButtonGroupItem value="sicurezza">Sicurezza</ButtonGroupItem>
    </ButtonGroup>
  )
}`;

function Step({ n, title, text, children }: { n: number; title: string; text: string; children: ReactNode }) {
  return (
    <GlassPanel className="lp-step">
      <span className="lp-step-n">{n}</span>
      <h3>{title}</h3>
      <p>{text}</p>
      {children}
    </GlassPanel>
  );
}

function OpenSource() {
  return (
    <>
      <div className="lp-steps">
        <Step n={1} title="Installa il pacchetto" text="Per React 19 e Next.js 15 o successivo.">
          <CopyField label="Terminale" value="npm install github:justapps-it/justUi" icon={Terminal} />
        </Step>
        <Step n={2} title="Importa gli stili" text="Un solo file CSS, una volta sola. Non serve Tailwind.">
          <CopyField label="Nel layout dell'app" value={'import "@justapps-it/ui/styles.css"'} icon={FileCode} />
        </Step>
        <Step n={3} title="Usa i componenti" text="Ogni componente ha i suoi tipi in TypeScript.">
          <CodeBlock code={USAGE} />
        </Step>
      </div>

      <div className="lp-oss">
        <GlassPanel className="lp-oss-card">
          <Tag tone="white">Licenza AGPL-3.0</Tag>
          <h3>Gratis e open source.</h3>
          <p>Usalo, studialo e modificalo. Con la AGPL-3.0 il codice resta aperto, anche quando lo usi per un servizio online.</p>
          <FeatureList className="lp-features">
            <FeatureRow icon={Scale} title="Le modifiche restano aperte" description="Chi migliora just UI lo condivide con tutti" />
            <FeatureRow icon={Atom} title="React 19 e Next.js 15" description="Niente Tailwind: basta un file CSS" />
          </FeatureList>
          <ButtonLink href={GITHUB} variant="primary" size="lg" {...EXTERNAL}>
            <GitHubMark size={16} />
            <span>Il codice su GitHub</span>
          </ButtonLink>
        </GlassPanel>
        <GlassPanel className="lp-oss-card">
          <h3>Dove trovarlo</h3>
          <List variant="compact">
            <ListItem icon={<GitHubMark size={18} />} title="GitHub" description="justapps-it/justUi" href={GITHUB} {...EXTERNAL} />
            <ListItem icon={<BookOpen size={18} />} title="Documentazione" description="Installazione e tutti i componenti" href={DOCS} />
            <ListItem icon={<Scale size={18} />} title="Licenza" description="Cosa permette la AGPL-3.0" href={LICENSE} {...EXTERNAL} />
          </List>
        </GlassPanel>
      </div>
    </>
  );
}

/* ───────────── Fondo pagina ───────────── */

function Footer() {
  return (
    <footer className="lp-footer">
      <div className="lp-footer-inner">
        <div className="lp-footer-brand">
          <a className="lp-footer-logo" href="#panoramica">
            <Brand />
          </a>
          <span>
            Open source, sostenuto da{" "}
            <a className="lp-ticly" href="https://www.ticly.it" {...EXTERNAL}>
              ticly
            </a>
          </span>
          <span className="lp-footer-pill">
            <StatusPill active>Questa pagina è fatta con just UI</StatusPill>
          </span>
        </div>
        <nav className="lp-footer-links" aria-label="Link nel fondo pagina">
          <a href={DOCS}>Documentazione</a>
          <a href={GITHUB} {...EXTERNAL}>
            GitHub
          </a>
          <a href={LICENSE} {...EXTERNAL}>
            Licenza
          </a>
        </nav>
      </div>
    </footer>
  );
}

/* ───────────── La pagina ───────────── */

export function App() {
  return (
    <div className="lp">
      <TopBar />
      <main className="lp-main">
        <section id="panoramica" className="lp-section lp-section--hero" aria-label="Panoramica">
          <Hero />
        </section>

        <section id="dal-vivo" className="lp-section" aria-labelledby="dal-vivo-title">
          <SectionHead
            eyebrow="Dal vivo"
            title={<span id="dal-vivo-title">Una dashboard vera, da cliccare</span>}
            text="È la dashboard di login.ticly.it con dati di prova, costruita solo con just UI. Apri Piani, Sicurezza e Profilo dal menu a sinistra."
          />
          <div className="lp-window">
            <LiveDemo />
          </div>
        </section>

        <section id="fondamenta" className="lp-section" aria-labelledby="fondamenta-title">
          <SectionHead
            eyebrow="Fondamenta"
            title={<span id="fondamenta-title">Vetro, colori, testo e forme</span>}
            text="Le regole da cui nasce ogni componente. Sono tutte variabili CSS, quindi le puoi riprendere anche nei tuoi pezzi."
          />
          <Foundations />
        </section>

        <section id="componenti" className="lp-section" aria-labelledby="componenti-title">
          <SectionHead
            eyebrow="Componenti"
            title={<span id="componenti-title">{`${COMPONENT_COUNT} componenti, pronti da usare`}</span>}
            text="Ogni scheda è il componente vero. Scegline uno per provarlo nel banco di prova qui sotto, con le opzioni e il codice da copiare."
            actions={<Families />}
          />
          <Gallery />
          <div className="lp-subhead">
            <h3>Banco di prova</h3>
            <p>Cambia le opzioni e copia il codice. Il menu a sinistra apre gli altri componenti.</p>
          </div>
          <div id="banco" className="lp-window lp-banco">
            <Explorer />
          </div>
        </section>

        <section id="open-source" className="lp-section" aria-labelledby="open-source-title">
          <SectionHead
            eyebrow="Open source"
            title={<span id="open-source-title">Inizia in un minuto</span>}
            text="Tre passaggi e i componenti sono nella tua app. Il codice è su GitHub."
          />
          <OpenSource />
        </section>
      </main>
      <Footer />
      <TabBar />
    </div>
  );
}
