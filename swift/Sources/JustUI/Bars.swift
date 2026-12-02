import SwiftUI

// MARK: - Schermata

/// Tiene insieme app bar, contenuto che scorre, barra in basso e quello che ci galleggia sopra.
public struct JustScreen<Header: View, Content: View, Floating: View, Footer: View>: View {
    private let header: (Bool) -> Header
    private let content: Content
    private let floating: Floating
    private let footer: Footer
    @State private var scrolled = false

    /// - Parameter header: riceve true quando il contenuto è stato fatto scorrere
    public init(
        @ViewBuilder header: @escaping (Bool) -> Header,
        @ViewBuilder content: () -> Content,
        @ViewBuilder floating: () -> Floating = { EmptyView() },
        @ViewBuilder footer: () -> Footer
    ) {
        self.header = header
        self.content = content()
        self.floating = floating()
        self.footer = footer()
    }

    public var body: some View {
        ScrollView {
            content
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(14)
        }
        .scrollIndicators(.hidden)
        .scrollDismissesKeyboard(.interactively)
        .onScrollGeometryChange(for: Bool.self) { $0.contentOffset.y + $0.contentInsets.top > 24 } action: { _, now in
            scrolled = now
        }
        .safeAreaInset(edge: .top, spacing: 0) {
            header(scrolled)
                .padding(.horizontal, 14)
                .padding(.bottom, 8)
                .background {
                    LinearGradient(stops: [.init(color: JustTheme.screen, location: 0.6), .init(color: .clear, location: 1)], startPoint: .top, endPoint: .bottom)
                        .ignoresSafeArea()
                }
        }
        .safeAreaInset(edge: .bottom, spacing: 0) {
            VStack(spacing: 0) {
                floating
                    .padding(.horizontal, 14)
                footer
                    .padding(.horizontal, 14)
                    .padding(.top, 14)
                    .padding(.bottom, 12)
                    .frame(maxWidth: .infinity)
                    .background {
                        LinearGradient(stops: [.init(color: .clear, location: 0), .init(color: JustTheme.screen, location: 0.4)], startPoint: .top, endPoint: .bottom)
                            .ignoresSafeArea()
                            .allowsHitTesting(false)
                    }
            }
        }
        .background(JustTheme.screen.ignoresSafeArea())
        .foregroundStyle(.white)
        .environment(\.colorScheme, .dark)
    }
}

// MARK: - App bar

/// Titolo grande e libero che, scorrendo, si chiude in una cornice come quella della tab bar.
public struct JustAppBar: View {
    private let title: String
    private let subtitle: String?
    private let initial: String
    private let framed: Bool
    private let actions: [JustAction]
    private let onProfile: (() -> Void)?
    private let onBack: (() -> Void)?

    /// - Parameters:
    ///   - subtitle: si vede solo in cornice
    ///   - initial: l'iniziale del profilo, a sinistra nella cornice
    ///   - onBack: freccia indietro al posto del profilo, la barra resta sempre in cornice
    public init(
        _ title: String, subtitle: String? = nil, initial: String = "", framed: Bool = false,
        actions: [JustAction] = [], onProfile: (() -> Void)? = nil, onBack: (() -> Void)? = nil
    ) {
        self.title = title
        self.subtitle = subtitle
        self.initial = initial
        self.framed = framed
        self.actions = actions
        self.onProfile = onProfile
        self.onBack = onBack
    }

    private var closed: Bool { framed || onBack != nil }
    private var actionsWidth: CGFloat { actions.isEmpty ? 0 : max(70, CGFloat(actions.count) * 55 + 13) }

