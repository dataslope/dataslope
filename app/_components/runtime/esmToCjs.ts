/**
 * ES module syntax to the CommonJS that almostnode evaluates.
 *
 * almostnode has a transform of its own, and it could not do the job. It
 * parses the file it is given, and the entry file arrives wrapped in an async
 * function (for top-level `await`), where an `import` is a syntax error: it
 * then fell back to regular expressions that knew two forms of import, so
 * `import * as path from 'path'` reached V8 as it was typed. In the other
 * files of a workspace it turned `export const x = 1` into `exports.x = 1`,
 * and the file's own uses of `x` threw.
 *
 * This one runs before the wrapper and leaves almostnode nothing to do but
 * `import()` and `import.meta`. Imports become reads of the exporting
 * module's namespace and exports become getters, which is what makes them
 * live; `almostnodeModules.ts` is the run-time half. No edit adds or removes a
 * line, so a stack trace still names the line the user wrote.
 */
import { parse } from "acorn";

export interface EsmTransform {
  code: string;
  /** Why the file could not be parsed, in which case `code` is unchanged. V8
   *  has the better message for that, except where it stops at the first
   *  `import` and calls the import itself the mistake. */
  error: string | null;
}

/** The shape every acorn node has. The walk below is by property name. */
interface AstNode {
  type: string;
  start: number;
  end: number;
  [key: string]: unknown;
}

interface Edit {
  start: number;
  end: number;
  text: string;
}

/** The names a function or block declares, and the scope around it. */
interface Scope {
  names: Set<string>;
  outer: Scope | null;
}

const MAYBE_ESM = /\b(?:import|export)\b/;
const IDENTIFIER = /^[A-Za-z_$][\w$]*$/;

/** almostnode's wrapper names these `$require` and `$exports` before it
 *  declares the usual ones, and a user file is free to declare its own
 *  `require` (`createRequire(import.meta.url)` is the common reason). */
const REQUIRE = "$require";
const EXPORTS = "$exports";

/** The local a module's namespace is held in. */
const NAMESPACE_LOCAL = "__pgImport";

export function esmToCjs(source: string, path = "/index.js"): EsmTransform {
  // A `#!` line is only allowed first, and code goes in front of this file.
  if (source.startsWith("#!")) source = `//${source.slice(2)}`;
  if (path.endsWith(".cjs") || !MAYBE_ESM.test(source)) {
    return { code: source, error: null };
  }
  let program: AstNode;
  try {
    program = parse(source, {
      ecmaVersion: "latest",
      sourceType: "module",
      allowAwaitOutsideFunction: true,
      allowReturnOutsideFunction: true,
      // Without this, the span of `export default (a, b)` leaves the
      // parentheses out.
      preserveParens: true,
    }) as unknown as AstNode;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { code: source, error: message.replace(/ \(\d+:\d+\)$/, "") };
  }
  const body = program.body as AstNode[];
  if (!body.some((node) => /^(Import|Export)/.test(node.type))) {
    return { code: source, error: null };
  }
  return { code: new ModuleRewriter(source, body).rewrite(), error: null };
}

/** Take what this file invents back out of an error message: V8 calls an
 *  import that is not a function `(0 , __pgImport0.join)`, and an assignment
 *  to one is a write to a getter. */
export function cleanImportNames(text: string): string {
  return text
    .replace(
      /Cannot set property [\w$]+ of \[object Module\] which has only a getter/g,
      "Assignment to constant variable.",
    )
    .replace(/\(0 ?, __pgImport\d+\.([\w$]+)\)/g, "$1")
    .replace(/__pgImport\d+\.([\w$]+)/g, "$1");
}

