plugins {
    id("com.android.library") version "9.3.0" apply false
    id("com.android.application") version "9.3.0" apply false
    id("org.jetbrains.kotlin.plugin.compose") version "2.4.10" apply false
}

// Allinea qualche dipendenza transitiva alle versioni usate in sviluppo.
// Vale solo per la build di questa cartella: non finisce nel pacchetto pubblicato.
subprojects {
    configurations.configureEach {
        resolutionStrategy.eachDependency {
            when {
                requested.group == "androidx.core" && requested.name in setOf("core", "core-ktx") ->
                    useVersion("1.19.0")
                requested.group == "androidx.lifecycle" && requested.name == "lifecycle-runtime-compose" ->
                    useVersion("2.11.0")
                requested.group == "com.google.guava" && requested.name == "listenablefuture" ->
                    useVersion("9999.0-empty-to-avoid-conflict-with-guava")
            }
        }
    }
}
