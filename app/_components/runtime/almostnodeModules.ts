/**
 * What the code `esmToCjs` writes calls at run time: module namespaces with
 * live bindings, on top of almostnode's CommonJS `require`.
 *
 * Reached through a global (`__pgEsm`), because a user module compiled by
 * `eval` has no other way to see the worker's own functions.
 */

type Bindings = Record<string, unknown>;

export interface EsmRequire {
  (id: string): unknown;
  resolve?: (id: string) => string;
  cache?: Record<string, { loaded: boolean } | undefined>;
}

/** Everything this file made, so `inspect` can tell a namespace from a plain
 *  object that happens to have getters. */
const namespaces = new WeakSet<object>();
/** One namespace per CommonJS module, so two imports of it are `===`. */
const commonJsNamespaces = new WeakMap<object, Bindings>();

export function isModuleNamespace(value: object): boolean {
  return namespaces.has(value);
}

function hasOwn(target: object, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(target, key);
}

/** An export is a getter, which is what makes an import of it a live view
 *  that the importing file cannot assign to. */
function bind(target: object, name: string, get: () => unknown): void {
  Object.defineProperty(target, name, { enumerable: true, configurable: true, get });
}

function asNamespace(target: object): void {
  namespaces.add(target);
  Object.setPrototypeOf(target, null);
  Object.defineProperty(target, Symbol.toStringTag, { value: "Module" });
}

/** Properties every function has; not exports of a module that is one. */
const FUNCTION_PROPS = new Set(["length", "name", "prototype", "arguments", "caller"]);

/** Node's view of a CommonJS module: `default` is `module.exports`, and its
 *  properties are the named exports. */
function commonJsNamespace(module: unknown): Bindings {
  const isObject =
    (typeof module === "object" && module !== null) || typeof module === "function";
  const known = isObject ? commonJsNamespaces.get(module as object) : undefined;
  if (known) return known;
  const namespace: Bindings = {};
  if (isObject && !Array.isArray(module)) {
    const names = Object.getOwnPropertyNames(module).filter(
      (name) => typeof module !== "function" || !FUNCTION_PROPS.has(name),
    );
    for (const name of names.sort()) {
      bind(namespace, name, () => (module as Bindings)[name]);
    }
  }
  // Last, because almostnode's own shims carry a `default` that is not it.
  bind(namespace, "default", () => module);
  asNamespace(namespace);
  if (isObject) commonJsNamespaces.set(module as object, namespace);
  return namespace;
}

export const esmRuntime = {
  /** Give a module's `exports` object its exported names, before any of the
   *  module runs. A circular import therefore sees every name from the start,
   *  and reading one too early is the "before initialization" error. */
  define(exports: object, getters: Record<string, () => unknown>): void {
    asNamespace(exports);
    Object.defineProperty(exports, "__esModule", { value: true });
    for (const name of Object.keys(getters).sort()) bind(exports, name, getters[name]);
  },

  /** `export * from`: everything but the default, and never over a name the
   *  module exports itself. */
  star(exports: object, source: Bindings): void {
    for (const name of Object.keys(source)) {
      if (name === "default" || hasOwn(exports, name)) continue;
      bind(exports, name, () => source[name]);
    }
  },

  /** The namespace of `id`, checked for the names the import asks for. */
  load(require: EsmRequire, id: string, names: string[]): Bindings {
    const loaded = require(id);
    const isEsm =
      typeof loaded === "object" && loaded !== null && "__esModule" in loaded;
    const namespace = isEsm ? (loaded as Bindings) : commonJsNamespace(loaded);
    for (const name of names) {
      if (name in namespace) continue;
      // Inherited, on a CommonJS module that exports a class instance.
      if (!isEsm && loaded != null && name in Object(loaded)) {
        bind(namespace, name, () => (loaded as Bindings)[name]);
        continue;
      }
      // Half of a circular import: the name may still arrive.
      if (isLoading(require, id)) continue;
      const builtIn = !/^[./]/.test(id);
      throw new SyntaxError(
        `The requested module '${id}' does not provide an export named '${name}'` +
          (builtIn ? " in this playground" : ""),
      );
    }
    return namespace;
  },
};

function isLoading(require: EsmRequire, id: string): boolean {
  try {
    return require.cache?.[require.resolve?.(id) ?? id]?.loaded === false;
  } catch {
    return false;
  }
}
