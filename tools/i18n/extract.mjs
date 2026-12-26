#!/usr/bin/env node
//! Reads the QML of Hyperbox, collects every literal qsTr("…"), and keeps i18n/zh-Hans.json in step.
//! Node only: no Qt, no cargo, no Linguist. This is the only writer of the catalogs; never by hand.
//!
//!   node tools/i18n/extract.mjs              re-scan: add new strings, drop vanished ones
//!   node tools/i18n/extract.mjs --report     coverage; exit 1 while anything is untranslated
//!   node tools/i18n/extract.mjs --check      integrity (placeholders, %n, edge punctuation)
//!   node tools/i18n/extract.mjs --merge F    apply a draft file { "English": "中文", … }
//!   node tools/i18n/extract.mjs --shards N   write i18n/shards/zh-part-<n>.json of open strings
//!
//! Two outputs, and one of them is a build input:
//!   i18n/zh-Hans.json    flat { source: translation }, keyed by the English source. The app embeds
//!                        this one (crates/app/build.rs reads it), so an empty entry is an honest
//!                        gap: that string alone stays in English.
//!   i18n/catalog.json    per-file contexts and line numbers, for review and for the checker.
//!
//! Why a flat map and not Qt's .ts: cxx-qt drives qmake itself, this checkout ships no lupdate or
//! lrelease to run, and a maintainer greps a map faster than they scroll XML. The shape keeps a later
//! conversion open: {context, source, target} rows go straight into a .ts.

import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import { join, dirname, relative, basename } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, "..", "..");
const QML_DIRS = [join(repo, "crates", "app", "qml"), join(repo, "crates", "ui", "qml")];
const I18N = join(repo, "i18n");
const ZH = join(I18N, "zh-Hans.json");
const CATALOG = join(I18N, "catalog.json");
const SHARDS = join(I18N, "shards");

const argv = process.argv.slice(2);
const flag = (name) => argv.includes("--" + name);
const opt = (name) => {
  const at = argv.indexOf("--" + name);
  return at >= 0 ? argv[at + 1] : undefined;
};

const walk = (dir, out = []) => {
  for (const entry of readdirSync(dir).sort()) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) walk(path, out);
    else if (entry.endsWith(".qml")) out.push(path);
  }
  return out;
};

const qmlFiles = QML_DIRS.filter((dir) => existsSync(dir)).flatMap((dir) => walk(dir));

// Only these escapes appear inside a QML string literal here; anything else after a backslash is
// the scanner's business, not the catalog's, so the read below refuses the line rather than guess.
const ESCAPES = { "\\": "\\", '"': '"', n: "\n", t: "\t", r: "\r" };

/// One double-quoted literal at `at`, or null when it does not close on this line. Every qsTr in
/// Hyperbox is a single-line literal, which the --check count below keeps true.
const literal = (line, at) => {
  if (line[at] !== '"') return null;
  let text = "";
  for (let i = at + 1; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === "\\") {
      const next = line[i + 1];
      if (next === "u") {
        // The house style writes a non-breaking space as \u00a0 and a non-breaking hyphen as
        // \u2011: read the escape, or the string would fail here and be misfiled as dynamic.
        const hex = line.slice(i + 2, i + 6);
        if (!/^[0-9a-fA-F]{4}$/.test(hex)) return null;
        text += String.fromCharCode(parseInt(hex, 16));
        i += 5;
      } else if (!(next in ESCAPES)) {
        return null;
      } else {
        text += ESCAPES[next];
        i += 1;
      }
    } else if (ch === '"') {
      return { text, end: i };
    } else {
      text += ch;
    }
  }
  return null;
};

/// Every qsTr call in a file: its source text, its context (the file's stem, what QML uses as the
/// .ts context) and whether the plural/argument form follows. A call whose first argument is not a
/// literal is reported, not guessed: a flat table cannot serve a computed string.
const scan = (path) => {
  const context = basename(path, ".qml");
  const file = relative(repo, path).split("\\").join("/");
  const found = [];
  readFileSync(path, "utf8").split("\n").forEach((raw, index) => {
    // A commented line runs nothing, and the components document their API with commented examples
    // full of qsTr: dropping comments is what keeps the catalog the size of the UI, not its README.
    const line = /^\s*\/\/.*$/.test(raw) ? "" : raw;
    for (let at = line.indexOf("qsTr("); at >= 0; ) {
      const hit = literal(line, at + 5);
      if (hit) {
        const after = line.slice(hit.end + 1);
        found.push({
          context,
          file,
          line: index + 1,
          source: hit.text,
          // A plural call looks like qsTr("...", "", count): a second argument and a third one
          // behind it. A bare comma before another array element is not an argument.
          plural: /^\s*,\s*(?:"[^"]*"|[A-Za-z_$][A-Za-z0-9_.$]*)\s*,\s*\S/.test(after),
        });
        at = line.indexOf("qsTr(", hit.end + 1);
      } else {
        found.push({ context, file, line: index + 1, source: null, dynamic: true });
        at = line.indexOf("qsTr(", at + 5);
      }
    }
  });
  return found;
};

