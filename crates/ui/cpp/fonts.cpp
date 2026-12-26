#include "fonts.h"

#include <QtCore/QDirIterator>
#include <QtCore/QStringList>
#include <QtCore/QtGlobal>
#include <QtGui/QFontDatabase>

void hyperbox_register_fonts()
{
    QStringList families;
    QDirIterator it(QStringLiteral(":/"), { QStringLiteral("*.ttf") }, QDir::Files,
                    QDirIterator::Subdirectories);
    while (it.hasNext()) {
        const int id = QFontDatabase::addApplicationFont(it.next());
        if (id >= 0) {
            families.append(QFontDatabase::applicationFontFamilies(id));
        }
    }

    // The interface face is Geist, which has no Chinese glyphs. Noto Sans SC ships with the app
    // and fills in for every Han character Geist cannot draw, at the same weight when it has one.
#if QT_VERSION >= QT_VERSION_CHECK(6, 8, 0)
    if (families.contains(QStringLiteral("Noto Sans SC"))) {
        QFontDatabase::addApplicationFallbackFontFamily(QChar::Script_Han,
                                                        QStringLiteral("Noto Sans SC"));
    }
#endif
}
