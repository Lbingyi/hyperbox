<p align="center">
  <img src="../images/banner-dark.png#gh-dark-mode-only" alt="hyperbox. 面向现代人的超快邮件客户端，用 Rust 写成。免费开源。支持 Linux、macOS 和 Windows。" width="880">
<img src="../images/banner-light.png#gh-light-mode-only" alt="hyperbox. 面向现代人的超快邮件客户端，用 Rust 写成。免费开源。支持 Linux、macOS 和 Windows。" width="880">
</p>

<p align="center">
  <a href="../../LICENSE"><img src="https://img.shields.io/badge/license-GPL--3.0--or--later-5a49f0?style=flat-square" alt="License: GPL-3.0-or-later"></a>
  <img src="https://img.shields.io/badge/platform-Linux%20%C2%B7%20macOS%20%C2%B7%20Windows-5a49f0?style=flat-square" alt="Platform: Linux, macOS and Windows">
  <img src="https://img.shields.io/badge/Rust-2024-5a49f0?style=flat-square&logo=rust&logoColor=white" alt="Rust 2024 edition">
  <img src="https://img.shields.io/badge/Qt-6%20%C2%B7%20QML-5a49f0?style=flat-square&logo=qt&logoColor=white" alt="Qt 6 and QML">
</p>

