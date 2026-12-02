import SwiftUI

/// Colori e movimento di just UI per telefono: gli stessi valori di mobile.css.
public enum JustTheme {
    public static let screen = Color(red: 12 / 255, green: 12 / 255, blue: 15 / 255)
    public static let surface = Color(red: 26 / 255, green: 26 / 255, blue: 31 / 255)
    public static let piece = Color(red: 38 / 255, green: 38 / 255, blue: 44 / 255)
    public static let active = Color(red: 74 / 255, green: 74 / 255, blue: 83 / 255)
    public static let toast = Color(red: 32 / 255, green: 32 / 255, blue: 38 / 255)
    public static let muted = Color.white.opacity(0.65)
    public static let line = Color.white.opacity(0.1)
    public static let danger = Color(red: 1, green: 143 / 255, blue: 143 / 255)
    public static let recording = Color(red: 1, green: 107 / 255, blue: 107 / 255)
    public static let onDanger = Color(red: 42 / 255, green: 0, blue: 0)

    /// Il movimento di tutta la libreria
    public static func ease(_ duration: Double = 0.45) -> Animation {
        .timingCurve(0.16, 1, 0.3, 1, duration: duration)
    }

    /// Google Sans Flex se l'app lo include, altrimenti il font di sistema
    public static func font(_ size: CGFloat, _ weight: Font.Weight = .regular) -> Font {
        hasBrandFont ? .custom("Google Sans Flex", size: size, relativeTo: .body).weight(weight) : .system(size: size, weight: weight)
    }

    private static let hasBrandFont = UIFont(name: "Google Sans Flex", size: 12) != nil
}

/// Un'azione con icona (nome di SF Symbols): barre, selezione, menu e tasto che si apre.
public struct JustAction: Identifiable {
    public let icon: String
    public let label: String
    public let danger: Bool
    public let action: () -> Void
    public var id: String { label }

    public init(_ label: String, icon: String, danger: Bool = false, action: @escaping () -> Void) {
        self.label = label
        self.icon = icon
        self.danger = danger
        self.action = action
    }
}

/// Angoli di un pezzo in un gruppo orizzontale: grandi ai lati, piccoli in mezzo.
func joinedShape(first: Bool, last: Bool, outer: CGFloat = 28, inner: CGFloat = 8) -> UnevenRoundedRectangle {
    let left = first ? outer : inner
    let right = last ? outer : inner
    return UnevenRoundedRectangle(
        topLeadingRadius: left, bottomLeadingRadius: left,
        bottomTrailingRadius: right, topTrailingRadius: right, style: .circular
    )
}

/// Il tasto che si schiaccia appena quando lo si tocca.
struct PressStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .contentShape(.rect)
            .scaleEffect(configuration.isPressed ? 0.97 : 1)
            .animation(JustTheme.ease(0.25), value: configuration.isPressed)
    }
}

extension View {
    /// Superficie con il bordo sottile delle barre
    func justFrame(_ radius: CGFloat = 35, fill: Color = JustTheme.surface) -> some View {
        background(fill, in: .rect(cornerRadius: radius, style: .circular))
            .overlay(RoundedRectangle(cornerRadius: radius, style: .circular).strokeBorder(JustTheme.line, lineWidth: 1))
    }
}
