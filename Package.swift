// swift-tools-version: 6.0
import PackageDescription

// Sta nella radice perché Xcode aggiunge un pacchetto solo da lì
let package = Package(
    name: "JustUI",
    platforms: [.iOS(.v18)],
    products: [.library(name: "JustUI", targets: ["JustUI"])],
    targets: [.target(name: "JustUI", path: "swift/Sources/JustUI")]
)