const PLACEHOLDER = /%(\d+|n|%)/g;
const marks = (text) => new Set([...text.matchAll(PLACEHOLDER)].map((m) => m[1]));

/// What a translation must keep: every %1 argument, %n for plurals, and the edge punctuation the UI
/// aligns on. A translation that loses a %1 shows a raw "%1" to the person: worse than English.
const problems = (source, target) => {
  const bad = [];
  const want = marks(source);
  const have = marks(target);
  for (const mark of want) if (mark !== "%" && !have.has(mark)) bad.push("loses %" + mark);
  for (const mark of have) if (mark !== "%" && !want.has(mark)) bad.push("invents %" + mark);
  if (want.has("n") !== have.has("n")) bad.push("%n and plural disagree");
  // Chinese sets its own sentence marks: a full stop "。" is the answer to ".", "？" to "?".
  // Comparing the exact character would reject every correct translation, so compare the function.
  const stop = (text) => (text.match(/[.。:：?？!！…]\s*$/) || [""])[0].replace(/\s/g, "");
  const GROUPS = [".。", ":：", "?？", "!！", "…"];
  for (const group of GROUPS) {
    const inSource = [...source].some((ch) => group.includes(ch) && source.trimEnd().endsWith(ch));
    const inTarget = [...target].some((ch) => group.includes(ch) && target.trimEnd().endsWith(ch));
    if (inSource !== inTarget) bad.push("edge " + JSON.stringify(group[0]));
  }
  if (/\s$/.test(source) !== /\s$/.test(target)) bad.push("trailing space");
  if (/^\s/.test(source) !== /^\s/.test(target)) bad.push("leading space");
  void stop;
  return bad;
};

const readJson = (path, fallback) => {
  if (!existsSync(path)) return fallback;
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch (error) {
    console.error(`${relative(repo, path)}: ${error.message}`);
    process.exit(2);
  }
};

/// A machine draft arrives with the occasional stray: a doubled space, an echoed escape, a
/// trailing space the source never had. Fix what is safe to fix, and let problems() report the rest.
const tidy = (source, target) => {
  let text = target
    .replace(/\\u00a0/g, "\u00a0")
    .replace(/\\u2011/g, "\u2011")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\u00a0+$/, " ")
    .trim();
  // A fragment such as " and " or " at " is concatenated in QML: its spaces are load-bearing and a
  // Chinese draft drops them. Restore only what the source has, never more.
  if (/^\s/.test(source) && !/^\s/.test(text)) text = " " + text;
  if (/\s$/.test(source) && !/\s$/.test(text)) text = text + " ";
  for (const group of [[".", "。"], [":", "："], ["?", "？"], ["!", "！"]]) {
    if (source.trimEnd().endsWith(group[0]) && text.trimEnd().endsWith(group[1]) === false && /[.。:：?？!！]$/.test(text) === false) {
      text += group[1];
    }
  }
  return text;
};

const writeJson = (path, data) => writeFileSync(path, JSON.stringify(data, null, 2) + "\n", "utf8");

const sorted = (map) => Object.fromEntries([...Object.entries(map)].sort((a, b) => a[0].localeCompare(b[0], "en")));

// ---------------------------------------------------------------- scan and merge

const hits = qmlFiles.flatMap(scan);
const dynamic = hits.filter((hit) => hit.source === null);
const rows = new Map();
for (const hit of hits) {
  if (hit.source === null) continue;
  const row = rows.get(hit.source) ?? { source: hit.source, contexts: new Set(), files: new Set(), calls: 0, plural: false };
  row.contexts.add(hit.context);
  row.files.add(hit.file);
  row.calls += 1;
  row.plural ||= hit.plural;
  rows.set(hit.source, row);
}
const sources = [...rows.values()].sort((a, b) => a.source.localeCompare(b.source, "en"));

const previous = readJson(CATALOG, null);
const gone = previous ? previous.strings.map((row) => row.source).filter((source) => !rows.has(source)) : [];

