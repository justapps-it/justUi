package it.justapps.ui

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicText
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import java.time.DayOfWeek
import java.time.LocalDate
import java.time.YearMonth
import java.time.format.DateTimeFormatter
import java.time.temporal.TemporalAdjusters
import java.util.Locale
import java.time.format.TextStyle as DateStyle

/** I segni sotto a un giorno: barrette (fino a due) e un puntino. */
data class JustDayMarks(val bars: Int = 0, val dot: Boolean = false)

// Le settimane iniziano di lunedì, come negli altri componenti.
private fun monday(day: LocalDate): LocalDate = day.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY))
private fun String.capitalized(): String = replaceFirstChar { if (it.isLowerCase()) it.titlecase() else it.toString() }

// ── Testata ──

/** Titolo a sinistra, frecce e oggi in un gruppo unito. */
@Composable
fun JustCalendarHeader(
    title: String,
    onPrev: () -> Unit,
    onNext: () -> Unit,
    onToday: () -> Unit,
    modifier: Modifier = Modifier,
) {
    Row(modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(3.dp), verticalAlignment = Alignment.CenterVertically) {
        BasicText(
            title,
            Modifier.weight(1f).padding(start = 4.dp).semantics { heading() },
            style = justText(22.sp, FontWeight.Bold).copy(letterSpacing = (-0.4).sp),
            maxLines = 1,
        )
        Spacer(Modifier.width(8.dp))
        listOf(
            Triple(JustIcons.ChevronLeft, "Precedente", onPrev),
            Triple(JustIcons.Calendar, "Vai a oggi", onToday),
            Triple(JustIcons.ChevronRight, "Successivo", onNext),
        ).forEachIndexed { i, (icon, label, action) ->
            Piece(
                onClick = action,
                modifier = Modifier.size(46.dp),
                shape = joinedShape(first = i == 0, last = i == 2, outer = 23.dp),
                label = label,
            ) { JustIcon(icon, size = 18.dp) }
        }
    }
}

// ── Mese ──

/**
 * Un'unica forma con angoli esterni grandi e giunzioni strette: solo il giorno scelto diventa una pillola.
 *
 * @param range il giorno o l'intervallo scelto
 */
@Composable
fun JustMonthGrid(
    month: YearMonth,
    range: ClosedRange<LocalDate>?,
    onPick: (LocalDate) -> Unit,
    modifier: Modifier = Modifier,
    marks: (LocalDate) -> JustDayMarks? = { null },
    locale: Locale = Locale.getDefault(),
) {
    val start = monday(month.atDay(1))
    val rows = if (YearMonth.from(start.plusDays(35)) == month) 6 else 5
    val last = rows * 7 - 1
    val today = LocalDate.now()

    Column(modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(3.dp)) {
        Row(Modifier.fillMaxWidth().clearAndSetSemantics { }, horizontalArrangement = Arrangement.spacedBy(3.dp)) {
            repeat(7) { i ->
                BasicText(
                    start.plusDays(i.toLong()).dayOfWeek.getDisplayName(DateStyle.NARROW, locale),
                    Modifier.weight(1f).padding(bottom = 2.dp),
                    style = justText(13.sp, FontWeight.Bold, JustTheme.muted).copy(textAlign = androidx.compose.ui.text.style.TextAlign.Center),
                )
            }
        }
        repeat(rows) { r ->
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(3.dp)) {
                repeat(7) { c ->
                    val i = r * 7 + c
                    val day = start.plusDays(i.toLong())
                    val inside = range != null && !day.isBefore(range.start) && !day.isAfter(range.endInclusive)
                    val edge = range != null && (day == range.start || day == range.endInclusive)
                    DayCell(
                        day = day,
                        outside = YearMonth.from(day) != month,
                        inside = inside,
                        edge = edge,
                        today = day == today,
                        marks = marks(day),
                        corners = RoundedCornerShape(
                            topStart = if (i == 0) 28.dp else 6.dp,
                            topEnd = if (i == 6) 28.dp else 6.dp,
                            bottomEnd = if (i == last) 28.dp else 6.dp,
                            bottomStart = if (i == last - 6) 28.dp else 6.dp,
                        ),
                        locale = locale,
                        modifier = Modifier.weight(1f),
                    ) { onPick(day) }
                }
            }
        }
    }
}

private val EdgeFill = Color(0xFFF5F5F7)
private val EdgeInk = Color(0xFF0B0C10)