    public var body: some View {
        GeometryReader { geo in
            let titleRoom = geo.size.width - actionsWidth - (closed ? 92 : 16)
            ZStack(alignment: .topLeading) {
                HStack(spacing: 0) {
                    Spacer(minLength: 0)
                    Color.clear
                        .frame(width: closed ? geo.size.width : actionsWidth, height: 70)
                        .justFrame()
                        .opacity(closed || !actions.isEmpty ? 1 : 0)
                }

                Button { (onBack ?? onProfile)?() } label: {
                    Group {
                        if onBack == nil { Text(initial) } else { Image(systemName: "chevron.left") }
                    }
                    .font(JustTheme.font(19, .semibold))
                    .frame(width: 56, height: 56)
                    .background(JustTheme.active, in: .circle)
                }
                .buttonStyle(PressStyle())
                .accessibilityLabel(onBack == nil ? "Profilo" : "Indietro")
                .scaleEffect(closed ? 1 : 0.5)
                .opacity(closed ? 1 : 0)
                .disabled(!closed)
                .padding(7)

                Text(title)
                    .font(JustTheme.font(38, .bold))
                    .tracking(-1.1)
                    .lineLimit(1)
                    .frame(width: max(0, titleRoom * (closed ? 2 : 1)), height: 70, alignment: .leading)
                    .scaleEffect(closed ? 0.5 : 1, anchor: .leading)
                    .offset(x: closed ? 76 : 8, y: closed && subtitle != nil ? -10 : 0)
                    .accessibilityAddTraits(.isHeader)
                    .allowsHitTesting(false)

                if let subtitle {
                    Text(subtitle)
                        .font(JustTheme.font(14))
                        .foregroundStyle(JustTheme.muted)
                        .lineLimit(1)
                        .offset(x: 76, y: 37)
                        .opacity(closed ? 1 : 0)
                        .allowsHitTesting(false)
                }

                HStack(spacing: 3) {
                    Spacer(minLength: 0)
                    ForEach(actions) { item in
                        Button(action: item.action) {
                            Image(systemName: item.icon)
                                .font(.system(size: 18, weight: .medium))
                                .frame(width: actions.count == 1 ? 56 : 52, height: 56)
                                .background(JustTheme.piece, in: joinedShape(first: item.id == actions.first?.id, last: item.id == actions.last?.id))
                        }
                        .buttonStyle(PressStyle())
                        .accessibilityLabel(item.label)
                    }
                }
                .padding(7)
            }
        }
        .frame(height: 70)
        .foregroundStyle(.white)
        .animation(JustTheme.ease(0.5), value: closed)
    }
}

// MARK: - Tab bar

public struct JustTab<ID: Hashable>: Identifiable {
    public let id: ID
    public let label: String
    public let icon: String
    public let badge: Int

    public init(_ id: ID, label: String, icon: String, badge: Int = 0) {
        self.id = id
        self.label = label
        self.icon = icon
        self.badge = badge
    }
}

/// Schede in una cornice e ricerca in un cerchio staccato. La stessa barra diventa campo di ricerca o barra di selezione.
public struct JustTabBar<ID: Hashable>: View {
    private let tabs: [JustTab<ID>]
    @Binding private var selection: ID
    @Binding private var searching: Bool
    @Binding private var query: String
    private let placeholder: String
    private let selectedCount: Int
    private let selectionActions: [JustAction]
    private let onCancelSelection: () -> Void

    @State private var lastCount = 1
    @FocusState private var focused: Bool

    /// - Parameter selectedCount: sopra lo zero le schede lasciano il posto alle azioni
    public init(
        _ tabs: [JustTab<ID>], selection: Binding<ID>,
        searching: Binding<Bool>, query: Binding<String>, placeholder: String = "Cerca",
        selectedCount: Int = 0, selectionActions: [JustAction] = [], onCancelSelection: @escaping () -> Void = {}
    ) {
        self.tabs = tabs
        _selection = selection
        _searching = searching
        _query = query
        self.placeholder = placeholder
        self.selectedCount = selectedCount
        self.selectionActions = selectionActions
        self.onCancelSelection = onCancelSelection
    }

    private var selecting: Bool { selectedCount > 0 }

    public var body: some View {
        GeometryReader { geo in
            let wide = max(70, geo.size.width - 78)
            HStack(spacing: 8) {
                ZStack(alignment: .leading) {
                    tabRow(width: wide - 12)
                        .opacity(selecting ? 0 : 1)
                        .allowsHitTesting(!selecting)
                        .accessibilityHidden(selecting)
                    selectionRow
                        .opacity(selecting ? 1 : 0)
                        .offset(y: selecting ? 0 : 12)
                        .allowsHitTesting(selecting)
                        .accessibilityHidden(!selecting)
                }
                .padding(7)
                .frame(width: searching ? 70 : wide, height: 70, alignment: .leading)
                .justFrame()
                .clipShape(.rect(cornerRadius: 35, style: .circular))

                searchPill
                    .frame(width: searching ? wide : 70, height: 70, alignment: .leading)
                    .justFrame()
                    .clipShape(.rect(cornerRadius: 35, style: .circular))
            }
        }
        .frame(height: 70)
        .foregroundStyle(.white)
        .animation(JustTheme.ease(0.5), value: searching)
        .animation(JustTheme.ease(0.4), value: selecting)
        .animation(JustTheme.ease(0.35), value: selection)
        .onChange(of: searching) { _, open in focused = open }
        .onChange(of: selectedCount) { _, count in
            if count > 0 { lastCount = count }
        }
    }

