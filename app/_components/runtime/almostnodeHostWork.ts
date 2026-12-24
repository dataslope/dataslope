/**
 * Work the host is doing for a program: a request in flight, a body being
 * read, a digest being computed.
 *
 * Node stays up for these as it does for a timer. Here nothing counted them,
 * so `fetch(url).then(print)` ended its run as soon as the module body
 * returned, and the `print` ran with no run left to print into.
 *
 * The host functions that start such work are wrapped while a run is in
 * flight and put back when it ends. Under Node, where the content sweeps use
 * the same runner, they are the process's own functions.
 */

const BODY_READS = ["arrayBuffer", "blob", "bytes", "formData", "json", "text"];
const SUBTLE_CRYPTO = [
  "decrypt",
  "deriveBits",
  "deriveKey",
  "digest",
  "encrypt",
  "exportKey",
  "generateKey",
  "importKey",
  "sign",
  "unwrapKey",
  "verify",
  "wrapKey",
];
const WASM = ["compile", "compileStreaming", "instantiate", "instantiateStreaming"];

type Owner = Record<PropertyKey, unknown>;

/** Every host function that returns a promise for work done outside the
 *  program. */
function hostFunctions(): Array<[owner: Owner | undefined, names: string[]]> {
  const scope = globalThis as unknown as Owner;
  const prototypeOf = (name: string) =>
    (scope[name] as { prototype: Owner } | undefined)?.prototype;
  return [
    [scope, ["fetch"]],
    [prototypeOf("Response"), BODY_READS],
    [prototypeOf("Request"), BODY_READS],
    [prototypeOf("Blob"), BODY_READS],
    [prototypeOf("ReadableStream"), ["pipeTo"]],
    [prototypeOf("ReadableStreamDefaultReader"), ["read"]],
    [prototypeOf("ReadableStreamBYOBReader"), ["read"]],
    [prototypeOf("SubtleCrypto"), SUBTLE_CRYPTO],
    [scope.WebAssembly as Owner | undefined, WASM],
  ];
}

export class HostWork {
  /** One entry per operation that has not settled. */
  private readonly open = new Set<object>();
  private restore: Array<() => void> = [];

  /** Operations in flight, each of which holds the run open. */
  get pending(): number {
    return this.open.size;
  }

  begin(): void {
    this.end();
    const hold = (work: unknown) => this.hold(work);
    for (const [owner, names] of hostFunctions()) {
      for (const name of names) this.wrap(owner, name, hold);
    }
    // `for await (const chunk of body)` reads through an iterator rather
    // than a reader, so it is the iterator's `next` that has to be held.
    const streams = globalThis.ReadableStream?.prototype as unknown as Owner | undefined;
    for (const name of ["values", Symbol.asyncIterator]) {
      this.wrap(streams, name, (result) => {
        const iterator = result as { next: (...args: unknown[]) => unknown };
        const next = iterator.next.bind(iterator);
        iterator.next = (...args) => this.hold(next(...args));
        return iterator;
      });
    }
  }

  /** Put the host functions back. Whatever is still in flight belongs to a
   *  run that is over, so its promise stays pending for good rather than
   *  waking code that would print into the next run. */
  end(): void {
    for (const undo of this.restore) undo();
    this.restore = [];
    this.open.clear();
  }

  private wrap(
    owner: Owner | undefined,
    name: PropertyKey,
    adapt: (result: unknown) => unknown,
  ): void {
    const original = owner?.[name];
    if (!owner || typeof original !== "function") return;
    // Undefined where the function is inherited, as a worker's `fetch` is.
    const descriptor = Object.getOwnPropertyDescriptor(owner, name);
    if (descriptor && !descriptor.configurable) return;
    // A method, so that it cannot be constructed, like the one it covers.
    const { wrapped } = {
      wrapped(this: unknown, ...args: unknown[]) {
        return adapt(Reflect.apply(original, this, args));
      },
    };
    for (const property of ["name", "length"] as const) {
      Object.defineProperty(wrapped, property, {
        value: (original as unknown as Owner)[property],
        configurable: true,
      });
    }
    Object.defineProperty(owner, name, {
      configurable: true,
      enumerable: descriptor?.enumerable ?? false,
      writable: true,
      value: wrapped,
    });
    this.restore.push(() => {
      if (descriptor) Object.defineProperty(owner, name, descriptor);
      else delete owner[name];
    });
  }

  /** A promise that settles as `work` does. The program gets this one and
   *  not `work`, because watching `work` marks it as handled, and a failed
   *  `fetch` nobody caught would go unreported. */
  private hold(work: unknown): unknown {
    if (!(work instanceof Promise)) return work;
    const ticket = {};
    this.open.add(ticket);
    return new Promise((resolve, reject) => {
      work.then(
        (value) => {
          if (this.open.delete(ticket)) resolve(value);
        },
        (reason: unknown) => {
          if (this.open.delete(ticket)) reject(reason);
        },
      );
    });
  }
}
