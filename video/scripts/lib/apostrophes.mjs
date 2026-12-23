/**
 * Straight apostrophes in text a video shows ("What's"), found in the syntax
 * tree so a comment, a code sample's quotes ('East') and an attribute are
 * never mistaken for one. Type on a page is set with the curly one (’); the
 * narration in script.ts keeps the straight one, which is what the voice
 * reads.
 *
 * Left alone: a word cue's phrase, which quotes the narration; the message of
 * an error; a string of one word, which is data (a token, a key); and
 * anything under a `straight` comment, for text that is itself about the
 * character or is code.
 */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";

/** what's, don't, we'll, customers' … : between letters, or after a plural. */
const APOSTROPHE = /(?<=[A-Za-z\d])(?:'|&apos;)(?=(?:s|t|re|ll|ve|d|m)\b)|(?<=[a-z]s)(?:'|&apos;)(?= (?:[a-z]|\$\{))/g;
/** Calls whose strings are the narration's words, not the page's. */
const CUES = /(^|\.)(word|wordEnd|says|cue|at|has|test|includes|indexOf|startsWith|endsWith|split|match|replace)$/;
/** Properties that hold a cue, for a list of lines and when each is said. */
const NARRATED = /^(cue|phrase|say|says|said|word|spoken)$/;
/** Calls that word an error, which only whoever broke the page reads. */
const CHECKS = /^(Error|same|checks?|holds?|fails?|expect|needs?|agree|must|assert|verify|pin|equal|ensure)$/;
const LEAVE = /\bstraight\b/;

export const curl = (text) => text.replace(APOSTROPHE, "’");

/** Every hit in one file: { start, end, line, text }. */
export function scanApostrophes(file, source = readFileSync(file, "utf8")) {
  if (!/'|&apos;/.test(source)) return [];
  const sf = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const lines = source.split("\n");
  const hits = [];
  const visit = (node) => {
    if (ts.isCallExpression(node) && CUES.test(node.expression.getText(sf))) return node.arguments.forEach((a) => ts.isStringLiteralLike(a) || visit(a));
    if ((ts.isCallExpression(node) || ts.isNewExpression(node)) && CHECKS.test(node.expression.getText(sf))) return;
    if (ts.isPropertyAssignment(node) && NARRATED.test(node.name.getText(sf))) return;
    if (ts.isImportDeclaration(node)) return;
    if (ts.isStringLiteral(node) && !/\s/.test(node.text) && !ts.isJsxAttribute(node.parent)) return;
    const shown = ts.isStringLiteralLike(node) || ts.isJsxText(node) || ts.isTemplateHead(node) || ts.isTemplateMiddleOrTemplateTail(node);
    if (shown) {
      const start = node.getStart(sf);
      const raw = source.slice(start, node.end);
      if (curl(raw) !== raw) {
        const line = sf.getLineAndCharacterOfPosition(start).line;
        if (!LEAVE.test(/(?:\/\/|\/\*)(.*)$/.exec(lines[line])?.[1] ?? "") && !LEAVE.test(/^\s*(?:\{?\/\*|\/\/)(.*)$/.exec(lines[line - 1] ?? "")?.[1] ?? "")) {
          hits.push({ file, start, end: node.end, line: line + 1, text: raw });
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return hits;
}

/** The files whose strings reach a page. */
export function shownFiles(root) {
  const out = [];
  const walk = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.tsx$|^data\.ts$/.test(e.name) && !/\.test\./.test(e.name)) out.push(p);
    }
  };
  for (const d of ["videos", "editorial", "components", "thumbnails", "reveals"]) walk(path.join(root, "src", d));
  return out;
}
