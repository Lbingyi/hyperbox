#include "language.h"

#include <QtCore/QCoreApplication>
#include <QtCore/QEvent>
#include <QtCore/QFile>
#include <QtCore/QHash>
#include <QtCore/QJsonDocument>
#include <QtCore/QJsonObject>
#include <QtCore/QLocale>
#include <QtCore/QMetaObject>
#include <QtCore/QSettings>
#include <QtCore/QString>
#include <QtCore/QTranslator>
#include <QtCore/QtGlobal>
#include <QtQml/QQmlApplicationEngine>

#include <utility>

namespace {

/// Serves the catalog the build embeds (i18n/zh-Hans.json, under this module's resource prefix).
/// Qt asks every installed translator before it falls back to the source text, so this one answers
/// what the catalog holds and nothing else: a string the fork has not translated, a dialog Qt draws
/// itself, and a computed qsTr argument all stay English. A new upstream string therefore needs no
/// fork-side change to keep rendering.
class HyperboxTranslator final : public QTranslator {
public:
    explicit HyperboxTranslator(QHash<QString, QString> table) : table(std::move(table)) {}

    // A translator that never loaded a .qm reports isEmpty(), and QCoreApplication then walks past it
    // without asking. This class answers translate(), so it is never empty.
    [[nodiscard]] bool isEmpty() const override { return false; }

    [[nodiscard]] QString translate(const char *context, const char *source, const char *,
                                    int n) const override {
        Q_UNUSED(context);
        QString text = table.value(QString::fromUtf8(source));
        // Chinese has one plural form, so the catalog writes %n wherever the English source picks
        // between one and many, and this fills the number in. Qt's own substitution then has nothing
        // left to do, and %1 stays untouched for the caller's .arg().
        if (n != -1) text.replace(QLatin1String("%n"), QString::number(n));
        return text;
    }

private:
    QHash<QString, QString> table;
};

QTranslator *translator = nullptr;
QQmlApplicationEngine *engine = nullptr;
QString settings_path; // Where the language choice lives, from the start that installed the translator.
QHash<QString, QString> catalog; // Read once: it is in the binary, and a start picks one language.
bool catalog_read = false;

/// One pass over the embedded JSON: a flat map of English source text to Chinese. An empty value
/// is the mark extract.mjs leaves for "not translated yet", and it stays out of the map: the lookup
/// finds nothing and Qt shows the English source.
void readCatalog() {
    if (catalog_read) return;
    catalog_read = true;
    QFile file(QStringLiteral(":/qt/qml/Hyperbox/i18n/zh-Hans.json"));
    if (!file.open(QIODevice::ReadOnly)) {
        qWarning("the Chinese catalog is not in this build: %s", qPrintable(file.errorString()));
        return;
    }
    QJsonParseError error{};
    const QJsonDocument document = QJsonDocument::fromJson(file.readAll(), &error);
    if (document.isNull()) {
        qWarning("the Chinese catalog did not parse at byte %d: %s", error.offset,
                 qPrintable(error.errorString()));
        return;
    }
    const QJsonObject entries = document.object();
    catalog.reserve(entries.size());
    for (auto it = entries.constBegin(); it != entries.constEnd(); ++it) {
        const QString text = it.value().toString();
        if (text.isEmpty()) continue;
        catalog.insert(it.key(), text);
    }
}

/// Whether a stored choice asks for Chinese. "system" follows the desktop: any preferred UI language
/// that starts with zh counts, so a Chinese second choice is an answer too.
bool wantsChinese(const QString &choice) {
    if (choice == "zh-Hans" || choice == "zh-CN" || choice == "zh") return true;
    if (!choice.isEmpty() && choice != "system") return false;
    for (const QString &tag : QLocale::system().uiLanguages()) {
        if (tag.startsWith("zh", Qt::CaseInsensitive)) return true;
    }
    return false;
}

/// Installs or takes away the translator for `choice`, keeps the choice in the settings file, and
/// asks the running engine to re-evaluate the bindings that read qsTr. Deferred to the next turn of
/// the event loop: the handler that asked for it is still on the stack.
void apply(const QString &choice) {
    if (!settings_path.isEmpty()) {
        QSettings settings(settings_path, QSettings::IniFormat);
        settings.setValue("appearance/language", choice);
        settings.sync();
    }
    auto *app = QCoreApplication::instance();
    if (!app) return;
    const bool chinese = wantsChinese(choice) && !catalog.isEmpty();
    if (chinese && !translator) {
        translator = new HyperboxTranslator(catalog);
        app->installTranslator(translator);
    } else if (!chinese && translator) {
        app->removeTranslator(translator);
        translator->deleteLater();
        translator = nullptr;
    }
    if (engine) {
        QMetaObject::invokeMethod(engine, [engine = engine] {
            if (engine) engine->retranslate();
        }, Qt::QueuedConnection);
    }
}

} // namespace

void hyperbox_app_install_translator(const QString &settings_file) {
    settings_path = settings_file;
    if (translator || !QCoreApplication::instance()) return;
    if (catalog.isEmpty()) readCatalog();
    if (catalog.isEmpty()) return; // Nothing in the build: leave the English source standing.
    QSettings settings(settings_path, QSettings::IniFormat);
    const QString choice = settings.value("appearance/language", "system").toString();
    if (!wantsChinese(choice)) return;
    translator = new HyperboxTranslator(catalog);
    QCoreApplication::instance()->installTranslator(translator);
}

void hyperbox_app_apply_language(const QString &choice) { apply(choice); }

bool hyperbox_app_catalog_ready() {
    if (catalog.isEmpty()) readCatalog();
    return !catalog.isEmpty();
}

void hyperbox_app_watch_engine(QQmlApplicationEngine &target) { engine = &target; }
