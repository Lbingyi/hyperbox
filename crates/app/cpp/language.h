#pragma once

class QQmlApplicationEngine;
class QString;

/// The fork's own interface language: Simplified Chinese served from a JSON catalog the build
/// embeds (i18n/zh-Hans.json, written by tools/i18n/extract.mjs), not from a Qt Linguist file. Qt
/// asks an installed translator for every qsTr string and falls back to the source text when none
/// answers, so a string the fork has not translated shows in English, and a string upstream adds
/// after this fork was cut needs no fork-side change to keep rendering. Call before the engine
/// loads a component, so the first frame is already in the chosen language (main.rs).
///
/// Reads `appearance/language` from `settings_file` (system | zh-Hans | en) and installs the
/// translator when the choice asks for Chinese.
void hyperbox_app_install_translator(const QString &settings_file);

/// Switches the language while the app runs: stores `choice` in the settings file it was started
/// with, installs or takes away the translator, and has the running engine take its text again.
/// A switch from QML (the language row in Settings › Appearance) calls the Rust bridge, which
/// calls this. `choice` is system | zh-Hans | en.
void hyperbox_app_apply_language(const QString &choice);

/// Whether this build carries a catalog with anything in it. false hides the language choice: an
/// app that cannot answer its own question should not ask it.
bool hyperbox_app_catalog_ready();

/// Remembers the engine, so a language switch can reach it (apply_language retranslates it).
void hyperbox_app_watch_engine(QQmlApplicationEngine &engine);
