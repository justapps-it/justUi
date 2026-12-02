package it.justapps.ui.sample

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicText
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Done
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material.icons.filled.Email
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.Info
import androidx.compose.material.icons.filled.LocationOn
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.Share
import androidx.compose.material.icons.filled.Star
import androidx.compose.material.icons.outlined.DateRange
import androidx.compose.material.icons.outlined.Email
import androidx.compose.material.icons.outlined.Home
import androidx.compose.material.icons.outlined.Settings
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import it.justapps.ui.JustAction
import it.justapps.ui.JustAppBar
import it.justapps.ui.JustDayMarks
import it.justapps.ui.JustFab
import it.justapps.ui.JustList
import it.justapps.ui.JustMessageBar
import it.justapps.ui.JustRangeCalendar
import it.justapps.ui.JustScreen
import it.justapps.ui.JustSettingRow
import it.justapps.ui.JustSkeletonList
import it.justapps.ui.JustSlideConfirm
import it.justapps.ui.JustTab
import it.justapps.ui.JustTabActivity
import it.justapps.ui.JustTabBar
import it.justapps.ui.JustTabEditing
import it.justapps.ui.JustTabSteps
import it.justapps.ui.JustTheme
import it.justapps.ui.JustToastData
import it.justapps.ui.JustUi
import it.justapps.ui.JustUndoToast
import it.justapps.ui.JustWeekRows
import kotlinx.coroutines.delay
import java.time.LocalDate

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge()
        super.onCreate(savedInstanceState)
        setContent { JustUi { Demo() } }
    }
}

private enum class Page(val title: String) { Home("Home"), Calendar("Calendario"), Chat("Chat"), Settings("Impostazioni") }

