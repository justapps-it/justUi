import SwiftUI

// MARK: - Tasto che si apre

/// Il tasto tondo in basso a destra: un tocco apre le sue azioni, unite in colonna.
public struct JustFab: View {
    private let actions: [JustAction]
    private let label: String
    @State private var open = false

    public init(_ actions: [JustAction], label: String = "Aggiungi") {
        self.actions = actions
        self.label = label
    }

    public var body: some View {
        VStack(alignment: .trailing, spacing: 8) {
            if open {
                VStack(spacing: 3) {
                    ForEach(actions) { item in
                        let top: CGFloat = item.id == actions.first?.id ? 28 : 8
                        let bottom: CGFloat = item.id == actions.last?.id ? 28 : 8
                        Button {
                            open = false
                            item.action()
                        } label: {
                            HStack(spacing: 12) {
                                Image(systemName: item.icon).frame(width: 22)
                                Text(item.label)
                                Spacer(minLength: 0)
                            }
                            .font(JustTheme.font(16))
                            .padding(.horizontal, 20)
                            .frame(width: 180, height: 56)
                            .background(JustTheme.piece, in: UnevenRoundedRectangle(topLeadingRadius: top, bottomLeadingRadius: bottom, bottomTrailingRadius: bottom, topTrailingRadius: top, style: .circular))
                        }
                        .buttonStyle(PressStyle())
                        .foregroundStyle(item.danger ? JustTheme.danger : .white)
                    }
                }
                .transition(.scale(scale: 0.6, anchor: .bottomTrailing).combined(with: .opacity))
            }
            Button { open.toggle() } label: {
                Image(systemName: "plus")
                    .font(.system(size: 24, weight: .medium))
                    .rotationEffect(.degrees(open ? 45 : 0))
                    .foregroundStyle(.black)
                    .frame(width: 68, height: 68)
                    .background(.white, in: .rect(cornerRadius: open ? 34 : 24, style: .circular))
            }
            .buttonStyle(PressStyle())
            .accessibilityLabel(label)
        }
        .frame(maxWidth: .infinity, alignment: .trailing)
        .animation(JustTheme.ease(), value: open)
    }
}

// MARK: - Barra messaggi

/// Campo, allegati e registrazione nella stessa barra: il tasto tondo cambia fra microfono, invio e stop.
public struct JustMessageBar: View {
    private let placeholder: String
    private let attachments: [JustAction]
    private let level: CGFloat?
    private let onSend: (String) -> Void
    private let onRecordStart: (() -> Void)?
    private let onRecordEnd: ((_ seconds: Int, _ cancelled: Bool) -> Void)?

    @State private var text = ""
    @State private var attaching = false
    @State private var started: Date?
    @FocusState private var focused: Bool

    /// - Parameters:
    ///   - attachments: le voci che il + apre sopra al campo
    ///   - level: volume da 0 a 1 mentre si registra; senza, l'onda si muove da sola
    ///   - onRecordEnd: con questa compare il microfono. La registrazione la fa l'app
    public init(
        placeholder: String = "Messaggio", attachments: [JustAction] = [], level: CGFloat? = nil,
        onSend: @escaping (String) -> Void, onRecordStart: (() -> Void)? = nil,
        onRecordEnd: ((_ seconds: Int, _ cancelled: Bool) -> Void)? = nil
    ) {
        self.placeholder = placeholder
        self.attachments = attachments
        self.level = level
        self.onSend = onSend
        self.onRecordStart = onRecordStart
        self.onRecordEnd = onRecordEnd
    }

    private var message: String { text.trimmingCharacters(in: .whitespacesAndNewlines) }
    private var showSend: Bool { !message.isEmpty || onRecordEnd == nil }

    public var body: some View {
        HStack(alignment: .bottom, spacing: 8) {
            VStack(spacing: 5) {
                if attaching {
                    HStack(spacing: 3) {
                        ForEach(attachments) { item in
                            attachment(item)
                        }
                    }
                    .transition(.opacity.combined(with: .move(edge: .bottom)))
                }
                line
            }
            .padding(6)
            .justFrame(32)
            .clipShape(.rect(cornerRadius: 32, style: .circular))

            Button(action: onMain) {
                Image(systemName: started != nil ? "stop.fill" : showSend ? "arrow.up" : "mic")
                    .font(.system(size: 20, weight: .semibold))
                    .contentTransition(.symbolEffect(.replace))
                    .foregroundStyle(.black)
                    .frame(width: 64, height: 64)
                    .background(started != nil ? JustTheme.recording : .white, in: .rect(cornerRadius: started != nil ? 24 : 32, style: .circular))
            }
            .buttonStyle(PressStyle())
            .accessibilityLabel(started != nil ? "Ferma e invia" : showSend ? "Invia" : "Registra")
        }
        .foregroundStyle(.white)
        .animation(JustTheme.ease(), value: attaching)
        .animation(JustTheme.ease(0.4), value: started)
        .animation(JustTheme.ease(0.35), value: showSend)
    }

