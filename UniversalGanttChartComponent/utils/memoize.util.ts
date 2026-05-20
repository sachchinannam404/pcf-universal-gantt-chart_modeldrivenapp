/**
 * Memoization Utility
 */

export interface IMemoizeOptions {
  maxSize?: number;
  ttl?: number;
  keyGenerator?: (...args: any[]) => string;
}

export function memoize<T extends (...args: any[]) => any>(
  fn: T,
  options: IMemoizeOptions = {}
): T {
  const { maxSize = 50, keyGenerator = defaultKeyGenerator } = options;

  const cache = new Map<string, any>();
  const keyOrder: string[] = [];

  return ((...args: any[]) => {
    const key = keyGenerator(...args);

    if (cache.has(key)) {
      return cache.get(key);
    }

    const result = fn(...args);
    cache.set(key, result);
    keyOrder.push(key);

    if (cache.size > maxSize) {
      const lruKey = keyOrder.shift();
      if (lruKey) cache.delete(lruKey);
    }

    return result;
  }) as T;
}

export function memoizeAsync<T extends (...args: any[]) => Promise<any>>(
  fn: T,
  options: IMemoizeOptions = {}
): T {
  const {
    maxSize = 50,
    ttl = 300000,
    keyGenerator = defaultKeyGenerator,
  } = options;

  interface ICacheEntry {
    value: Promise<any>;
    timestamp: number;
  }

  const cache = new Map<string, ICacheEntry>();
  const keyOrder: string[] = [];

  return (async (...args: any[]) => {
    const key = keyGenerator(...args);
    const entry = cache.get(key);

    if (entry && Date.now() - entry.timestamp < ttl) {
      return entry.value;
    }

    const promise = fn(...args);
    cache.set(key, { value: promise, timestamp: Date.now() });
    keyOrder.push(key);

    if (cache.size > maxSize) {
      const lruKey = keyOrder.shift();
      if (lruKey) cache.delete(lruKey);
    }

    return promise;
  }) as T;
}

function defaultKeyGenerator(...args: any[]): string {
  return args
    .map((arg) => {
      if (typeof arg === "object") {
        return JSON.stringify(arg);
      }
      return String(arg);
    })
    .join("|");
}