    private func tabRow(width: CGFloat) -> some View {
        let spacing: CGFloat = searching ? 0 : 3
        let share = (width - 2 - 3 * CGFloat(tabs.count - 1)) / CGFloat(max(1, tabs.count))
        let current = tabs.firstIndex { $0.id == selection } ?? 0
        return HStack(spacing: spacing) {
            ForEach(tabs) { tab in
                let index = tabs.firstIndex { $0.id == tab.id } ?? 0
                let active = index == current
                Button {
                    if searching { searching = false } else { selection = tab.id }
                } label: {
                    Image(systemName: tab.icon)
                        .font(.system(size: 20, weight: .medium))
                        .overlay(alignment: .topTrailing) {
                            if tab.badge > 0 && !searching {
                                Text(tab.badge, format: .number)
                                    .font(JustTheme.font(12, .semibold))
                                    .foregroundStyle(.black)
                                    .padding(.horizontal, 5)
                                    .frame(minWidth: 18, minHeight: 18)
                                    .background(.white, in: .capsule)
                                    .offset(x: 12, y: -8)
                            }
                        }
                        .frame(width: searching ? (active ? 56 : 0) : max(0, share), height: 56)
                        .background(active ? JustTheme.active : JustTheme.piece, in: tabShape(index, current: current))
                        .opacity(searching && !active ? 0 : 1)
                }
                .buttonStyle(PressStyle())
                .foregroundStyle(active ? .white : .white.opacity(0.75))
                .accessibilityLabel(searching && active ? "Torna a \(tab.label)" : tab.label)
                .accessibilityHidden(searching && !active)
                .accessibilityAddTraits(active ? .isSelected : [])
            }
        }
    }

    /// Pillola la scheda attiva, 16 sul lato che la tocca, 28 ai bordi, 8 in mezzo
    private func tabShape(_ index: Int, current: Int) -> UnevenRoundedRectangle {
        let left: CGFloat = index == current || index == 0 ? 28 : index == current + 1 ? 16 : 8
        let right: CGFloat = index == current || index == tabs.count - 1 ? 28 : index == current - 1 ? 16 : 8
        return UnevenRoundedRectangle(topLeadingRadius: left, bottomLeadingRadius: left, bottomTrailingRadius: right, topTrailingRadius: right, style: .circular)
    }

    private var selectionRow: some View {
        let count = selecting ? selectedCount : lastCount
        return HStack(spacing: 3) {
            Text(count == 1 ? "1 scelta" : "\(count) scelte")
                .font(JustTheme.font(16, .semibold))
                .lineLimit(1)
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                .background(JustTheme.active, in: .rect(cornerRadius: 28, style: .circular))
            ForEach(selectionActions) { item in
                Button(action: item.action) {
                    Image(systemName: item.icon)
                        .font(.system(size: 19, weight: .medium))
                        .frame(width: 58, height: 56)
                        .background(JustTheme.piece, in: UnevenRoundedRectangle(
                            topLeadingRadius: item.id == selectionActions.first?.id ? 16 : 8,
                            bottomLeadingRadius: item.id == selectionActions.first?.id ? 16 : 8,
                            bottomTrailingRadius: item.id == selectionActions.last?.id ? 28 : 8,
                            topTrailingRadius: item.id == selectionActions.last?.id ? 28 : 8, style: .circular
                        ))
                }
                .buttonStyle(PressStyle())
                .foregroundStyle(item.danger ? JustTheme.danger : .white)
                .accessibilityLabel(item.label)
            }
        }
    }

    private var searchPill: some View {
        HStack(spacing: 0) {
            Button {
                if selecting { onCancelSelection() } else if searching { focused = true } else { searching = true }
            } label: {
                ZStack {
                    Image(systemName: "magnifyingglass")
                        .opacity(selecting ? 0 : 1)
                        .rotationEffect(.degrees(selecting ? 90 : 0))
                    Image(systemName: "xmark")
                        .opacity(selecting ? 1 : 0)
                        .rotationEffect(.degrees(selecting ? 0 : -90))
                }
                .font(.system(size: 20, weight: .medium))
                .frame(width: searching ? 58 : 70, height: 70)
            }
            .buttonStyle(PressStyle())
            .accessibilityLabel(selecting ? "Annulla selezione" : "Cerca")

            if searching {
                TextField("", text: $query, prompt: Text(placeholder).foregroundStyle(.white.opacity(0.6)))
                    .font(JustTheme.font(16))
                    .focused($focused)
                    .submitLabel(.search)
                    .tint(.white)
                    .accessibilityLabel(placeholder)
                Button {
                    if query.isEmpty { searching = false } else { query = "" }
                } label: {
                    Image(systemName: "xmark")
                        .font(.system(size: 16, weight: .medium))
                        .foregroundStyle(JustTheme.muted)
                        .frame(width: 56, height: 70)
                }
                .buttonStyle(PressStyle())
                .accessibilityLabel(query.isEmpty ? "Chiudi ricerca" : "Cancella testo")
            }
        }
    }
}
