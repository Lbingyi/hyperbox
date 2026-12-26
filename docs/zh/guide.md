# 用户指南

这里说明 Hyperbox 中需要多于一行解释的功能。想先看看样子，运行演示：`cargo run -- --demo`。

## Google 日历

在应用侧栏打开 **日历**，选中你的 Gmail 或 Google Workspace 账户。点地址旁边的 **连接**，在浏览器里同意只读的日历访问权限。账户用 Gmail IMAP 应用专用密码时也能这样连接。每个账户有各自的日历权限。

选择 **日**、**周** 或 **月** 查看你的主日历和共享日历。点日程可看到参与者并加入会议。在「日」或「周」视图里点击或拖动空白时间段创建日程。按邮箱添加参与者，需要时选 **添加 Google Meet**。打开你自己组织的日程，点 **编辑** 修改详情或参与者名单。

第一次保存时，Google 会要求写入日程的权限。保存参与者变更会通过 Google 发出邀请更新。打开新的日期范围或点 **刷新日历** 获取变更。已获取的日期可以离线查看，保存更改目前需要联网。

在新日程卡片里选 **不重复** 来设置重复规则。自定义规则可选间隔和结束时间。对已有日程操作：打开它的卡片、右键点击，或聚焦后按 <kbd>Shift</kbd>+<kbd>F10</kbd>。被邀请的参与者可以回答「是」「也许」或「否」。组织者可以删除单次、本次及以后，或整个系列。从自己的日历移除邀请是另一个操作。对于已经开始的无固定结束时间的邀请，如果只想回复将来的场次，请用 **在 Google 日历中打开**。对于变更次数有限（最多 730 次待处理变更）的邀请，Hyperbox 可以直接提交回复。