class ModuleRewriter {
  private readonly source: string;
  private readonly body: AstNode[];
  private readonly edits: Edit[] = [];
  /** Local name of an import → the expression that reads it. */
  private readonly imports = new Map<string, string>();
  /** Exported name → the expression that reads it. */
  private readonly exports: Array<[name: string, value: string]> = [];
  /** `export { a }` before `a` is known to be an import or a local. */
  private readonly exportedLocals: Array<[name: string, local: string]> = [];
  private hasExports = false;
  private namespaceCount = 0;
  /** Starts of expression statements that follow another statement. */
  private readonly statementStarts = new Set<number>();

  constructor(source: string, body: AstNode[]) {
    this.source = source;
    this.body = body;
  }

  rewrite(): string {
    this.rewriteDeclarations();
    if (this.imports.size > 0) this.visitStatements(this.body, null);
    for (const [name, local] of this.exportedLocals) {
      this.exports.push([name, this.imports.get(local) ?? local]);
    }
    if (this.hasExports) {
      const getters = this.exports.map(([name, value]) => `${JSON.stringify(name)}: () => ${value}`);
      // Ahead of an import that was moved up to the same place.
      this.edits.unshift({
        start: 0,
        end: 0,
        text: `__pgEsm.define(${EXPORTS}, { ${getters.join(", ")} });`,
      });
    }
    return this.applyEdits();
  }

  // ─── Import and export declarations ───────────────────────────────

  private rewriteDeclarations(): void {
    // Imports run before the module's own code wherever they are written.
    // One that follows code is therefore moved up to where the code starts,
    // and the rest stay on their own lines, which is where an error about a
    // missing module should point.
    const firstCode = this.body.findIndex((node) => !isInert(node));
    const hoisted: string[] = [];
    this.body.forEach((node, index) => {
      const place = (statement: string) => {
        if (firstCode !== -1 && index > firstCode) {
          hoisted.push(statement);
          statement = ";";
        }
        this.replace(node.start, node.end, statement);
      };
      switch (node.type) {
        case "ImportDeclaration":
          place(this.importStatement(node));
          break;
        case "ExportAllDeclaration":
          this.hasExports = true;
          place(this.exportAllStatement(node));
          break;
        case "ExportNamedDeclaration":
          this.hasExports = true;
          if (node.source) place(this.reExportStatement(node));
          else this.rewriteNamedExport(node);
          break;
        case "ExportDefaultDeclaration":
          this.hasExports = true;
          this.rewriteDefaultExport(node);
          break;
      }
    });
    if (hoisted.length > 0) {
      const { start } = this.body[firstCode];
      this.edits.push({ start, end: start, text: hoisted.join("") });
    }
  }

  private importStatement(node: AstNode): string {
    const specifiers = node.specifiers as AstNode[];
    const id = JSON.stringify((node.source as AstNode).value);
    if (specifiers.length === 0) return `${REQUIRE}(${id});`;
    const namespace = this.newNamespace();
    const names: string[] = [];
    for (const specifier of specifiers) {
      const local = (specifier.local as AstNode).name as string;
      if (specifier.type === "ImportNamespaceSpecifier") {
        this.imports.set(local, namespace);
        continue;
      }
      const imported =
        specifier.type === "ImportDefaultSpecifier"
          ? "default"
          : exportName(specifier.imported as AstNode);
      names.push(imported);
      this.imports.set(local, member(namespace, imported));
    }
    return loadStatement(namespace, id, names);
  }

  private exportAllStatement(node: AstNode): string {
    const namespace = this.newNamespace();
    const load = loadStatement(namespace, JSON.stringify((node.source as AstNode).value), []);
    if (!node.exported) return `${load}__pgEsm.star(${EXPORTS}, ${namespace});`;
    this.exports.push([exportName(node.exported as AstNode), namespace]);
    return load;
  }

  private reExportStatement(node: AstNode): string {
    const namespace = this.newNamespace();
    const names: string[] = [];
    for (const specifier of node.specifiers as AstNode[]) {
      const imported = exportName(specifier.local as AstNode);
      names.push(imported);
      this.exports.push([
        exportName(specifier.exported as AstNode),
        member(namespace, imported),
      ]);
    }
    return loadStatement(namespace, JSON.stringify((node.source as AstNode).value), names);
  }

