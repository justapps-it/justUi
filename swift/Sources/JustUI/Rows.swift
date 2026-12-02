import SwiftUI

extension ContainerValues {
    @Entry var justSelected = false
    @Entry var justMenuOpen = false
}

// MARK: - Lista

/// Righe unite: angoli grandi fuori, piccoli dentro. Le righe vicine a quella scelta si modellano attorno.
public struct JustList<Content: View>: View {
    private let content: Content

    public init(@ViewBuilder content: () -> Content) {
        self.content = content()
    }

    public var body: some View {
        Group(subviews: content) { rows in
            VStack(spacing: 3) {
                ForEach(rows) { row in
                    let index = rows.firstIndex { $0.id == row.id } ?? 0
                    let pill = row.containerValues.justSelected
                    let open = row.containerValues.justMenuOpen
                    let before = index > 0 && rows[index - 1].containerValues.justSelected
                    let after = index < rows.count - 1 && rows[index + 1].containerValues.justSelected
                    let top: CGFloat = pill ? 32 : open ? 24 : index == 0 ? 20 : before ? 14 : 6
                    let bottom: CGFloat = pill ? 32 : open ? 24 : index == rows.count - 1 ? 20 : after ? 14 : 6
                    row
                        .clipShape(UnevenRoundedRectangle(topLeadingRadius: top, bottomLeadingRadius: bottom, bottomTrailingRadius: bottom, topTrailingRadius: top, style: .circular))
                        .padding(.top, open && index > 0 ? 6 : 0)
                        .padding(.bottom, open ? 6 : 0)
                        .transition(.opacity.combined(with: .scale(scale: 0.96, anchor: .top)))
                }
            }
        }
        .foregroundStyle(.white)
    }
}

/// Una riga di `JustList`. Tenendola premuta si aprono le sue azioni.
public struct JustRow: View {
    private let title: String
    private let subtitle: String?
    private let icon: String?
    private let detail: String?
    private let selected: Bool
    private let dim: Bool
    private let strike: Bool
    private let menu: [JustAction]
    @Binding private var menuOpen: Bool
    private let action: () -> Void

    /// - Parameters:
    ///   - icon: nome di SF Symbols
    ///   - detail: testo a destra
    ///   - selected: la riga diventa una pillola
    ///   - menu: azioni che compaiono sotto tenendo premuto
    public init(
        _ title: String, subtitle: String? = nil, icon: String? = nil, detail: String? = nil,
        selected: Bool = false, dim: Bool = false, strike: Bool = false,
        menu: [JustAction] = [], menuOpen: Binding<Bool> = .constant(false), action: @escaping () -> Void
    ) {
        self.title = title
        self.subtitle = subtitle
        self.icon = icon
        self.detail = detail
        self.selected = selected
        self.dim = dim
        self.strike = strike
        self.menu = menu
        _menuOpen = menuOpen
        self.action = action
    }

    public var body: some View {
        VStack(spacing: menuOpen ? 3 : 0) {
            HStack(spacing: 12) {
                if let icon {
                    Image(systemName: icon)
                        .font(.system(size: 16, weight: .medium))
                        .frame(width: 38, height: 38)
                        .background(.white.opacity(0.1), in: .circle)
                }
                VStack(alignment: .leading, spacing: 1) {
                    Text(title).font(JustTheme.font(16, .medium)).strikethrough(strike)
                    if let subtitle {
                        Text(subtitle).font(JustTheme.font(14)).foregroundStyle(JustTheme.muted)
                    }
                }
                .lineLimit(1)
                .opacity(dim ? 0.6 : 1)
                Spacer(minLength: 0)
                if let detail {
                    Text(detail).font(JustTheme.font(14)).foregroundStyle(JustTheme.muted).lineLimit(1)
                }
            }
            .padding(.horizontal, 14)
            .padding(.vertical, 12)
            .frame(maxWidth: .infinity, minHeight: 64)
            .background(
                selected || menuOpen ? JustTheme.active : JustTheme.surface,
                in: UnevenRoundedRectangle(bottomLeadingRadius: menuOpen ? 6 : 0, bottomTrailingRadius: menuOpen ? 6 : 0)
            )
            .contentShape(.rect)
            .onTapGesture {
                if menuOpen { menuOpen = false } else { action() }
            }
            .onLongPressGesture(minimumDuration: 0.42) {
                if !menu.isEmpty { menuOpen = true }
            }
            .sensoryFeedback(.impact, trigger: menuOpen) { _, now in now }
            .accessibilityElement(children: .combine)
            .accessibilityAddTraits(selected ? [.isButton, .isSelected] : .isButton)
            .accessibilityAction { action() }
            .accessibilityActions {
                ForEach(menu) { item in
                    Button(item.label, action: item.action)
                }
            }

            if menuOpen {
                HStack(spacing: 3) {
                    ForEach(menu) { item in
                        Button {
                            menuOpen = false
                            item.action()
                        } label: {
                            VStack(spacing: 4) {
                                Image(systemName: item.icon).font(.system(size: 17, weight: .medium))
                                Text(item.label).font(JustTheme.font(13))
                            }
                            .frame(maxWidth: .infinity, minHeight: 60)
                            .background(JustTheme.piece, in: .rect(cornerRadius: 6, style: .circular))
                        }
                        .buttonStyle(PressStyle())
                        .foregroundStyle(item.danger ? JustTheme.danger : .white)
                    }
                }
                .transition(.opacity.combined(with: .move(edge: .top)))
            }
        }
        .animation(JustTheme.ease(0.4), value: menuOpen)
        .animation(JustTheme.ease(0.35), value: selected)
        .containerValue(\.justSelected, selected)
        .containerValue(\.justMenuOpen, menuOpen)
    }
}

