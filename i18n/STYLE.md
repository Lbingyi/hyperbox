# zh-CN translation rules for Hyperbox

Input: a JSON array of English UI strings, exactly as they appear in `qsTr("...")` in the QML.
Output: a JSON object mapping each input string to its Simplified Chinese translation.

Hard rules, checked by `node tools/i18n/extract.mjs --check`:

1. Keep every placeholder character for character: `%1`, `%2`, `%3`, `%n`, and a literal `%%`.
   Never add a placeholder the source lacks, never drop one it has.
2. `%n` appears only in plural strings, and it stays. `Delete %n thread(s) forever?` becomes
   `是否永久删除 %n 个对话？` — no `(s)`, no literal number.
3. Edge punctuation is a contract: if the source ends in `.`, `:`, `?`, `!` or `…`, the translation
   must end in the matching Chinese mark `。`, `：`, `？`, `！`, `…`. If the source has none, add none.
4. Leading and trailing spaces are load-bearing: strings such as `" and "` or `" at "` are joined
   to other text in QML. Keep exactly one space on each side the source has.
5. A non-breaking space (U+00A0) and a non-breaking hyphen (U+2011) stay where they are: they stop
   the UI wrapping a label in two. Place one space in Chinese the same way.
6. Do not translate these: `Hyperbox`, `Inbox Zero`, `IMAP`, `JMAP`, `SMTP`, `CalDAV`, `CardDAV`,
   `OAuth`, `API`, `QR`, `HTML`, `Markdown`, `PDF`, `UTC`, `AI`, `Copilot`, `Claude`, `GPT`,
   `Gemini`, `WiFi`, `AppImage`, `Linux`, `macOS`, `Windows`, `YubiKey`, `GPG`, `PGP`, `DKIM`,
   `SPF`, `DMARC`, `Outlook`, `Google`, `Microsoft`, `Fastmail`, `Proton`, `Gmail`, `Yahoo`.
7. Voice: second person `你`, never `您`. Short, plain, no filler. A button is a verb or a noun, not
   a sentence. `Sign in`, not `请登录`.
8. Terminology, fixed across the whole app: mail=邮件, thread=对话, message=消息, compose=新邮件,
   draft=草稿, sent=已发送, archive=归档, spam=垃圾邮件, trash=废纸篓, folder=文件夹, label=标签,
   account=账户, signature=签名, attachment=附件, unread=未读, star=加星, snooze=稍后提醒,
   undo=撤销, redo=重做, settings=设置, appearance=外观, shortcuts=快捷键, sync=同步,
   notification=通知, calendar=日历, event=日程, booking=预约, scheduling link=预约链接,
   availability=空闲时间, time zone=时区, forward=转发, reply=回复, reply all=全部回复,
   inbox=收件箱, outbox=发件箱, jigsaw=拼图 (the room feature), onboarding=入门引导.
9. A string that is only punctuation, a single character, a number, or a product name maps to itself.
10. Never translate a `%` word into a Chinese measure word, and never reorder a placeholder past the
    word it belongs to.

Format: one JSON object, no commentary, no markdown fence. Keys in the input order.