  private rewriteNamedExport(node: AstNode): void {
    const declaration = node.declaration as AstNode | null;
    if (declaration) {
      this.replace(node.start, declaration.start, "");
      for (const name of declaredNames(declaration)) this.exports.push([name, name]);
      return;
    }
    // A `;` and not nothing: the line below may start with a bracket.
    this.replace(node.start, node.end, ";");
    for (const specifier of node.specifiers as AstNode[]) {
      this.exportedLocals.push([
        exportName(specifier.exported as AstNode),
        (specifier.local as AstNode).name as string,
      ]);
    }
  }

  private rewriteDefaultExport(node: AstNode): void {
    const value = node.declaration as AstNode;
    const id = value.id as AstNode | null | undefined;
    if (id && /^(Function|Class)Declaration$/.test(value.type)) {
      this.replace(node.start, value.start, "");
      this.exports.push(["default", id.name as string]);
      return;
    }
    // Through a property called `default`, which is the name an anonymous
    // function or class takes from being exported this way.
    this.replace(node.start, value.start, "const __pgDefault = { default: ");
    this.edits.push({ start: value.end, end: value.end, text: " }.default;" });
    this.exports.push(["default", "__pgDefault"]);
  }

  private newNamespace(): string {
    return `${NAMESPACE_LOCAL}${this.namespaceCount++}`;
  }

  // ─── Uses of an imported name ─────────────────────────────────────

  private visitStatements(statements: AstNode[], scope: Scope | null): void {
    for (const statement of statements) {
      if (statement.type === "ExpressionStatement") {
        this.statementStarts.add(statement.start);
      }
      this.visit(statement, scope);
    }
  }

