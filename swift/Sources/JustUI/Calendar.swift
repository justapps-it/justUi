import SwiftUI

/// I segni sotto a un giorno: barrette (fino a due) e un puntino.
public struct JustDayMarks {
    public let bars: Int
    public let dot: Bool

    public init(bars: Int = 0, dot: Bool = false) {
        self.bars = bars
        self.dot = dot
    }
}

/// Il calendario usato da tutti i componenti: settimane che iniziano di lunedì.
private let week: Calendar = {
    var calendar = Calendar(identifier: .gregorian)
    calendar.locale = .current
    calendar.firstWeekday = 2
    return calendar
}()

private func addDays(_ day: Date, _ n: Int) -> Date { week.date(byAdding: .day, value: n, to: day) ?? day }
private func shiftMonth(_ day: Date, _ n: Int) -> Date { week.date(byAdding: .month, value: n, to: firstOfMonth(day)) ?? day }
private func firstOfMonth(_ day: Date) -> Date { week.dateInterval(of: .month, for: day)?.start ?? day }
private func monday(_ day: Date) -> Date { week.dateInterval(of: .weekOfYear, for: day)?.start ?? day }
private func capitalized(_ text: String) -> String { text.prefix(1).uppercased() + text.dropFirst() }

// MARK: - Testata

/// Titolo a sinistra, frecce e oggi in un gruppo unito.
public struct JustCalendarHeader: View {
    private let title: String
    private let onPrev: () -> Void
    private let onNext: () -> Void
    private let onToday: () -> Void

    public init(_ title: String, onPrev: @escaping () -> Void, onNext: @escaping () -> Void, onToday: @escaping () -> Void) {
        self.title = title
        self.onPrev = onPrev
        self.onNext = onNext
        self.onToday = onToday
    }

    public var body: some View {
        HStack(spacing: 3) {
            Text(title)
                .font(JustTheme.font(22, .bold))
                .tracking(-0.4)
                .lineLimit(1)
                .minimumScaleFactor(0.8)
                .padding(.leading, 4)
            Spacer(minLength: 8)
            button("chevron.left", "Precedente", first: true, action: onPrev)
            button("calendar", "Vai a oggi", action: onToday)
            button("chevron.right", "Successivo", last: true, action: onNext)
        }
        .foregroundStyle(.white)
    }

    private func button(_ icon: String, _ label: String, first: Bool = false, last: Bool = false, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Image(systemName: icon)
                .font(.system(size: 16, weight: .semibold))
                .frame(width: 46, height: 46)
                .background(JustTheme.piece, in: joinedShape(first: first, last: last, outer: 23))
        }
        .buttonStyle(PressStyle())
        .accessibilityLabel(label)
    }
}

// MARK: - Mese

/// Un'unica forma con angoli esterni grandi e giunzioni strette: solo il giorno scelto diventa una pillola.
public struct JustMonthGrid: View {
    private let month: Date
    private let range: ClosedRange<Date>?
    private let marks: (Date) -> JustDayMarks?
    private let onPick: (Date) -> Void

    /// - Parameters:
    ///   - month: un giorno qualsiasi del mese da mostrare
    ///   - range: il giorno o l'intervallo scelto
    public init(month: Date, range: ClosedRange<Date>?, marks: @escaping (Date) -> JustDayMarks? = { _ in nil }, onPick: @escaping (Date) -> Void) {
        self.month = month
        self.range = range
        self.marks = marks
        self.onPick = onPick
    }

    public var body: some View {
        let start = monday(firstOfMonth(month))
        let rows = week.isDate(addDays(start, 35), equalTo: month, toGranularity: .month) ? 6 : 5
        let days = (0..<rows * 7).map { addDays(start, $0) }
        let last = days.count - 1
        LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 3), count: 7), spacing: 3) {
            ForEach(0..<7, id: \.self) { i in
                Text(addDays(start, i), format: .dateTime.weekday(.narrow))
                    .font(JustTheme.font(13, .bold))
                    .foregroundStyle(JustTheme.muted)
                    .accessibilityHidden(true)
            }
            ForEach(days, id: \.self) { day in
                let i = days.firstIndex(of: day) ?? 0
                DayCell(
                    day: day,
                    outside: !week.isDate(day, equalTo: month, toGranularity: .month),
                    inside: contains(day),
                    edge: isEdge(day),
                    marks: marks(day),
                    corners: RectangleCornerRadii(
                        topLeading: i == 0 ? 28 : 6, bottomLeading: i == last - 6 ? 28 : 6,
                        bottomTrailing: i == last ? 28 : 6, topTrailing: i == 6 ? 28 : 6
                    )
                ) { onPick(day) }
                .zIndex(isEdge(day) ? 1 : 0)
            }
        }
        .foregroundStyle(.white)
    }

    private func contains(_ day: Date) -> Bool {
        guard let range else { return false }
        return day >= week.startOfDay(for: range.lowerBound) && day <= week.startOfDay(for: range.upperBound)
    }

    private func isEdge(_ day: Date) -> Bool {
        guard let range else { return false }
        return week.isDate(day, inSameDayAs: range.lowerBound) || week.isDate(day, inSameDayAs: range.upperBound)
    }
}

private struct DayCell: View {
    let day: Date
    let outside: Bool
    let inside: Bool
    let edge: Bool
    let marks: JustDayMarks?
    let corners: RectangleCornerRadii
    let action: () -> Void