    private func attachment(_ item: JustAction) -> some View {
        let first = item.id == attachments.first?.id
        let last = item.id == attachments.last?.id
        return Button {
            attaching = false
            item.action()
        } label: {
            VStack(spacing: 6) {
                Image(systemName: item.icon).font(.system(size: 20, weight: .medium))
                Text(item.label).font(JustTheme.font(13))
            }
            .frame(maxWidth: .infinity, minHeight: 84)
            .background(JustTheme.piece, in: UnevenRoundedRectangle(
                topLeadingRadius: first ? 26 : 8, bottomLeadingRadius: first ? 16 : 8,
                bottomTrailingRadius: last ? 16 : 8, topTrailingRadius: last ? 26 : 8, style: .circular
            ))
        }
        .buttonStyle(PressStyle())
    }

    @ViewBuilder private var line: some View {
        if let started {
            HStack(spacing: 12) {
                Circle().fill(JustTheme.recording).frame(width: 10, height: 10)
                Text(started, style: .timer).font(JustTheme.font(16)).monospacedDigit().frame(width: 48, alignment: .leading)
                RecordingBars(level: level)
                Button {
                    self.started = nil
                    onRecordEnd?(seconds(since: started), true)
                } label: {
                    Image(systemName: "xmark").frame(width: 32, height: 52)
                }
                .buttonStyle(PressStyle())
                .accessibilityLabel("Annulla registrazione")
            }
            .padding(.horizontal, 10)
            .frame(height: 52)
            .transition(.opacity)
        } else {
            HStack(spacing: 10) {
                if !attachments.isEmpty {
                    Button { attaching.toggle() } label: {
                        Image(systemName: "plus")
                            .font(.system(size: 20, weight: .medium))
                            .rotationEffect(.degrees(attaching ? 45 : 0))
                            .frame(width: 52, height: 52)
                            .background(JustTheme.piece, in: .circle)
                    }
                    .buttonStyle(PressStyle())
                    .accessibilityLabel("Allega")
                }
                TextField("", text: $text, prompt: Text(placeholder).foregroundStyle(.white.opacity(0.6)))
                    .font(JustTheme.font(16))
                    .focused($focused)
                    .submitLabel(.send)
                    .onSubmit(send)
                    .tint(.white)
                    .frame(height: 52)
                    .padding(.leading, attachments.isEmpty ? 16 : 0)
                    .accessibilityLabel(placeholder)
            }
            .transition(.opacity)
        }
    }

    private func seconds(since start: Date) -> Int { max(1, Int(Date.now.timeIntervalSince(start))) }

    private func send() {
        guard !message.isEmpty else { return }
        onSend(message)
        text = ""
        attaching = false
        focused = true
    }

    private func onMain() {
        if let started {
            self.started = nil
            onRecordEnd?(seconds(since: started), false)
        } else if showSend {
            send()
        } else {
            attaching = false
            started = .now
            onRecordStart?()
        }
    }
}

private struct RecordingBars: View {
    let level: CGFloat?
    @State private var bars = Array(repeating: CGFloat(6), count: 40)

    var body: some View {
        HStack(spacing: 3) {
            ForEach(bars.indices, id: \.self) { i in
                Capsule().frame(width: 3, height: bars[i])
            }
        }
        .frame(minWidth: 0, maxWidth: .infinity, minHeight: 30, maxHeight: 30, alignment: .trailing)
        .clipped()
        .accessibilityHidden(true)
        .task {
            while !Task.isCancelled {
                try? await Task.sleep(for: .milliseconds(125))
                bars.removeFirst()
                bars.append(4 + (level ?? .random(in: 0...1)) * 24)
            }
        }
    }
}

// MARK: - Avviso con annulla

public struct JustToastData: Identifiable, Equatable {
    public let id = UUID()
    public let text: String
    public let undo: (() -> Void)?