  private visit(node: AstNode | null | undefined, scope: Scope | null): void {
    if (!node) return;
    switch (node.type) {
      case "ImportDeclaration":
      case "ExportAllDeclaration":
      case "MetaProperty":
      case "BreakStatement":
      case "ContinueStatement":
        return;

      case "ExportNamedDeclaration":
      case "ExportDefaultDeclaration":
        this.visit(node.declaration as AstNode | null, scope);
        return;

      case "Identifier":
        this.replaceUse(node, scope);
        return;

      case "CallExpression":
      case "TaggedTemplateExpression": {
        const isCall = node.type === "CallExpression";
        const callee = (isCall ? node.callee : node.tag) as AstNode;
        const value = this.importedValue(callee, scope);
        if (value && /[.[]/.test(value)) {
          // `(0, ns.f)()`, so the function is not called as a method of the
          // namespace. It starts with a bracket, which would join it to a
          // line above that has no semicolon.
          const guard = this.statementStarts.has(node.start) ? ";" : "";
          this.replace(callee.start, callee.end, `${guard}(0, ${value})`);
        } else {
          this.visit(callee, scope);
        }
        if (isCall) this.visitAll(node.arguments as AstNode[], scope);
        else this.visit(node.quasi as AstNode, scope);
        return;
      }

      case "MemberExpression":
        this.visit(node.object as AstNode, scope);
        if (node.computed) this.visit(node.property as AstNode, scope);
        return;

      case "Property":
        this.visitProperty(node, scope);
        return;

      case "MethodDefinition":
      case "PropertyDefinition":
        if (node.computed) this.visit(node.key as AstNode, scope);
        this.visit(node.value as AstNode | null, scope);
        return;

      case "LabeledStatement":
        this.visit(node.body as AstNode, scope);
        return;

      case "FunctionDeclaration":
      case "FunctionExpression":
      case "ArrowFunctionExpression":
        this.visitFunction(node, scope);
        return;

      case "ClassDeclaration":
      case "ClassExpression": {
        const inner = enter(node.id ? [(node.id as AstNode).name as string] : [], scope);
        this.visit(node.superClass as AstNode | null, inner);
        this.visitAll((node.body as AstNode).body as AstNode[], inner);
        return;
      }

      case "BlockStatement": {
        const statements = node.body as AstNode[];
        this.visitStatements(statements, enter(lexicalNames(statements), scope));
        return;
      }

      case "StaticBlock": {
        const statements = node.body as AstNode[];
        const names = [...lexicalNames(statements), ...varNames(statements)];
        this.visitStatements(statements, enter(names, scope));
        return;
      }

      case "SwitchStatement": {
        this.visit(node.discriminant as AstNode, scope);
        const cases = node.cases as AstNode[];
        const inner = enter(
          cases.flatMap((c) => lexicalNames(c.consequent as AstNode[])),
          scope,
        );
        for (const c of cases) {
          this.visit(c.test as AstNode | null, inner);
          this.visitStatements(c.consequent as AstNode[], inner);
        }
        return;
      }

      case "ForStatement":
      case "ForInStatement":
      case "ForOfStatement": {
        const head = (node.init ?? node.left) as AstNode | null;
        this.visitChildren(node, enter(head ? lexicalNames([head]) : [], scope));
        return;
      }

      case "CatchClause": {
        const inner = enter(patternNames(node.param as AstNode | null), scope);
        this.visit(node.param as AstNode | null, inner);
        this.visit(node.body as AstNode, inner);
        return;
      }

      default:
        this.visitChildren(node, scope);
    }
  }

  private visitFunction(node: AstNode, scope: Scope | null): void {
    // A function expression's own name is visible inside it only.
    const id = node.type === "FunctionExpression" ? (node.id as AstNode | null) : null;
    const params = node.params as AstNode[];
    const outer = id ? enter([id.name as string], scope) : scope;
    const inner = enter(params.flatMap(patternNames), outer);
    this.visitAll(params, inner);
    const body = node.body as AstNode;
    if (body.type !== "BlockStatement") {
      this.visit(body, inner);
      return;
    }
    const statements = body.body as AstNode[];
    const names = [...lexicalNames(statements), ...varNames(statements)];
    this.visitStatements(statements, enter(names, inner));
  }

  private visitProperty(node: AstNode, scope: Scope | null): void {
    if (node.computed) this.visit(node.key as AstNode, scope);
    const value = node.value as AstNode;
    if (!node.shorthand) {
      this.visit(value, scope);
      return;
    }
    // `{ join }` has to become `{ join: ns.join }`, and in a pattern the
    // name may carry a default: `{ join = x }`.
    const target = value.type === "AssignmentPattern" ? (value.left as AstNode) : value;
    const imported = this.importedValue(target, scope);
    if (imported) {
      this.replace(target.start, target.end, `${target.name as string}: ${imported}`);
    }
    if (value !== target) this.visit(value.right as AstNode, scope);
  }

  private visitChildren(node: AstNode, scope: Scope | null): void {
    for (const key of Object.keys(node)) {
      const child = node[key];
      if (Array.isArray(child)) this.visitAll(child as AstNode[], scope);
      else if (isNode(child)) this.visit(child, scope);
    }
  }

  private visitAll(nodes: Array<AstNode | null>, scope: Scope | null): void {
    for (const node of nodes) if (isNode(node)) this.visit(node, scope);
  }

  private replaceUse(node: AstNode, scope: Scope | null): void {
    const value = this.importedValue(node, scope);
    if (value) this.replace(node.start, node.end, value);
  }

  /** What `node` reads, when it is an imported name that nothing between
   *  here and the top of the file has declared again. */
  private importedValue(node: AstNode, scope: Scope | null): string | undefined {
    if (node.type !== "Identifier") return undefined;
    const name = node.name as string;
    const value = this.imports.get(name);
    if (value === undefined) return undefined;
    for (let at = scope; at; at = at.outer) if (at.names.has(name)) return undefined;
    return value;
  }

  // ─── Editing ──────────────────────────────────────────────────────

  /** Swap a span for `text`, followed by the line breaks it contained. */
  private replace(start: number, end: number, text: string): void {
    const breaks = this.source.slice(start, end).replace(/[^\n]/g, "");
    this.edits.push({ start, end, text: text + breaks });
  }

  private applyEdits(): string {
    // An insertion goes ahead of a replacement that starts where it does.
    const ordered = [...this.edits].sort((a, b) => a.start - b.start || a.end - b.end);
    let out = "";
    let at = 0;
    for (const { start, end, text } of ordered) {
      out += this.source.slice(at, start) + text;
      at = end;
    }
    return out + this.source.slice(at);
  }
}

// ─── Reading the tree ───────────────────────────────────────────────

function isNode(value: unknown): value is AstNode {
  return typeof value === "object" && value !== null && typeof (value as AstNode).type === "string";
}

function enter(names: string[], outer: Scope | null): Scope {
  return { names: new Set(names), outer };
}

/** A statement that runs nothing of the module's own, so an import below it
 *  is still ahead of the code. */
function isInert(node: AstNode): boolean {
  if (/^(ImportDeclaration|ExportAllDeclaration|FunctionDeclaration)$/.test(node.type)) return true;
  if (node.type === "ExportNamedDeclaration") {
    const declaration = node.declaration as AstNode | null;
    return !declaration || declaration.type === "FunctionDeclaration";
  }
  return node.type === "ExpressionStatement" && typeof node.directive === "string";
}

/** `x`, or the text of `"x y"`: both are ways to name an export. */
function exportName(node: AstNode): string {
  return (node.type === "Literal" ? node.value : node.name) as string;
}

function member(namespace: string, name: string): string {
  return IDENTIFIER.test(name) ? `${namespace}.${name}` : `${namespace}[${JSON.stringify(name)}]`;
}

function loadStatement(namespace: string, id: string, names: string[]): string {
  return `const ${namespace} = __pgEsm.load(${REQUIRE}, ${id}, ${JSON.stringify(names)});`;
}

/** The names a destructuring pattern, or a plain identifier, binds. */
function patternNames(node: AstNode | null): string[] {
  switch (node?.type) {
    case "Identifier":
      return [node.name as string];
    case "ObjectPattern":
      return (node.properties as AstNode[]).flatMap((p) =>
        patternNames((p.type === "RestElement" ? p.argument : p.value) as AstNode),
      );
    case "ArrayPattern":
      return (node.elements as Array<AstNode | null>).flatMap(patternNames);
    case "AssignmentPattern":
      return patternNames(node.left as AstNode);
    case "RestElement":
      return patternNames(node.argument as AstNode);
    default:
      return [];
  }
}

function declaredNames(node: AstNode): string[] {
  if (node.type === "VariableDeclaration") {
    return (node.declarations as AstNode[]).flatMap((d) => patternNames(d.id as AstNode));
  }
  if (node.type === "FunctionDeclaration" || node.type === "ClassDeclaration") {
    return patternNames(node.id as AstNode | null);
  }
  return [];
}

/** Names scoped to the block these statements are in. */
function lexicalNames(statements: AstNode[]): string[] {
  return statements.flatMap((statement) =>
    statement.type === "VariableDeclaration" && statement.kind === "var"
      ? []
      : declaredNames(statement),
  );
}

/** Names `var` declares anywhere inside, short of a nested function. */
function varNames(nodes: unknown[]): string[] {
  return nodes.flatMap((node): string[] => {
    if (!isNode(node) || /Function|^Class/.test(node.type)) return [];
    const own = node.type === "VariableDeclaration" && node.kind === "var" ? declaredNames(node) : [];
    return own.concat(varNames(Object.values(node).flat()));
  });
}
