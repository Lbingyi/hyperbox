//! The interface language: a QML singleton that offers the choices in Settings › Appearance and
//! hands a new one to the C++ translator (`language.cpp`), which stores it and has the running
//! engine take its text again. The stored choice is read again at the next start, before QML
//! loads (`hyperbox_app_install_translator`, called from `main.rs`).
//!
//! Everything lives in the fork's own files: upstream's QML needs no change beyond the one row in
//! `SettingsPages.qml` and the one property in `Main.qml`.

#[cxx_qt::bridge]
pub mod qobject {
    unsafe extern "C++" {
        include!("cxx-qt-lib/qstring.h");
        type QString = cxx_qt_lib::QString;
        include!("cxx-qt-lib/qqmlapplicationengine.h");
        type QQmlApplicationEngine = cxx_qt_lib::QQmlApplicationEngine;
        include!("language.h");
        /// Installs the translator for the stored choice; call before the engine loads a component.
        fn hyperbox_app_install_translator(settings_file: &QString);
        /// Applies `choice` now: stores it, installs or takes away the translator, retranslates.
        fn hyperbox_app_apply_language(choice: &QString);
        /// Whether this build embeds a catalog with anything in it.
        fn hyperbox_app_catalog_ready() -> bool;
        /// Remembers the engine, so a language switch can reach it.
        fn hyperbox_app_watch_engine(engine: Pin<&mut QQmlApplicationEngine>);
    }

    extern "RustQt" {
        #[qobject]
        #[qml_element]
        #[qml_singleton]
        /// false when the build carries no usable catalog: the language row then hides itself.
        #[qproperty(bool, ready, READ, CONSTANT)]
        type Language = super::LanguageRust;

        /// Switches the interface language to `choice` (`system`, `en`, `zh-Hans`).
        #[qinvokable]
        #[cxx_name = "setLanguage"]
        fn set_language(self: &Language, choice: &QString);
    }
}

use std::pin::Pin;

use cxx_qt_lib::{QQmlApplicationEngine, QString};

pub struct LanguageRust {
    ready: bool,
}

impl Default for LanguageRust {
    fn default() -> Self {
        Self {
            ready: qobject::hyperbox_app_catalog_ready(),
        }
    }
}

impl qobject::Language {
    fn set_language(&self, choice: &QString) {
        qobject::hyperbox_app_apply_language(choice);
    }
}

/// Installs the translator for the stored language. Call once the QGuiApplication exists and
/// before the engine loads `Main.qml`.
pub fn install() {
    let path = hyperbox_core::profile::settings_file();
    qobject::hyperbox_app_install_translator(&QString::from(path.to_string_lossy().as_ref()));
}

/// Remembers `engine` for a later language switch. Call once the engine exists.
pub fn watch(engine: Pin<&mut QQmlApplicationEngine>) {
    qobject::hyperbox_app_watch_engine(engine);
}
