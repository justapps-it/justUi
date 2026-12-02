plugins {
    id("com.android.library")
    id("org.jetbrains.kotlin.plugin.compose")
    `maven-publish`
}

group = "it.justapps"
version = "0.1.0"

android {
    namespace = "it.justapps.ui"
    compileSdk = 37

    defaultConfig {
        minSdk = 26
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    buildFeatures {
        compose = true
    }
    publishing {
        singleVariant("release") {
            withSourcesJar()
        }
    }
}

dependencies {
    api("androidx.compose.foundation:foundation:1.12.0-beta01")
    api("androidx.compose.ui:ui:1.12.0-beta01")
    implementation("androidx.activity:activity-compose:1.13.0")
}

publishing {
    publications {
        register<MavenPublication>("release") {
            groupId = "it.justapps"
            artifactId = "justui"
            afterEvaluate { from(components["release"]) }
        }
    }
}