    var body: some View {
        let today = week.isDateInToday(day)
        Button(action: action) {
            VStack(spacing: 3) {
                Text(day, format: .dateTime.day())
                    .font(JustTheme.font(15, edge || today ? .heavy : .regular))
                if let marks {
                    HStack(spacing: 2) {
                        ForEach(0..<min(2, marks.bars), id: \.self) { _ in
                            Capsule().opacity(edge ? 1 : 0.6).frame(width: 9, height: 5)
                        }
                        if marks.dot { Circle().frame(width: 5, height: 5) }
                    }
                    .frame(height: 5)
                }
            }
            .foregroundStyle(edge ? Color(red: 11 / 255, green: 12 / 255, blue: 16 / 255) : outside && !inside && !today ? .white.opacity(0.45) : .white)
            .frame(maxWidth: .infinity, minHeight: 48, maxHeight: 48)
            .background(fill(today), in: UnevenRoundedRectangle(cornerRadii: edge ? RectangleCornerRadii(topLeading: 24, bottomLeading: 24, bottomTrailing: 24, topTrailing: 24) : corners, style: .circular))
            .scaleEffect(edge ? 1.04 : 1)
            .animation(.spring(response: 0.4, dampingFraction: 0.62), value: edge)
            .animation(.easeOut(duration: 0.25), value: inside)
        }
        .buttonStyle(PressStyle())
        .accessibilityLabel(Text(day, format: .dateTime.weekday(.wide).day().month(.wide)))
        .accessibilityAddTraits(inside ? .isSelected : [])
    }

    private func fill(_ today: Bool) -> Color {
        if edge { return Color(red: 245 / 255, green: 245 / 255, blue: 247 / 255) }
        if inside { return .white.opacity(0.32) }
        if today { return .white.opacity(0.22) }
        return .white.opacity(outside ? 0.04 : 0.1)
    }
}

// MARK: - Intervallo

/// Due tocchi scelgono dal primo all'ultimo giorno.
public struct JustRangeCalendar: View {
    @Binding private var range: ClosedRange<Date>?
    @State private var month: Date
    @State private var firstTap: Date?

    public init(range: Binding<ClosedRange<Date>?>) {
        _range = range
        _month = State(initialValue: range.wrappedValue?.lowerBound ?? .now)
    }

    public var body: some View {
        VStack(spacing: 10) {
            JustCalendarHeader(
                capitalized(month.formatted(.dateTime.month(.wide).year())),
                onPrev: { month = shiftMonth(month, -1) },
                onNext: { month = shiftMonth(month, 1) },
                onToday: { month = .now }
            )
            JustMonthGrid(month: month, range: range, onPick: pick)
        }
        .onChange(of: range == nil) { _, empty in
            if empty { firstTap = nil }
        }
    }

    private func pick(_ day: Date) {
        month = day
        if let first = firstTap {
            firstTap = nil
            range = min(first, day)...max(first, day)
        } else {
            firstTap = day
            range = day...day
        }
    }
}

// MARK: - Settimana

/// Sette righe unite, una per giorno.
public struct JustWeekRows: View {
    private let day: Date
    private let items: (Date) -> [String]
    private let onPick: (Date) -> Void

    /// - Parameter items: i titoli degli impegni di un giorno
    public init(day: Date, items: @escaping (Date) -> [String], onPick: @escaping (Date) -> Void) {
        self.day = day
        self.items = items
        self.onPick = onPick
    }

    public var body: some View {
        let start = monday(day)
        JustList {
            ForEach((0..<7).map { addDays(start, $0) }, id: \.self) { date in
                let selected = week.isDate(date, inSameDayAs: day)
                WeekRow(date: date, selected: selected, items: items(date)) { onPick(date) }
                    .containerValue(\.justSelected, selected)
            }
        }
        .animation(JustTheme.ease(0.35), value: day)
    }
}

private struct WeekRow: View {
    let date: Date
    let selected: Bool
    let items: [String]
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            HStack(spacing: 12) {
                VStack(spacing: 0) {
                    Text(capitalized(date.formatted(.dateTime.weekday(.abbreviated))))
                        .font(JustTheme.font(13))
                        .foregroundStyle(JustTheme.muted)
                    Text(date, format: .dateTime.day())
                        .font(JustTheme.font(22, .bold))
                        .underline(week.isDateInToday(date))
                }
                .frame(width: 44)
                VStack(alignment: .leading, spacing: 4) {
                    if items.isEmpty {
                        Text("Libero").foregroundStyle(JustTheme.muted)
                    }
                    ForEach(Array(items.prefix(2).enumerated()), id: \.offset) { _, title in
                        Text(title)
                            .fontWeight(.medium)
                            .lineLimit(1)
                            .padding(.horizontal, 12)
                            .padding(.vertical, 5)
                            .background(.white.opacity(0.14), in: .capsule)
                    }
                    if items.count > 2 {
                        Text(items.count == 3 ? "e un’altra" : "e altre \(items.count - 2)").foregroundStyle(JustTheme.muted)
                    }
                }
                .font(JustTheme.font(14))
                Spacer(minLength: 0)
            }
            .padding(.horizontal, 14)
            .padding(.vertical, 12)
            .frame(maxWidth: .infinity, minHeight: 64)
            .background(selected ? JustTheme.active : JustTheme.surface)
        }
        .buttonStyle(PressStyle())
        .accessibilityAddTraits(selected ? .isSelected : [])
    }
}
