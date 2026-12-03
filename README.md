<p align="center">
  <img src="https://raw.githubusercontent.com/justapps-it/justUi/main/docs/readme/banner.jpg" alt="Il logo di just UI sulle Dolomiti al tramonto" width="100%">
</p>

# just UI

Componenti in vetro per interfacce web e app: finestre e split window, sidebar con navigazione "corner game", bottoni connessi, liste a fisarmonica, avvisi, drawer, widget della dashboard e componenti per il telefono (tab bar, liste con menu, calendari, barra dei messaggi).

Gli stessi componenti esistono per tre piattaforme: React per il web, SwiftUI per iPhone e Jetpack Compose per Android (in anteprima).

Un progetto open source di ArcBase, sostenuto da [ticly](https://www.ticly.it).

<a href="https://buymeacoffee.com/justproject"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Offrici un caffè su Buy Me a Coffee" height="48"></a>

> **Aggiornamento Dolomiti (0.1).** Le Dolomiti fanno da sfondo alle finestre e alle anteprime: le abbiamo scelte perché just UI vuole essere una boccata d'aria fresca per le interfacce, proprio come le Dolomiti.

## Come appare

<img src="https://raw.githubusercontent.com/justapps-it/justUi/main/docs/readme/split-window.jpg" alt="SplitWindow: pagina di accesso in vetro con i vantaggi a sinistra e il modulo a destra" width="100%">

<table>
  <tr>
    <td width="50%"><img src="https://raw.githubusercontent.com/justapps-it/justUi/main/docs/readme/finestra-app.jpg" alt="AppWindow con la sidebar e le liste a fisarmonica"></td>
    <td width="50%"><img src="https://raw.githubusercontent.com/justapps-it/justUi/main/docs/readme/widget-tile.jpg" alt="Widget della dashboard: profilo, sicurezza, token e note"></td>
  </tr>
  <tr>
    <td align="center"><sub><code>AppWindow</code>, <code>Sidebar</code>, <code>List</code> a fisarmonica</sub></td>
    <td align="center"><sub><code>WidgetTile</code> della dashboard</sub></td>
  </tr>
</table>

Sul telefono, con gli stessi componenti per web, SwiftUI e Jetpack Compose:

<table>
  <tr>
    <td width="33%"><img src="https://raw.githubusercontent.com/justapps-it/justUi/main/docs/readme/mobile-app-bar.jpg" alt="AppBar: titolo grande, barra compatta e barra con il tasto indietro"></td>
    <td width="33%"><img src="https://raw.githubusercontent.com/justapps-it/justUi/main/docs/readme/mobile-tab-bar.jpg" alt="TabBar con badge, punto e cerchio della ricerca"></td>
    <td width="33%"><img src="https://raw.githubusercontent.com/justapps-it/justUi/main/docs/readme/mobile-calendario-mese.jpg" alt="Calendario del mese con i segni degli impegni"></td>
  </tr>
  <tr>
    <td align="center"><sub><code>AppBar</code></sub></td>
    <td align="center"><sub><code>TabBar</code></sub></td>
    <td align="center"><sub><code>MonthGrid</code></sub></td>
  </tr>
</table>

<img src="https://raw.githubusercontent.com/justapps-it/justUi/main/docs/readme/lista-azioni.jpg" alt="Lista di attività con righe barrate e frecce" width="100%">

La documentazione con tutti i componenti dal vivo è su [justapps-it/uisite](https://github.com/justapps-it/uisite).

## ArcScript per just UI

Non solo React: [ArcScript](https://github.com/arcbase-org/ArcScript) è il linguaggio che usa gli stessi componenti (`button`, `group`, `card`, `split`, `item`, `panel`, `search`, `pill`) per creare app native per Windows, macOS e Linux.

## Installazione

Da GitHub, senza configurare nulla:

```bash
npm install github:justapps-it/justUi
```

Oppure da GitHub Packages: aggiungi al `.npmrc` del progetto il registro dello scope e un token GitHub con il permesso `read:packages`.

```ini
@justapps-it:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
```

```bash
npm install @justapps-it/ui
```

Richiede React 19 e Next.js 15 o successivo. Non serve Tailwind.

## Configurazione

Importa gli stili una volta, nel layout principale:

```tsx
// app/layout.tsx
import "@justapps-it/ui/styles.css"
```

Gli sfondi predefiniti sono foto delle Dolomiti servite dal tuo sito: metti `dolomiti-default.jpg` nella cartella `public/`, oppure passa uno sfondo tuo con la prop `wallpaper` di `DesktopViewport` e `SplitWindow`.

I componenti hanno stato e animazioni: usali in componenti client. Il pacchetto è già marcato `"use client"`.

## Esempio

Una pagina di accesso con la split window:

```tsx
"use client"

import { KeyRound, Mail } from "lucide-react"
import { SplitWindow, Logo, PanelHero, FeatureList, FeatureRow, FormHeader, Field, Input, PasswordInput, Button, Divider } from "@justapps-it/ui"

export default function Accesso() {
  return (
    <SplitWindow
      left={
        <>
          <div>
            <Logo style={{ fontSize: "1.85rem", marginBottom: "2rem" }} />
            <PanelHero title="Bentornato nel tuo workspace." description="Un'unica identità per tutti i servizi." />
          </div>
          <FeatureList>
            <FeatureRow icon={KeyRound} title="Passkey FIDO2" description="Face ID o Touch ID" />
          </FeatureList>
        </>
      }
      right={
        <form>
          <FormHeader title="Accedi al tuo Account" description="Inserisci le tue credenziali" />
          <Field label="Email"><Input icon={Mail} placeholder="nome@esempio.it" /></Field>
          <Field label="Password"><PasswordInput placeholder="••••••••••••" /></Field>
          <Button type="submit" size="lg" block>Accedi</Button>
          <Divider />
          <Button variant="secondary" block>Accedi con Passkey</Button>
        </form>
      }
    />
  )
}
```

Bottoni connessi e liste:

```tsx
import { ButtonGroup, ButtonGroupItem, List, ListItem, Price, Tag, Button, CheckList } from "@justapps-it/ui"

<ButtonGroup orientation="horizontal" defaultValue="mese">
  <ButtonGroupItem value="mese">Mese</ButtonGroupItem>
  <ButtonGroupItem value="anno">Anno</ButtonGroupItem>
</ButtonGroup>

<List>
  <ListItem title="Lingua" trailing="Italiano" />
  <ListItem tone="pro" leading={<Price value="€9" />} title="Pro" badges={<Tag>Consigliato</Tag>} trailing={<Button size="sm">Scegli</Button>}>
    <CheckList items={["5 Spaces", "Modelli avanzati"]} />
  </ListItem>
</List>
```

## Componenti

**Finestre e layout** — `DesktopViewport`, `SplitWindow`, `AppWindow`, `MainContent`, `Sidebar` con `SidebarNav`, `SidebarNavItem`, `SidebarFooter`, `SidebarUser`, `SidebarLogout` e `TokenBox`, `MobileHeaderBar`, `View`, `ViewHeader`, `GlassPanel`, `ModularPanel`, `CornerGroup`.

**Controlli** — `Button`, `ButtonLink`, `ButtonGroup`, `ButtonGroupItem`, `CtaButton`, `CtaLink`, `CirButton`, `IconButton`, `Field`, `Input`, `PasswordInput`, `CodeInput`, `CirTabs` (deprecato: usa `ButtonGroup`).

**Liste** — `List` e `ListItem` (varianti `stack` e `compact`; righe statiche, cliccabili o a fisarmonica; colori per piano), `Price`, `Tag`, `AccordionText`, `CheckList`, `AccordionFooter`, `ListRowGroup`, `ListRow`, `ListEmpty`, `DetailRow`, `Metric`.

**Accesso e profilo** — `Logo`, `PanelHero`, `FormHeader`, `FeatureList`, `FeatureRow`, `AccountChip`, `AppRedirectChip`, `FormFooter`, `ProfileHero`, `WallpaperPicker`, `WallpaperSwatch`.

**Stati e pannelli** — `Alert`, `Notice`, `StatusPill`, `HealthBar`, `Divider`, `Spinner`, `SearchBar`, `OverviewEmptyState`, `Drawer`, `DrawerHeader`, `DrawerSectionTitle`, `BottomSheet`, `BackupCodes`, `Standby`.

**Pannello laterale** — `SidePanel` con `useSidePanel` e `useCompactLayout`: per vedere o modificare un contenuto senza cambiare pagina. Su desktop entra da destra dentro `AppWindow`, sul telefono diventa un bottom sheet; Esc lo chiude e le azioni restano in fondo.

```tsx
const panel = useSidePanel<Servizio>()

<AppWindow {...panel.windowProps}>
  <Sidebar>…</Sidebar>
  <MainContent {...panel.mainProps}>
    <ListItem title="Ticly Drive" onClick={() => panel.show(drive)} />
  </MainContent>
  <SidePanel open={panel.open} onClose={panel.close} title={panel.item?.nome} footer={<Button onClick={salva}>Salva</Button>}>
    <Field label="Nome"><Input value={panel.item?.nome} onChange={…} /></Field>
  </SidePanel>
</AppWindow>
```

**Telefono** — `MobileScreen`, `AppBar`, `TabBar` (schede, ricerca, selezione, attività in corso, modifica e passi), `SettingRow`, `SkeletonList`, `Fab`, `MessageBar`, `UndoToast`, `SlideConfirm`, `CalendarHeader`, `MonthGrid`, `RangeCalendar`, `WeekRows`, e `toast()` con `Toaster`. Valgono anche nei siti: non esistono versioni mobile a parte di `List` o dei bottoni.

```tsx
<MobileScreen
  header={<AppBar title="Home" />}
  footer={<TabBar tabs={schede} value={pagina} onChange={setPagina} />}
>
  <List>…</List>
</MobileScreen>
```

**Widget della dashboard** — `WidgetTile`, `WidgetContent`, `WidgetCustomizer`, `WidgetSquircle`, `InvertedCornerFillet`, `MaintenanceGuard`.

**Dati e utilità** — `WALLPAPER_PRESETS`, `getWallpaperStyle`, `DEFAULT_DASHBOARD_WIDGETS`, `PLANS`, `AI_MODELS`, `hasTierAccess`, `GLASS_BLUR`.

Tutti i componenti sono in TypeScript: l'editor mostra props e descrizioni.

## iPhone (SwiftUI)

Il pacchetto Swift `JustUI` è nella radice del repository, per iOS 18 o successivo. In Xcode: **File › Add Package Dependencies…** e incolla `https://github.com/justapps-it/justUi`.

```swift
import JustUI

JustScreen { scrolled in
    JustAppBar("Home", framed: scrolled)
} content: {
    JustList { … }
} footer: {
    JustTabBar(schede, selection: $pagina)
}
```

**Componenti** — `JustScreen`, `JustAppBar`, `JustTabBar` con `JustTab`, `JustList` e `JustRow`, `JustSettingRow`, `JustSkeletonList`, `JustFab`, `JustMessageBar`, `JustUndoToast`, `JustSlideConfirm`, `JustCalendarHeader`, `JustMonthGrid`, `JustRangeCalendar`, `JustWeekRows`.

## Android (Jetpack Compose)

In `android/` ci sono i componenti mobile in Kotlin, con le stesse forme, misure e curve del web: modulo `justui`, package `it.justapps.ui`, Android 8.0 (API 26) o successivo. Sono in anteprima e non ancora pubblicati su un repository Maven: per provarli aggiungi il modulo al tuo progetto.

```kotlin
// settings.gradle.kts
include(":justui")
project(":justui").projectDir = file("../justUi/android/justui")

// app/build.gradle.kts
dependencies { implementation(project(":justui")) }
```

```kotlin
JustUi {
    JustScreen(
        header = { scrolled -> JustAppBar("Home", framed = scrolled, initial = "A") },
        footer = { JustTabBar(tabs, selected = page, onSelect = { page = it }) },
    ) {
        JustList {
            row("Spesa", subtitle = "Oggi", menu = listOf(JustAction("Elimina", danger = true) { … }))
        }
    }
}
```

**Componenti** — `JustScreen`, `JustAppBar`, `JustTabBar` (schede, ricerca, selezione, `primaryAction`, `JustTabActivity`, `JustTabEditing`, `JustTabSteps`), `JustList` e `JustRowContent`, `JustSettingRow`, `JustSkeletonList`, `JustFab`, `JustMessageBar`, `JustUndoToast`, `JustSlideConfirm`, `JustCalendarHeader`, `JustMonthGrid`, `JustRangeCalendar`, `JustWeekRows`. Il font si passa a `JustUi(font = …)`; senza, usa quello di sistema.

L'app di prova è in `android/sample`: `cd android && ./gradlew :sample:installDebug`.

## Con l'AI

Nella documentazione, alla voce **Con l'AI**, c'è un prompt da copiare per Claude o per Gemini: spiega all'assistente le regole di just UI ed elenca tutti i componenti, così il codice che scrive usa la libreria. Con Claude Code puoi incollarlo nel `CLAUDE.md` del progetto, con Gemini CLI nel `GEMINI.md`.

## Sviluppo

```bash
git clone https://github.com/justapps-it/justUi.git
cd justUi
npm install
npm run typecheck
npm run build
```

La build genera `dist/` con il codice ESM, i tipi e `styles.css`. La documentazione con le anteprime dal vivo si compila con `npm run docs -- --out <cartella>`.

## Sostieni il progetto

just UI è gratuito e open source. Se ti è utile, [offrici un caffè su Buy Me a Coffee](https://buymeacoffee.com/justproject): ci aiuta a continuare a svilupparlo.

## Licenza

[GNU AGPL-3.0](LICENSE)