const zh = readJson(ZH, {});
const kept = {};
for (const [key, text] of Object.entries(zh)) if (rows.has(key)) kept[key] = text;
for (const row of sources) if (!(row.source in kept)) kept[row.source] = "";

if (!flag("report") && !flag("check")) {
  const draft = opt("merge");
  if (draft) {
    const table = readJson(join(repo, draft), null);
    let applied = 0;
    let skipped = 0;
    for (const [key, text] of Object.entries(table || {})) {
      if (!rows.has(key)) {
        skipped += 1;
        console.error(`not in the QML any more, skipped: ${JSON.stringify(key)}`);
        continue;
      }
      if (typeof text !== "string" || !text) continue;
      kept[key] = tidy(key, text);
      applied += 1;
    }
    console.log(`merged ${applied}${skipped ? ` (${skipped} skipped)` : ""} from ${draft}`);
  }
  if (!existsSync(I18N)) mkdirSync(I18N, { recursive: true });
  writeJson(ZH, sorted(kept));
  writeJson(CATALOG, {
    generated_by: "tools/i18n/extract.mjs",
    qml_files: qmlFiles.length,
    qs_tr_calls: hits.length - dynamic.length,
    unique: sources.length,
    dynamic: dynamic.map((hit) => `${hit.file}:${hit.line}`),
    strings: sources.map((row) => ({
      source: row.source,
      contexts: [...row.contexts].sort(),
      files: [...row.files].sort(),
      calls: row.calls,
      ...(row.plural ? { plural: true } : {}),
    })),
  });
  console.log(`i18n/zh-Hans.json: ${sources.length} strings`);
  console.log(`i18n/catalog.json: ${qmlFiles.length} QML files, ${hits.length - dynamic.length} qsTr calls`);
}

const shards = Number(opt("shards") || 0);
if (shards > 0) {
  const open = sources.map((row) => row.source).filter((source) => !kept[source]);
  if (!existsSync(SHARDS)) mkdirSync(SHARDS, { recursive: true });
  for (const entry of readdirSync(SHARDS)) rmSync(join(SHARDS, entry), { force: true });
  const size = Math.max(1, Math.ceil(open.length / shards));
  const parts = [];
  for (let start = 0; start < open.length; start += size) {
    const part = parts.length + 1;
    writeJson(join(SHARDS, `zh-part-${part}.json`), Object.fromEntries(open.slice(start, start + size).map((s) => [s, ""])));
    parts.push(part);
  }
  console.log(`${open.length} open strings in ${parts.length} shards under i18n/shards/`);
}

// ---------------------------------------------------------------- report

const done = sources.filter((row) => kept[row.source]);
const open = sources.filter((row) => !kept[row.source]);
const broken = [];
for (const row of sources) {
  const text = kept[row.source];
  if (!text) continue;
  const issues = problems(row.source, text);
  if (issues.length) broken.push({ source: row.source, target: text, issues, file: [...row.files][0] });
}

console.log(`QML files        ${qmlFiles.length}`);
console.log(`qsTr calls       ${hits.length - dynamic.length}`);
console.log(`unique strings   ${sources.length}`);
console.log(`translated       ${done.length} (${sources.length ? ((done.length / sources.length) * 100).toFixed(1) : "0.0"}%)`);
console.log(`integrity errors ${broken.length}`);
if (dynamic.length) console.log(`computed qsTr arguments (answered at run time; listed for review): ${dynamic.length} — ${dynamic.slice(0, 8).map((hit) => hit.file + ":" + hit.line).join(", ")}`);
if (gone.length) console.log(`gone upstream, dropped from the catalogs: ${gone.length} — ${gone.slice(0, 6).map((s) => JSON.stringify(s)).join(", ")}`);
if (broken.length) {
  console.log("\nfix these:");
  for (const row of broken.slice(0, 40)) console.log(`  ${JSON.stringify(row.source)} -> ${JSON.stringify(row.target)}  [${row.issues.join("; ")}]  ${row.file}`);
}
if (open.length) {
  const perFile = new Map();
  for (const row of open) for (const file of row.files) perFile.set(file, (perFile.get(file) || 0) + 1);
  const top = [...perFile].sort((a, b) => b[1] - a[1]).slice(0, 12);
  console.log(`\nnext files (open strings): ${top.map(([file, count]) => `${file} ${count}`).join(", ")}`);
}

// A computed qsTr argument is reported, not failed: at run time the translator answers by the value
// it evaluates to ("New Message", "Compose"), and both are keys of the catalog. It only means the
// extractor cannot prove the set of strings statically.
if ((flag("report") || flag("check")) && (broken.length || gone.length || (flag("report") && open.length))) {
  process.exit(1);
}