开发构建需要在拥有桌面 OAuth 客户端的 Google Cloud 项目里启用 **Google Calendar API**（见[登录客户端](../../CONTRIBUTING.md#sign-in-clients-for-source-builds)）。应用使用与 Gmail 登录相同的桌面客户端。如果 OAuth 应用处于 Testing 状态，请使用其测试用户名单里的账户。[Google Calendar API 设置](https://developers.google.com/workspace/calendar/api/quickstart/python#enable_the_api)

## 查看原始邮件

按原样查看一封邮件：打开它的 **更多操作** 菜单，选 **查看原始邮件**，或按 <kbd>Ctrl</kbd>+<kbd>U</kbd>。Hyperbox 从你的服务器下载原件，在带四个选项卡的窗口里显示：

- **源码**：带颜色的头部和正文。<kbd>Ctrl</kbd>+<kbd>F</kbd> 查找文本，**复制源码** 复制全部，**另存为 .eml** 存成其他邮件应用能打开的文件。
- **部件**：邮件的每个部分及其类型、大小和编码。可预览某个部件，或保存它。
- **认证**：你的服务器检查发件人时发现了什么（SPF、DKIM 和 DMARC），用大白话说明。Hyperbox 只显示你自己的服务器写下的结果。
- **投递路径**：每个转交过这封邮件的服务器，以及每一步花了多久。发件人可以伪造步骤，所以 Hyperbox 会标出哪些步骤是你自己的服务器写下的。

## AI 智能体

Hyperbox 内置 MCP 服务器，所以 AI 智能体可以使用你的邮件和日历。Hyperbox 也内置 AI 工具设置（**设置 → AI**），可在其中选择并登录本机的 AI 命令行工具。

1. 打开 **设置 → AI**，开启 **允许智能体连接**。默认关闭。
2. 点 **连接智能体**，再选智能体：Claude Code、Codex、OpenCode、Antigravity（`agy` 命令行），或「其他」MCP 客户端。
3. 为每个账户选择访问权限。从「只读」开始：智能体读到的东西，它的 AI 服务商都能看到。
4. 点 **生成命令**。Claude Code、Codex、OpenCode 和 Antigravity 在终端里运行一次生成的命令即可。其他智能体点 **显示为 MCP 设置**，粘贴到该智能体的 MCP 设置里（多数智能体是名为 `mcp.json` 的文件）。Hyperbox 只显示一次密钥。

之后智能体就能在权限允许的范围内搜索和阅读邮件、读取文本和 PDF 附件的正文、把附件保存到 `Downloads/Hyperbox`、整理对话、写草稿，以及查看和添加日程。例如：「找出这个月的发票，把 PDF 存进名为 Invoices 的文件夹。」保存的文件绝不覆盖已有文件，Hyperbox 也不会保存会运行代码的文件（程序、脚本、安装程序）。

每个智能体的页面显示它最近 30 天的活动，并带 **撤销**。**生成新密钥** 会让旧命令失效，**移除智能体** 立即终止其访问。此版本拒绝发送邮件以及接受或发送邀请：请在 Hyperbox 里完成。见 [ADR 0023](../adr/0023-mcp-server-and-agent-access.md)。

除了连接智能体，**设置 → AI** 的 **工具** 部分还能选择本机的 AI 命令行工具：支持 Claude Code、Codex、OpenCode，以及 Google 的 Antigravity（`agy`，通过 ACP 协议，需 1.6.1 或更高版本）。签名编辑器等内置 AI 功能会调用这些本机工具，Hyperbox 只发送该任务需要的内容。连接智能体与使用本机 AI 工具是两项独立的功能。

## 把 Hyperbox 移到另一台电脑

Hyperbox 把你勾选的内容写进一个文件，另一台 Hyperbox 可以把它导入进来。

1. 在旧电脑上打开 **设置 → 导入与导出**。选择内容：账户、设置，以及密码和登录信息。
2. 含密码和登录信息的文件一定有密码。请记下来：Hyperbox 无法找回。
3. 点 **导出…**，把文件复制到另一台电脑。
4. 在新电脑的首页点 **导入 Hyperbox 文件**，或 **设置 → 导入与导出 → 选择文件…**。

可以导入到正在使用中的 Hyperbox。它只补充缺少的内容：已有的账户保留其全部内容，不删除任何东西。同一个文件导入第二次不会有任何变化。

- 你的邮件和日程不在文件里：它们会从账户重新同步。
- Google 和 Microsoft 可能要求你在新电脑上重新登录。

文件是 SQLite 数据库，其他程序不输密码也能读取。见 [ADR 0030](../adr/0030-hyperbox-file.md)。

## 发件人头像

对话列表和邮件头部共用邮件配置目录里的头像缓存 `cache/avatars/avatars.sqlite3`。Hyperbox 会在本地 Evolution 通讯录里查找发件人地址。Linux 上用 `libebook-1.2` 开发文件构建时会启用这个来源。查找进行中或没有头像时显示姓名首字母。

在 **设置 → 通用** 里，可以打开 **公司 logo** 查询公司域名，或打开 **Gravatar 头像** 查询发件人地址的哈希。两个开关默认关闭。**没有头像的发件人** 决定没有来源时显示什么：首字母（默认），或由 [DiceBear](https://www.dicebear.com) 从地址哈希画出的头像，共七种风格。哈希在每台电脑上加盐，所以与 Gravatar 收到的不一样。构建时从项目根目录的 `.env` 文件（或 CI 的构建环境）读取 `HYPERBOX_LOGO_DEV_TOKEN`。只有 Logo.dev 的可公开密钥（`pk_…`）会进入可执行文件。用户无需自己的密钥就能打开公司 logo。[logo 由 Logo.dev 提供](https://www.logo.dev)。

## 桌面通知

Hyperbox 把新邮件提醒发给桌面通知服务：Linux 上是 freedesktop 通知服务，macOS 上是通知中心，Windows 上是系统通知。外观、声音和勿扰模式由系统控制。用 **设置 → 通知** 选择哪些账户可以发送提醒。Linux 上通知需要桌面入口；macOS 上首次启动时允许通知；Windows 上在「设置 › 系统 › 通知 › Hyperbox」里设置。见[安装](../install.md)。

## 主题

**设置 → 外观 → 主题 → 系统** 跟随桌面：浅色或深色，以及强调色。macOS 和 Windows 上 Hyperbox 读取系统外观和强调色。Linux 上读取 XDG portal、KDE 的 `kdeglobals` 以及 [matugen](https://github.com/InioX/matugen) 调色板文件；模板在 `crates/desktop/matugen/`。见 [ADR 0005](../adr/0005-system-theme-from-the-desktop.md)。