@Composable
private fun Demo() {
    var page by remember { mutableStateOf(Page.Home) }
    var searching by remember { mutableStateOf(false) }
    var query by remember { mutableStateOf("") }
    var toast by remember { mutableStateOf<JustToastData?>(null) }
    var barMode by remember { mutableStateOf("Schede") }
    var step by remember { mutableIntStateOf(0) }
    var seconds by remember { mutableIntStateOf(0) }
    var running by remember { mutableStateOf(true) }
    val notes = remember { mutableStateListOf("Spesa", "Palestra", "Bollette", "Regalo per Giulia", "Prenotare il treno", "Libro da finire") }
    val chosen = remember { mutableStateListOf<String>() }
    val messages = remember { mutableStateListOf("Ciao! Questa è la barra dei messaggi.", "Tieni premuto il microfono… anzi, toccalo: registra.") }

    LaunchedEffect(barMode, running) {
        while (barMode == "Attività" && running) {
            delay(1000)
            seconds++
        }
    }
    fun show(text: String, undo: (() -> Unit)? = null) { toast = JustToastData(text, undo) }

    JustScreen(
        header = { scrolled ->
            JustAppBar(
                title = page.title,
                subtitle = if (page == Page.Home) "${notes.size} note" else null,
                initial = "A",
                framed = scrolled,
                actions = if (page == Page.Home) listOf(JustAction("Preferiti", Icons.Filled.Star) { show("Aggiunto ai preferiti") }) else emptyList(),
                onProfile = { show("Profilo") },
            )
        },
        footer = {
            JustTabBar(
                tabs = listOf(
                    JustTab(Page.Home, "Home", Icons.Outlined.Home, Icons.Filled.Home),
                    JustTab(Page.Calendar, "Calendario", Icons.Outlined.DateRange, badge = 3),
                    JustTab(Page.Chat, "Chat", Icons.Outlined.Email, Icons.Filled.Email, dot = true),
                    JustTab(Page.Settings, "Impostazioni", Icons.Outlined.Settings, Icons.Filled.Settings),
                ),
                selected = page,
                onSelect = { page = it; searching = false },
                searching = searching,
                onSearchingChange = { searching = it; if (!it) query = "" },
                query = query,
                onQueryChange = { query = it },
                selectedCount = chosen.size,
                selectionActions = listOf(
                    JustAction("Condividi", Icons.Filled.Share) { show("Condivise ${chosen.size}") },
                    JustAction("Elimina", Icons.Filled.Delete, danger = true) {
                        val gone = chosen.toList()
                        notes.removeAll(gone)
                        chosen.clear()
                        show(if (gone.size == 1) "Nota eliminata" else "${gone.size} note eliminate") { notes.addAll(gone) }
                    },
                ),
                onCancelSelection = { chosen.clear() },
                activity = if (barMode == "Attività") JustTabActivity(
                    label = "Corsa",
                    detail = "%d:%02d · 5 km".format(seconds / 60, seconds % 60),
                    icon = Icons.Filled.LocationOn,
                    progress = (seconds % 60) / 60f,
                    controls = listOf(
                        JustAction(if (running) "Pausa" else "Riprendi", if (running) Icons.Filled.Done else Icons.Filled.PlayArrow) { running = !running },
                        JustAction("Ferma", Icons.Filled.Close, danger = true) { barMode = "Schede"; seconds = 0 },
                    ),
                    onOpen = { show("Apri l'attività") },
                ) else null,
                editing = if (barMode == "Modifica") JustTabEditing(
                    onCancel = { barMode = "Schede" },
                    onSave = { barMode = "Schede"; show("Salvato") },
                ) else null,
                steps = if (barMode == "Passi") JustTabSteps(
                    count = 4,
                    current = step,
                    onBack = { if (step > 0) step-- },
                    onNext = { step++ },
                    onDone = { barMode = "Schede"; step = 0; show("Fatto") },
                ) else null,
            )
        },
        floating = {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                if (page == Page.Home && chosen.isEmpty() && barMode == "Schede") {
                    JustFab(listOf(
                        JustAction("Nota", Icons.Filled.Edit) { notes.add(0, "Nuova nota ${notes.size + 1}") },
                        JustAction("Promemoria", Icons.Filled.Info) { show("Promemoria") },
                    ))
                }
                if (page == Page.Chat) {
                    JustMessageBar(
                        onSend = { messages.add(it) },
                        attachments = listOf(
                            JustAction("Foto", Icons.Filled.Favorite) { show("Foto") },
                            JustAction("Posizione", Icons.Filled.LocationOn) { show("Posizione") },
                        ),
                        onRecordEnd = { s, cancelled -> if (!cancelled) messages.add("🎙 Vocale di $s s") },
                    )
                }
                JustUndoToast(toast, onDismiss = { toast = null })
            }
        },
    ) {
        when (page) {
            Page.Home -> {
                JustSettingRow(
                    "Barra in basso",
                    subtitle = "Prova i modi della tab bar",
                    options = listOf("Schede", "Attività", "Modifica", "Passi"),
                    value = barMode,
                    onValueChange = { barMode = it; step = 0 },
                )
                Spacer(Modifier.height(14.dp))
                val shown = notes.filter { query.isBlank() || it.contains(query, ignoreCase = true) }
                JustList {
                    shown.forEach { note ->
                        row(
                            title = note,
                            subtitle = "Tieni premuto per il menu",
                            icon = Icons.Filled.Edit,
                            selected = note in chosen,
                            menu = listOf(
                                JustAction("Seleziona", Icons.Filled.Done) { chosen.add(note) },
                                JustAction("Condividi", Icons.Filled.Share) { show("Condivisa") },
                                JustAction("Elimina", Icons.Filled.Delete, danger = true) {
                                    val at = notes.indexOf(note)
                                    notes.remove(note)
                                    show("Nota eliminata") { notes.add(at.coerceAtMost(notes.size), note) }
                                },
                            ),
                        ) {
                            when {
                                note in chosen -> chosen.remove(note)
                                chosen.isNotEmpty() -> chosen.add(note)
                                else -> show("Aperta: $note")
                            }
                        }
                    }
                }
                Spacer(Modifier.height(14.dp))
                JustSlideConfirm("Scorri per svuotare il cestino", "Svuotato", onConfirm = { show("Cestino svuotato") })
                Spacer(Modifier.height(90.dp))
            }
            Page.Calendar -> {
                var range by remember { mutableStateOf<ClosedRange<LocalDate>?>(null) }
                var day by remember { mutableStateOf(LocalDate.now()) }
                JustRangeCalendar(range, { range = it; it?.let { r -> day = r.start } })
                Spacer(Modifier.height(18.dp))
                JustWeekRows(
                    day = day,
                    items = { d ->
                        when (d.dayOfWeek.value) {
                            1 -> listOf("Riunione")
                            3 -> listOf("Dentista", "Palestra", "Cena")
                            5 -> listOf("Aperitivo", "Cinema", "Treno", "Valigia")
                            else -> emptyList()
                        }
                    },
                    onPick = { day = it },
                )
            }
            Page.Chat -> {
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    messages.forEachIndexed { i, m ->
                        val mine = i % 2 == 0
                        Box(Modifier.fillMaxWidth(), contentAlignment = if (mine) Alignment.CenterEnd else Alignment.CenterStart) {
                            BasicText(
                                m,
                                Modifier
                                    .widthIn(max = 280.dp)
                                    .clip(RoundedCornerShape(22.dp))
                                    .background(if (mine) Color.White else JustTheme.piece)
                                    .padding(horizontal = 16.dp, vertical = 11.dp),
                                style = TextStyle(color = if (mine) Color.Black else Color.White, fontSize = 15.sp),
                            )
                        }
                    }
                }
                Spacer(Modifier.height(90.dp))
            }
            Page.Settings -> {
                var notify by remember { mutableStateOf(true) }
                var sound by remember { mutableStateOf(false) }
                var theme by remember { mutableStateOf("Auto") }
                Column(verticalArrangement = Arrangement.spacedBy(3.dp)) {
                    JustSettingRow("Notifiche", subtitle = "Avvisi e promemoria", checked = notify, onCheckedChange = { notify = it })
                    JustSettingRow("Suoni", checked = sound, onCheckedChange = { sound = it })
                    JustSettingRow("Tema", options = listOf("Chiaro", "Scuro", "Auto"), value = theme, onValueChange = { theme = it })
                }
                Spacer(Modifier.height(18.dp))
                JustSkeletonList(rows = 5)
            }
        }
    }
}
