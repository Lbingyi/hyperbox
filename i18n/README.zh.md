# 中文维护说明

这个分支在 [daedlock/hyperbox](https://github.com/daedlock/hyperbox) 上加了简体中文界面。英文源码和上游保持一致，
中文只落在四处：**翻译表**、**一个 Qt 翻译器**、**中文字体**、**中文文档**。上游更新时，只需重跑提取脚本、补翻新出现的字符串。

## 文件在哪

| 路径 | 作用 |
| --- | --- |
| `i18n/zh-Hans.json` | 翻译表：英文原文 → 简体中文，扁平 JSON。由脚本生成，不要手改格式。 |
| `i18n/catalog.json` | 提取报告：每条原文出现在哪些文件、多少处、是否复数（`%n`）。 |
| `i18n/STYLE.md` | 翻译约定：占位符、标点、空格、术语、语气。改词前先读。 |
| `tools/i18n/extract.mjs` | 提取 + 校验 + 合并，唯一需要手动运行的脚本。 |
| `crates/app/cpp/language.cpp` | Qt 侧：按原文查表的 `QTranslator`，读内嵌目录，切换语言并让引擎重译。 |
| `crates/app/cpp/language.h` | 上面四个 `hyperbox_app_*` 函数的声明。 |
| `crates/app/src/language.rs` | Rust ↔ C++ 桥，向 QML 暴露单例 `Language`（`setLanguage`、`ready`）。 |
| `crates/app/build.rs` | 把 `i18n/zh-Hans.json` 作为 Qt 资源打进 `:/qt/qml/Hyperbox/i18n/zh-Hans.json`。 |
| `crates/ui/fonts/NotoSansSC-*.ttf` | 中文字体（GB2312 子集，400/500/600 三个静态字重）。 |
| `crates/ui/cpp/fonts.cpp` | 注册字体，并把 Noto Sans SC 设为汉字的回退字体（Qt 6.8+）。 |
| `docs/zh/` | 中文 README 与用户指南。英文版仍是仓库根目录的 `README.md`、`docs/guide.md`。 |
| `i18n/drafts/`、`i18n/shards/` | 分批翻译的草稿和切分输入，留作审校记录；可删，删除不影响构建。 |

## 怎么工作

1. QML 里所有界面文字都是 `qsTr("...")` 字面量（当前 4567 处、3086 条唯一原文）。
2. `extract.mjs` 把字面量提取成 `i18n/zh-Hans.json`；构建时打进 Qt 资源。
3. 启动时 `hyperbox::language::install()` 读设置 `appearance/language`（默认 `system`）：
   `system` 时看 `QLocale::system().uiLanguages()` 是否有 `zh*`，有就安装翻译器；`en` 不安装；`zh-Hans` 一定安装。
4. `HyperboxTranslator` 按英文原文查表。查不到就返回原文，所以上游新增或改动的字符串会原样显示英文，不会崩、不会空白。
5. 含 `%n` 的条目由这个翻译器用实际数字替换（中文只有一种复数形式）；`%1`、`%2` 留给 Qt 的 `.arg()`。
6. 切换语言时写回 `settings.conf` 的 `[appearance] language=...`，然后 `engine->retranslate()` 让绑定 `qsTr` 的界面重绘，无需重启。
7. Qt 自己绘制的对话框（文件选择器、打印等）不在 QML 目录内，保持英文。

## 上游更新后怎么办

```sh
git fetch upstream && git rebase upstream/main        # 英文文件原样合并，冲突通常只在这四处 QML/Rust 接线点
node tools/i18n/extract.mjs                          # 重写 i18n/zh-Hans.json，保留已有译文，新字符串留空
node tools/i18n/extract.mjs --report                 # 非零退出码：列出还差哪些原文，按文件统计
node tools/i18n/extract.mjs --check                  # 校验占位符、标点、首尾空格、失配和动态 qsTr
```

补翻：把 `--report` 列出的原文分批翻成 `{"原文": "译文"}` 写到 `i18n/drafts/zh-XX.json`，然后

```sh
node tools/i18n/extract.mjs --merge i18n/drafts/zh-XX.json
node tools/i18n/extract.mjs --check
```

`--merge` 会先整理再写入（合并双空格、恢复原文的首尾空格、按英文句末标点补中文句号等）。机器初翻只是起点，合并前请对照 `i18n/STYLE.md` 校对术语和语气。

新增可选语言（例如繁体）时：复制 `i18n/zh-Hans.json` 为 `i18n/zh-Hant.json`，在 `build.rs` 增加一条资源，`language.cpp` 里加一个语言分支，`Main.qml` 和 `SettingsPages.qml` 各加一个选项即可；翻译器本身按表查，不需要改代码逻辑。

## 约定

- 术语、标点、占位符规则见 `i18n/STYLE.md`。
- 主语默认用「你」，不用「您」。
- 品牌、协议名、快捷键名不译：Hyperbox、Gmail、IMAP、JMAP、CalDAV、OAuth、MCP、SPF/DKIM/DMARC 等。
- 英文原文里用 `\u00a0`、`\u2011` 写的不可换行空格和连字符是排版需要，译文要保留（`extract.mjs --check` 会拦）。
- 中文字体子集包含 GB2312 的全部汉字、ASCII 与中文标点，以及翻译表里的全部用字；如需显示超出范围的生僻字，重新生成字体（见 `crates/ui/fonts/README.md`）。
- 本分支不向上游发翻译 PR 时，请保持 `README.md` / `docs/` 英文原文不动，中文只放在 `docs/zh/` 和本目录。
