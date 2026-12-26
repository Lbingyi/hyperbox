# Fonts

Geist and Geist Mono, the faces of the Hyperbox UI design system, at the weights the tokens use
(400, 500, 600). From the official release `vercel/geist-font` v1.9.2
(https://github.com/vercel/geist-font/releases/tag/v1.9.2), unchanged. License: SIL Open Font
License 1.1, in `OFL.txt`.

Noto Sans SC (Regular, Medium, SemiBold) is this fork's Chinese face. It comes from the Noto Sans SC
2.004 release (https://github.com/notofonts/noto-cjk), instanced at the three weights the UI uses
and subset to the GB2312 hanzi plus every character the Chinese catalog and the Latin interface
need, so a Chinese letter, folder name or subject renders too. It is drawn only for Han characters
Geist has no glyph for: `hyperbox_register_fonts()` makes it the application fallback for
`QChar::Script_Han` (Qt 6.8 and later). License: SIL Open Font License 1.1, in `NotoSansSC-OFL.txt`.

`build.rs` puts every `.ttf` here into the `Hyperbox.Ui` resources; `hyperbox_ui::register_fonts()`
adds them to Qt's font database. The Hyperbox UI design-system artifact loads the same fonts with `@font-face`, so both sides
use one font.