// MARK: - Impostazioni

/// Riga con interruttore: quando si accende apre le sue scelte, unite come la tab bar.
public struct JustSettingRow: View {
    private let title: String
    private let subtitle: String?
    @Binding private var isOn: Bool
    private let options: [String]
    @Binding private var value: String

    public init(_ title: String, subtitle: String? = nil, isOn: Binding<Bool>, options: [String] = [], value: Binding<String> = .constant("")) {
        self.title = title
        self.subtitle = subtitle
        _isOn = isOn
        self.options = options
        _value = value
    }

    public var body: some View {
        VStack(spacing: 0) {
            Button { isOn.toggle() } label: {
                HStack(spacing: 12) {
                    VStack(alignment: .leading, spacing: 1) {
                        Text(title).font(JustTheme.font(16, .medium))
                        if let subtitle {
                            Text(subtitle).font(JustTheme.font(14)).foregroundStyle(JustTheme.muted)
                        }
                    }
                    .multilineTextAlignment(.leading)
                    Spacer(minLength: 0)
                    RoundedRectangle(cornerRadius: 17, style: .circular)
                        .fill(isOn ? .white : JustTheme.active)
                        .frame(width: 54, height: 34)
                        .overlay(alignment: isOn ? .trailing : .leading) {
                            RoundedRectangle(cornerRadius: isOn ? 13 : 9, style: .circular)
                                .fill(isOn ? .black : .white)
                                .frame(width: 26, height: 26)
                                .padding(4)
                        }
                }
                .padding(.horizontal, 18)
                .padding(.vertical, 14)
                .frame(minHeight: 68)
            }
            .buttonStyle(PressStyle())
            .accessibilityRepresentation { Toggle(title, isOn: $isOn) }

            if isOn && !options.isEmpty {
                HStack(spacing: 3) {
                    ForEach(options, id: \.self) { option in
                        let active = option == value
                        Button { value = option } label: {
                            Text(option)
                                .font(JustTheme.font(14, active ? .semibold : .regular))
                                .frame(maxWidth: .infinity, minHeight: 48)
                                .background(
                                    active ? JustTheme.active : JustTheme.piece,
                                    in: joinedShape(first: active || option == options.first, last: active || option == options.last, outer: 24)
                                )
                        }
                        .buttonStyle(PressStyle())
                        .accessibilityAddTraits(active ? .isSelected : [])
                    }
                }
                .padding(.horizontal, 8)
                .padding(.bottom, 8)
                .transition(.opacity.combined(with: .move(edge: .top)))
            }
        }
        .background(JustTheme.surface)
        .foregroundStyle(.white)
        .animation(JustTheme.ease(), value: isOn)
        .animation(JustTheme.ease(0.35), value: value)
    }
}

// MARK: - Caricamento

/// Righe finte mentre arrivano i dati: stessa forma di `JustList`.
public struct JustSkeletonList: View {
    private let rows: Int
    @State private var faded = false

    public init(rows: Int = 7) {
        self.rows = rows
    }

    public var body: some View {
        JustList {
            ForEach(0..<rows, id: \.self) { row in
                HStack(spacing: 12) {
                    Circle().frame(width: 38, height: 38)
                    VStack(alignment: .leading, spacing: 9) {
                        Capsule().frame(width: 110 + CGFloat(row * 37 % 70), height: 14)
                        Capsule().frame(width: 170 + CGFloat(row * 53 % 80), height: 11)
                    }
                    Spacer(minLength: 0)
                }
                .foregroundStyle(JustTheme.piece)
                .padding(14)
                .frame(minHeight: 64)
                .background(JustTheme.surface)
                .opacity(faded ? 0.45 : 1)
                .animation(.easeInOut(duration: 1.2).repeatForever().delay(Double(row) * 0.12), value: faded)
            }
        }
        .onAppear { faded = true }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("Caricamento")
    }
}