    public init(_ text: String, undo: (() -> Void)? = nil) {
        self.text = text
        self.undo = undo
    }

    public static func == (a: Self, b: Self) -> Bool { a.id == b.id }
}

/// Avviso con il tasto Annulla e il tempo che resta, sopra la tab bar.
public struct JustUndoToast: View {
    @Binding private var data: JustToastData?
    private let duration: Double

    public init(_ data: Binding<JustToastData?>, duration: Double = 5) {
        _data = data
        self.duration = duration
    }

    public var body: some View {
        ZStack {
            if let data {
                ToastBody(toast: data, duration: duration) { self.data = nil }
                    .id(data.id)
                    .transition(.move(edge: .bottom).combined(with: .opacity))
            }
        }
        .animation(JustTheme.ease(0.5), value: data)
    }
}

private struct ToastBody: View {
    let toast: JustToastData
    let duration: Double
    let close: () -> Void
    @State private var spent = false

    var body: some View {
        HStack(spacing: 12) {
            Text(toast.text).font(JustTheme.font(15)).lineLimit(1)
            Spacer(minLength: 0)
            if let undo = toast.undo {
                Button {
                    undo()
                    close()
                } label: {
                    Text("Annulla")
                        .font(JustTheme.font(15, .semibold))
                        .padding(.horizontal, 20)
                        .frame(height: 48)
                        .background(JustTheme.active, in: .capsule)
                }
                .buttonStyle(PressStyle())
            }
        }
        .padding(.leading, 22)
        .padding(.trailing, 6)
        .frame(height: 60)
        .overlay(alignment: .bottomLeading) {
            Rectangle()
                .frame(height: 3)
                .scaleEffect(x: spent ? 0 : 1, anchor: .leading)
                .animation(.linear(duration: duration), value: spent)
        }
        .foregroundStyle(.white)
        .justFrame(30, fill: JustTheme.toast)
        .clipShape(.rect(cornerRadius: 30, style: .circular))
        .onAppear { spent = true }
        .task {
            try? await Task.sleep(for: .seconds(duration))
            if !Task.isCancelled { close() }
        }
    }
}

// MARK: - Conferma a scorrimento

/// Per le cose che non si annullano: si trascina fino in fondo.
public struct JustSlideConfirm: View {
    private let label: String
    private let doneLabel: String
    private let onConfirm: () -> Void
    @State private var drag: CGFloat = 0
    @State private var confirmed = false

    private static let knob: CGFloat = 72

    public init(_ label: String, doneLabel: String, onConfirm: @escaping () -> Void) {
        self.label = label
        self.doneLabel = doneLabel
        self.onConfirm = onConfirm
    }

    public var body: some View {
        GeometryReader { geo in
            let room = max(0, geo.size.width - 10 - Self.knob)
            ZStack(alignment: .leading) {
                Text(label)
                    .font(JustTheme.font(16))
                    .foregroundStyle(JustTheme.muted)
                    .frame(maxWidth: .infinity)
                    .padding(.leading, 66)
                    .opacity(confirmed ? 0 : 1 - drag / 160)
                ZStack {
                    if confirmed { Text(doneLabel).lineLimit(1) } else { Image(systemName: "chevron.right") }
                }
                .font(JustTheme.font(16, .semibold))
                .foregroundStyle(JustTheme.onDanger)
                .frame(width: Self.knob + (confirmed ? room : drag), height: 62)
                .background(JustTheme.danger, in: .rect(cornerRadius: 31, style: .circular))
                .padding(.horizontal, 5)
                .gesture(
                    DragGesture()
                        .onChanged { if !confirmed { drag = min(room, max(0, $0.translation.width)) } }
                        .onEnded { _ in
                            guard !confirmed else { return }
                            if Self.knob + drag > (room + Self.knob) * 0.85 { finish() } else { withAnimation(JustTheme.ease(0.5)) { drag = 0 } }
                        }
                )
            }
            .frame(maxHeight: .infinity)
        }
        .frame(height: 72)
        .justFrame(36)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(confirmed ? doneLabel : label)
        .accessibilityAddTraits(.isButton)
        .accessibilityAction { finish() }
        .sensoryFeedback(.success, trigger: confirmed) { _, now in now }
    }

    private func finish() {
        guard !confirmed else { return }
        withAnimation(JustTheme.ease(0.5)) { confirmed = true }
        Task {
            try? await Task.sleep(for: .seconds(0.7))
            onConfirm()
        }
    }
}