> **本仓库是 Hyperbox 的中文维护分支。** 界面已翻译为简体中文（`i18n/zh-Hans.json`，由 `tools/i18n/extract.mjs` 生成并校验），
> 并内置 Noto Sans SC 字体以补足 Geist 缺少的汉字。语言在 **设置 → 外观 → 语言** 中切换，默认跟随系统。
> 上游仍是 [daedlock/hyperbox](https://github.com/daedlock/hyperbox)，英文文档（[README.md](../../README.md)）与上游同步。
> 维护说明见 [i18n/README.zh.md](../../i18n/README.zh.md)。

<p align="center">
  <a href="https://hyperbox.email/">官网</a> ·
  <a href="#安装">安装</a> ·
  <a href="#功能">功能</a> ·
  <a href="#截图">截图</a> ·
  <a href="#与同类对比">对比</a> ·
  <a href="#文档">文档</a> ·
  <a href="#支持-hyperbox">捐赠</a> ·
  <a href="https://discord.gg/SWndJDP7tn">Discord</a>
</p>

<br>

<p align="center"><a href="https://hyperbox.email/">Hyperbox</a> 是一款面向 <a href="https://hyperbox.email/email-client-for-linux">Linux</a>、<a href="https://hyperbox.email/email-client-for-mac">macOS</a> 和 <a href="https://hyperbox.email/email-client-for-windows">Windows</a> 的邮件客户端。<br>所有账户都在一个安静的窗口里。日历和预约链接就在邮件旁边。<br>你的邮件留在你自己的电脑上。</p>

<table align="center">
  <tr>
    <td align="center" width="240"><a href="../bench/README.md"><b>17 ms</b></a><br><sub>从点击到打开一封邮件</sub></td>
    <td align="center" width="240"><a href="../adr/0022-mail-pages-drawn-by-the-app.md"><b>里面没有浏览器</b></a><br><sub>HTML 邮件直接用 GPU 绘制</sub></td>
    <td align="center" width="240"><b>离线</b><br><sub>在火车上照样读、写、搜索</sub></td>
  </tr>
</table>

## 安装

```sh
curl -fsSL https://hyperbox.email/install.sh | sh
```

<sub>Linux x86_64 与 aarch64（beta）· macOS Apple 芯片与 Intel · 应用自动更新 · `sh -s -- --uninstall` 卸载 · Windows 见下</sub>

<details>
<summary><b>Arch Linux</b></summary>
<br>

```sh
yay -S hyperbox-bin
```

由 pacman 更新。

</details>

<details>
<summary><b>Nix</b> · NixOS 以及 Linux 上的 Nix</summary>
<br>

```sh
nix profile install github:daedlock/hyperbox
```

该 flake 用 nixpkgs 的 Qt 从源码构建 Hyperbox。`nix profile upgrade hyperbox` 更新。在 NixOS 配置里把 flake 加为 input，并把 `inputs.hyperbox.packages.${pkgs.system}.default` 加进 `environment.systemPackages`。

</details>

<details>
<summary><b>AppImage</b> · Ubuntu、Debian、Fedora 等</summary>
<br>

1. 从[发布页](https://github.com/daedlock/hyperbox/releases)下载 AppImage（ARM 机器用 `linux-aarch64`：beta，需要 Ubuntu 24.04 或更新）。
2. 赋予执行权限并启动一次：

   ```sh
   mkdir -p ~/Applications && mv ~/Downloads/Hyperbox-*-linux-x86_64.AppImage ~/Applications/Hyperbox.AppImage
   chmod +x ~/Applications/Hyperbox.AppImage && ~/Applications/Hyperbox.AppImage
   ```

3. 现在 Hyperbox 已经在启动器里了。

启动不了？安装 `fuse3`。在平铺式窗口管理器上，先启动[密钥环](../install.md#keyring-linux)。

</details>

<details>
<summary><b>macOS</b> · Homebrew 或 DMG</summary>
<br>

用 [Homebrew](https://brew.sh)：

```sh
brew install --cask daedlock/tap/hyperbox
```

或者手动安装：

1. 从[发布页](https://github.com/daedlock/hyperbox/releases)下载适合你 Mac 的 DMG：Apple 芯片（M1 及以后）用 `macos-arm64`，Intel Mac 用 `macos-x86_64`。
2. 把 Hyperbox 拖进「应用程序」。
3. 首次打开时 macOS 无法验证 Hyperbox（已签名，未公证）。点**完成**，再到**系统设置 › 隐私与安全性 › 仍要打开**。只需一次。

</details>

<details>
<summary><b>Windows</b> · 安装程序或 Scoop</summary>
<br>

在 PowerShell 中：

```powershell
irm https://hyperbox.email/install.ps1 | iex
```

它会下载适合你电脑的安装程序（x64，或 ARM64：beta），用 `SHA256SUMS` 校验后为当前用户安装 Hyperbox。用 [Scoop](https://scoop.sh)：

```powershell
scoop bucket add hyperbox https://github.com/daedlock/scoop-bucket
scoop install hyperbox/hyperbox
```

或者手动安装：

1. 从[发布页](https://github.com/daedlock/hyperbox/releases)下载 `Hyperbox-<version>-windows-x86_64-Setup.exe`（ARM 电脑如骁龙笔记本用 `windows-arm64`：beta，尚未在 ARM 设备上测试）。
2. 打开它。它只为当前用户安装 Hyperbox（不需要管理员），并加入开始菜单和桌面。
3. Windows 可能提示「Windows 已保护你的电脑」：Hyperbox 还没有受信任发布者的代码签名证书。点**更多信息**，再点**仍要运行**。只需一次。

不想安装：下载 `Hyperbox-<version>-windows-x86_64-Portable.zip`（或 `windows-arm64`），解压后启动 `Hyperbox.exe`。

需要 Windows 10（1903 或更新）x64；ARM64 上为 Windows 11（beta）。

</details>

<details>
<summary><b>从源码构建</b></summary>
<br>

需要 Rust 1.89 或更新、Qt 6（Quick、Multimedia）、clang 和 [sccache](https://github.com/mozilla/sccache)。在 Arch Linux 上：

```sh
sudo pacman -S --needed base-devel git clang rustup sqlite \
    qt6-base qt6-declarative qt6-shadertools qt6-svg qt6-multimedia
rustup default stable && cargo install sccache --locked
git clone https://github.com/daedlock/hyperbox.git && cd hyperbox
cargo run --release -- --demo     # 先用演示账户
```

更多：[启动器安装](../install.md#install-a-source-build-for-your-user) · [开发环境](../../CONTRIBUTING.md)

</details>

<sub>每一步、每一个系统：[安装指南](../install.md)。</sub>
## 功能

<table>
  <tr>
    <td width="50%" valign="top"><b>所有账户一个收件箱</b><br>Gmail、Outlook、Fastmail、iCloud、Proton，以及任何 IMAP 或 JMAP 服务器，每个账户有自己的颜色。</td>
    <td width="50%" valign="top"><b>本地优先</b><br>每个操作先改你的电脑，再改服务器。按 <kbd>Z</kbd> 撤销。</td>
  </tr>
  <tr>
    <td valign="top"><b>边打字边搜索</b><br>在你自己的电脑上对所有邮件做全文搜索，每按一个键就搜一次。</td>
    <td valign="top"><b>日历与预约链接</b><br>Google、Microsoft 365 和 CalDAV 日历，再加一个让别人预约你空闲时间的链接。</td>
  </tr>
  <tr>
    <td valign="top"><b>AI 智能体，由你说了算</b><br>内置 MCP 服务器，供 Claude Code、Codex、OpenCode、Antigravity 和 Cursor 等 MCP 客户端使用，按账户授权，并能撤销。设置里还能登录本机的 Claude Code、Codex、OpenCode 或 Antigravity（`agy`）命令行工具，用于签名编辑器等内置 AI 功能。<a href="guide.md#ai-智能体">连接智能体</a></td>
    <td valign="top"><b>隐私优先的设计</b><br>邮件里不运行脚本，远程图片默认拦截，令牌存放在系统密钥环里。</td>
  </tr>
  <tr>
    <td valign="top"><b>融入你的桌面</b><br>跟随桌面的强调色、浅色与深色模式，10 套主题，原生 Wayland，Linux 与 Windows 上有托盘图标，macOS 上有菜单栏项。</td>
    <td valign="top"><b>每个操作都有按键</b><br><kbd>Ctrl</kbd>+<kbd>K</kbd> 打开命令面板，<kbd>?</kbd> 显示所有快捷键。</td>
  </tr>
</table>

## 截图

<table>
  <tr>
    <td width="50%">
      <img src="../images/dark-calendar.png#gh-dark-mode-only" alt="日历周视图，显示来自三个账户的日程。">
<img src="../images/light-calendar.png#gh-light-mode-only" alt="日历周视图，显示来自三个账户的日程。">
      <p align="center"><b>日历。</b>所有账户的日历在一周里。</p>
    </td>
    <td width="50%">
      <img src="../images/dark-booking.png#gh-dark-mode-only" alt="预约设置：预约链接、三种日程类型和时间段。">
<img src="../images/light-booking.png#gh-light-mode-only" alt="预约设置：预约链接、三种日程类型和时间段。">
      <p align="center"><b>预约。</b>你的链接、你的日程类型、你的时间。</p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="../images/dark-palette.png#gh-dark-mode-only" alt="打开对话时的命令面板，有回复、归档和移到文件夹。">
<img src="../images/light-palette.png#gh-light-mode-only" alt="打开对话时的命令面板，有回复、归档和移到文件夹。">
      <p align="center"><b>命令面板。</b>每个操作，只差一个键。</p>
    </td>
    <td width="50%">
      <img src="../images/dark-settings.png#gh-dark-mode-only" alt="外观设置：模式、布局、动效和主题。">
<img src="../images/light-settings.png#gh-light-mode-only" alt="外观设置：模式、布局、动效和主题。">
      <p align="center"><b>外观。</b>跟随桌面的配色或 10 套主题之一，三种布局。</p>
    </td>
  </tr>
</table>

## 与同类对比

大多数同类产品用浏览器引擎显示邮件。Hyperbox 用 [litehtml](https://github.com/litehtml/litehtml) 排版，自己用 GPU 绘制；Flectar Mail 同样不用浏览器，用的是 Blitz。表格里的应用名可以打开更详细的对比；[全部在这里](https://hyperbox.email/alternatives)。

| | 里面没有浏览器<br><sub>不用 Chromium、WebKit 或 Gecko 显示 HTML 邮件</sub> | 原生应用<br><sub>不是 Electron 或网页</sub> | 邮件 | 日历 | 预约链接 | 邮件留在你的电脑上<br><sub>离线可用</sub> | Linux | macOS | Windows | 自由开源 |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Hyperbox** | ✅ | ✅ Qt Quick | ✅ | ✅ | ✅ ¹ | ✅ | ✅ | ✅ | ✅ | ✅ GPL |
| [Thunderbird](https://hyperbox.email/thunderbird-alternative) | ❌ Gecko | ❌ | ✅ | ✅ | 付费网页服务 | ✅ | ✅ | ✅ | ✅ | ✅ |
| [Evolution](https://hyperbox.email/evolution-alternative) | ❌ WebKitGTK | ✅ GTK | ✅ | ✅ | ❌ | ✅ | ✅ | ❌ | ❌ | ✅ |
| [KMail](https://hyperbox.email/kmail-alternative) | ❌ Qt WebEngine | ✅ Qt Widgets | ✅ | 在 Kontact 里 | ❌ | ✅ | ✅ | ❌ | ❌ | ✅ |
| [Geary](https://hyperbox.email/geary-alternative) | ❌ WebKitGTK | ✅ GTK | ✅ | ❌ | ❌ | ✅ | ✅ | ❌ | ❌ | ✅ |
| [Mailspring](https://hyperbox.email/mailspring-alternative) | ❌ Chromium | ❌ Electron | ✅ | ✅ | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Godwit | ❌ 系统网页视图 | ✅ ² | ✅ | ❌ | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Nimbra | ❌ 系统网页视图 | ✅ GPUI | ✅ | ❌ | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Penguin Mail | ❌ WebKitGTK, WebView2 | ✅ GTK | ✅ | ✅ | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Flectar Mail | ✅ Blitz | ✅ Slint | ✅ | ❌ | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ |
| [Superhuman](https://hyperbox.email/superhuman-alternative) | ❌ Chromium | ❌ Electron | ✅ | ✅ | 付费 | 部分 ³ | ❌ | ✅ | ✅ | ❌ |
| [Spark Desktop](https://hyperbox.email/spark-alternative) | ❌ Chromium | ❌ Electron | ✅ | ✅ | | ❌ ⁴ | ❌ | ✅ | ✅ | ❌ |
| Notion Calendar | | ❌ Electron | ❌ | ✅ | ✅ | ❌ | ❌ | ✅ | ✅ | ❌ |
| Morgen | | ❌ Electron | ❌ | ✅ | 付费 | ❌ | ✅ | ✅ | ✅ | ❌ |

<sub>2026-12-07 对照各应用官网、文档或软件包核对；Windows 列以及 Nimbra、Penguin Mail、Flectar Mail 行于 2026-12-17 核对。¹ 公开预约页运行在托管服务（book.hyperbox.email）上，它只读取你连接的日历；你的邮件不会经过那里。² Godwit 的主窗口由自己的工具包绘制，阅读区和新邮件窗口是网页。³ Superhuman 把收件箱留在你的电脑上，但需要付费账户，部分数据留在其服务器。⁴ Spark 的登录信息留在其服务器。某个格子不对？[开一个 issue](https://github.com/daedlock/hyperbox/issues)。</sub>
## 更多

<details>
<summary><b>账户与邮件服务商</b></summary>
<br>

| 服务商 | 登录方式 | 邮件 | 日历 |
| --- | --- | --- | --- |
| Gmail 与 Google Workspace | Google 登录或应用专用密码 | IMAP, SMTP | Google Calendar |
| Outlook.com 与 Microsoft 365 | Microsoft 登录 | IMAP, SMTP 或 Microsoft Graph | Microsoft Graph |
| Fastmail | Fastmail 登录或应用专用密码 | IMAP, SMTP | CalDAV |
| iCloud | 应用专用密码 | IMAP, SMTP | CalDAV |
| Yahoo, AOL, Zoho, GMX, WEB.DE, Yandex | 应用专用密码 | IMAP, SMTP | CalDAV |
| Proton Mail | [Proton Mail Bridge](https://proton.me/mail/bridge) 密码 | 经 Bridge 走 IMAP, SMTP | — |
| JMAP 服务器，如 Stalwart | 密码 | JMAP，从你的地址发现，支持推送 | CalDAV，同一服务器上时支持推送 |
| 任何其他服务器 | 密码 | IMAP, SMTP，从你的地址发现 | CalDAV，服务器公布时可用 |

输入你的地址，Hyperbox 会找到服务器。自定义域名会读取该域的邮件记录。服务器提供 JMAP（`/.well-known/jmap` 或 `_jmap._tcp` 记录）时，Hyperbox 用它代替 IMAP 和 SMTP：一条连接就能读取、发送并推送新邮件和日历变更，不需要轮询。

</details>

<details>
<summary><b>键盘快捷键</b></summary>
<br>

| 导航 | | 操作 | | 撰写 | |
| --- | --- | --- | --- | --- | --- |
| 下一封 / 上一封 | <kbd>J</kbd> <kbd>K</kbd> | 归档 | <kbd>E</kbd> | 新邮件 | <kbd>C</kbd> |
| 打开 / 返回 | <kbd>Enter</kbd> <kbd>Esc</kbd> | 移到文件夹 | <kbd>V</kbd> | 回复 | <kbd>R</kbd> |
| 搜索 | <kbd>/</kbd> | 星标 | <kbd>S</kbd> | 全部回复 | <kbd>Shift</kbd> <kbd>R</kbd> |
| 命令面板 | <kbd>Ctrl</kbd> <kbd>K</kbd> | 标为已读或未读 | <kbd>U</kbd> | 转发 | <kbd>F</kbd> |
| 前往账户 1–9 | <kbd>G</kbd> <kbd>1</kbd>–<kbd>9</kbd> | 删除 | <kbd>#</kbd> | 发送 | <kbd>Ctrl</kbd> <kbd>Enter</kbd> |
| 邮件 / 日历 | <kbd>G</kbd> <kbd>M</kbd> · <kbd>G</kbd> <kbd>C</kbd> | 撤销 | <kbd>Z</kbd> | 设置 | <kbd>Ctrl</kbd> <kbd>,</kbd> |

在应用里按 <kbd>?</kbd> 查看全部快捷键。**设置 › 键盘**可以更改：选择 Superhuman、Gmail 或 Thunderbird 预设，也可以自己添加按键。

</details>

<a name="usage-data"></a>
<details>
<summary><b>使用数据：Hyperbox 发送什么</b></summary>
<br>

匿名使用数据用于了解大家用哪些功能、哪里出了故障。永远不会包含你的邮件。

**关闭方式：** 设置 › 通用 › 发送匿名使用数据。设置了 `DO_NOT_TRACK=1` 或 `HYPERBOX_NO_ANALYTICS=1` 时，Hyperbox 完全不发送。调试构建和 `--demo` 也不发送。

**会发送：**
- 应用版本、系统（操作系统、版本、架构、桌面、屏幕缩放、GPU 厂商）；
- 随机的安装 ID，不与任何账户关联；
- 你所在的国家（服务器会丢弃你的 IP 地址）；
- 每个账户的类型（Gmail、Microsoft、IMAP），绝不包含地址；
- 功能使用次数，按天统计；
- 内存占用（每天一个取整的数字）；
- 调用了哪些 AI 智能体工具、Hyperbox 是否允许，绝不包含它读写了什么；
- 启动与同步耗时、崩溃、卡顿和错误类型，附带代码地址，绝不包含内存内容或错误文本。

**绝不发送：** 地址、姓名、主题、邮件正文、搜索词、文件夹名、日程、文件名或 URL。

每个事件在代码里都是有类型的值，服务器会丢弃任何它不认识的字段。完整列表：[ADR 0026](../adr/0026-usage-analytics.md)。

</details>

## 文档

| 文档 | 内容 |
| --- | --- |
| [问答](https://hyperbox.email/faq) | 服务商、隐私、平台和价格。 |
| [用户指南](guide.md) | Google 日历、AI 智能体（MCP）、发件人头像、通知、系统主题。 |
| [安装](../install.md) | 安装脚本、AUR 包、AppImage、macOS 和 Windows 应用、密钥环，以及从源码安装。 |
| [发布](../release.md) | 一次发布（Linux、macOS、Windows）如何构建和发布：密钥、标签、AUR。 |
| [报告问题](../bug-report.md) | 问题报告里写什么、日志和崩溃文件在哪、先删掉什么。 |
| [安全](../../SECURITY.md) | 如何私下报告漏洞，以及范围。 |
| [贡献](../../CONTRIBUTING.md) | 各 crate、开发工具，以及一个好改动的规则。 |
| [决策记录](../adr/) | 架构决策记录（ADR）。 |
| [术语表](../../CONTEXT.md) | Hyperbox 在代码和界面里使用的词。 |
| [智能体规则](../../CLAUDE.md) | Claude Code 智能体的规则，以及[按领域的经验](../agents/)。 |

## Google 安全审计（CASA）

要让 Gmail 用 Google 登录，读取邮件的应用必须通过 Google 验证，其中包含一次独立安全审计：[CASA](https://appdefensealliance.dev/casa)（Cloud Application Security Assessment）。通过之前，Google 把应用限制在 100 人以内。

审计费用是我自己出的。授权实验室对照 CASA 要求测试 Hyperbox 的源代码，再由 Google 审核报告。审计正在进行。在此之前，新的 Gmail 和 Google Workspace 账户用[应用专用密码](https://myaccount.google.com/apppasswords)连接；通过后，Google 登录会重新向所有人开放。

## 支持 Hyperbox

Hyperbox 是自由开源软件，而且永远都是。我一个人开发，没有投资人，没有广告。如果 Hyperbox 让你的邮件好过一点，一次捐赠就能给我更多时间：新功能、更快的修复，以及让它继续运行的成本。每一份捐赠都有帮助，无论大小。谢谢！

<a href="https://paypal.me/hossamsaraya"><img src="https://img.shields.io/badge/Donate%20with%20PayPal-5a49f0?style=for-the-badge&logo=paypal&logoColor=white" alt="Donate with PayPal" height="40"></a>

## 社区与支持

- **交流：** [Discord](https://discord.gg/SWndJDP7tn) · [Discussions](https://github.com/daedlock/hyperbox/discussions)（问题和想法）
- **报告问题：**[要发什么](../bug-report.md)
- **参与：**[CONTRIBUTING.md](../../CONTRIBUTING.md)
- **它是怎么做出来的：** 一位开发者与 Claude Code 智能体一起，依据书面规则（[CLAUDE.md](../../CLAUDE.md)）和[决策记录](../adr/)完成。

## 许可

Hyperbox 是自由软件，采用 [GNU 通用公共许可证 v3.0 或更新版本](../../LICENSE)。

界面使用 [Geist 和 Geist Mono](https://github.com/vercel/geist-font)，logo 使用 [Space Grotesk](https://github.com/floriankarsten/space-grotesk)，均采用 SIL 开放字体许可证 1.1。公司 logo [由 Logo.dev 提供](https://www.logo.dev)。本分支额外内置的 Noto Sans SC 同样采用 SIL 开放字体许可证 1.1（见 `../../crates/ui/fonts/NotoSansSC-OFL.txt`）。

<br>

<p align="center">
  <img src="../../crates/desktop/data/icons/hicolor/64x64/apps/email.hyperbox.Hyperbox.png" width="32" height="32" alt="">
</p>