@Composable
private fun DayCell(
    day: LocalDate,
    outside: Boolean,
    inside: Boolean,
    edge: Boolean,
    today: Boolean,
    marks: JustDayMarks?,
    corners: RoundedCornerShape,
    locale: Locale,
    modifier: Modifier,
    onClick: () -> Unit,
) {
    val fill by animateColorAsState(
        when {
            edge -> EdgeFill
            inside -> Color.White.copy(alpha = 0.32f)
            today -> Color.White.copy(alpha = 0.22f)
            outside -> Color.White.copy(alpha = 0.04f)
            else -> Color.White.copy(alpha = 0.1f)
        },
        tween(250), label = "dayFill",
    )
    val ink = when {
        edge -> EdgeInk
        outside && !inside && !today -> Color.White.copy(alpha = 0.45f)
        else -> Color.White
    }
    val scale by animateFloatAsState(if (edge) 1.04f else 1f, spring(dampingRatio = 0.62f, stiffness = 250f), label = "dayScale")
    val shape = if (edge) RoundedCornerShape(24.dp) else corners
    val name = day.format(DateTimeFormatter.ofPattern("EEEE d MMMM", locale))

    Piece(
        onClick = onClick,
        modifier = modifier
            .height(48.dp)
            .graphicsLayer { scaleX = scale; scaleY = scale }
            .semantics { this.selected = inside; contentDescription = name },
        shape = shape,
        color = fill,
    ) {
        Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(3.dp)) {
            BasicText(day.dayOfMonth.toString(), style = justText(15.sp, if (edge || today) FontWeight.Black else FontWeight.Normal, ink))
            if (marks != null && (marks.bars > 0 || marks.dot)) {
                Row(Modifier.height(5.dp), horizontalArrangement = Arrangement.spacedBy(2.dp)) {
                    repeat(minOf(2, marks.bars)) {
                        Box(Modifier.size(9.dp, 5.dp).clip(RoundedCornerShape(3.dp)).background(ink.copy(alpha = if (edge) 1f else 0.6f)))
                    }
                    if (marks.dot) Box(Modifier.size(5.dp).clip(CircleShape).background(ink))
                }
            }
        }
    }
}

// ── Intervallo ──

/** Due tocchi scelgono dal primo all'ultimo giorno. */
@Composable
fun JustRangeCalendar(
    range: ClosedRange<LocalDate>?,
    onRangeChange: (ClosedRange<LocalDate>?) -> Unit,
    modifier: Modifier = Modifier,
    locale: Locale = Locale.getDefault(),
) {
    var month by remember { mutableStateOf(YearMonth.from(range?.start ?: LocalDate.now())) }
    var firstTap by remember { mutableStateOf<LocalDate?>(null) }
    if (range == null && firstTap != null) firstTap = null
    val title = month.format(DateTimeFormatter.ofPattern("LLLL yyyy", locale)).capitalized()

    Column(modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        JustCalendarHeader(
            title,
            onPrev = { month = month.minusMonths(1) },
            onNext = { month = month.plusMonths(1) },
            onToday = { month = YearMonth.now() },
        )
        JustMonthGrid(month, range, locale = locale, onPick = { day ->
            month = YearMonth.from(day)
            val first = firstTap
            if (first != null) {
                firstTap = null
                onRangeChange(if (day.isBefore(first)) day..first else first..day)
            } else {
                firstTap = day
                onRangeChange(day..day)
            }
        })
    }
}

// ── Settimana ──

/**
 * Sette righe unite, una per giorno.
 *
 * @param items i titoli degli impegni di un giorno
 */
@Composable
fun JustWeekRows(
    day: LocalDate,
    items: (LocalDate) -> List<String>,
    onPick: (LocalDate) -> Unit,
    modifier: Modifier = Modifier,
    locale: Locale = Locale.getDefault(),
    freeLabel: String = "Libero",
    moreLabel: (Int) -> String = { if (it == 1) "e un’altra" else "e altre $it" },
) {
    val start = monday(day)
    val today = LocalDate.now()
    JustList(modifier) {
        for (n in 0L until 7L) {
            val date = start.plusDays(n)
            item(key = date, selected = date == day) {
                val list = items(date)
                JustWeekRow(date, list, date == today, locale, freeLabel, moreLabel) { onPick(date) }
            }
        }
    }
}

@Composable
private fun JustWeekRow(
    date: LocalDate,
    items: List<String>,
    today: Boolean,
    locale: Locale,
    freeLabel: String,
    moreLabel: (Int) -> String,
    onClick: () -> Unit,
) {
    Piece(
        onClick = onClick,
        modifier = Modifier.fillMaxWidth().heightIn(min = 64.dp),
        shape = RoundedCornerShape(0.dp),
        color = Color.Transparent,
        contentAlignment = Alignment.CenterStart,
    ) {
        Row(Modifier.padding(horizontal = 14.dp, vertical = 12.dp), horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.width(44.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                Line(date.dayOfWeek.getDisplayName(DateStyle.SHORT, locale).capitalized(), 13.sp, color = JustTheme.muted)
                BasicText(
                    date.dayOfMonth.toString(),
                    style = justText(22.sp, FontWeight.Bold).copy(textDecoration = if (today) TextDecoration.Underline else null),
                )
            }
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                if (items.isEmpty()) Line(freeLabel, 14.sp, color = JustTheme.muted)
                items.take(2).forEach { title ->
                    Line(
                        title, 14.sp,
                        Modifier
                            .clip(RoundedCornerShape(50))
                            .background(Color.White.copy(alpha = 0.14f))
                            .padding(horizontal = 12.dp, vertical = 5.dp),
                        FontWeight.Medium,
                    )
                }
                if (items.size > 2) Line(moreLabel(items.size - 2), 14.sp, color = JustTheme.muted)
            }
        }
    }
}
