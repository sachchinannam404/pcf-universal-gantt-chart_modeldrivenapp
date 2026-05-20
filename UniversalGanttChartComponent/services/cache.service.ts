/**
 * Generic LRU Cache Service
 */

export interface ICacheEntry<T> {
  value: T;
  timestamp: number;
  hits: number;
}

export interface ICacheStats {
  size: number;
  hits: number;
  misses: number;
  evictions: number;
}

export class CacheService<T = any> {
  private cache: Map<string, ICacheEntry<T>> = new Map();
  private keyOrder: string[] = [];
  private stats: ICacheStats = {
    size: 0,
    hits: 0,
    misses: 0,
    evictions: 0,
  };

  constructor(private maxSize: number = 100, private ttlMs: number = 300000) {}

  get(key: string): T | null {
    const entry = this.cache.get(key);

    if (!entry) {
      this.stats.misses++;
      return null;
    }

    if (Date.now() - entry.timestamp > this.ttlMs) {
      this.cache.delete(key);
      this.removeKeyFromOrder(key);
      this.stats.misses++;
      return null;
    }

    this.removeKeyFromOrder(key);
    this.keyOrder.push(key);

    entry.hits++;
    this.stats.hits++;
    return entry.value;
  }

  set(key: string, value: T): void {
    if (this.cache.has(key)) {
      this.removeKeyFromOrder(key);
    }

    this.cache.set(key, {
      value,
      timestamp: Date.now(),
      hits: 0,
    });

    this.keyOrder.push(key);
    this.stats.size = this.cache.size;

    if (this.cache.size > this.maxSize) {
      const lruKey = this.keyOrder.shift();
      if (lruKey) {
        this.cache.delete(lruKey);
        this.stats.evictions++;
      }
    }

    this.stats.size = this.cache.size;
  }

  async getOrExecute(key: string, executor: () => Promise<T>): Promise<T> {
    const cached = this.get(key);
    if (cached !== null) {
      return cached;
    }

    const value = await executor();
    this.set(key, value);
    return value;
  }

  getOrExecuteSync(key: string, executor: () => T): T {
    const cached = this.get(key);
    if (cached !== null) {
      return cached;
    }

    const value = executor();
    this.set(key, value);
    return value;
  }

  clear(): void {
    this.cache.clear();
    this.keyOrder = [];
    this.stats = { size: 0, hits: 0, misses: 0, evictions: 0 };
  }

  delete(key: string): boolean {
    const deleted = this.cache.delete(key);
    if (deleted) {
      this.removeKeyFromOrder(key);
      this.stats.size = this.cache.size;
    }
    return deleted;
  }

  has(key: string): boolean {
    return this.get(key) !== null;
  }

  getStats(): ICacheStats {
    return { ...this.stats };
  }

  getHitRate(): number {
    const total = this.stats.hits + this.stats.misses;
    return total === 0 ? 0 : (this.stats.hits / total) * 100;
  }

  keys(): string[] {
    return Array.from(this.cache.keys());
  }

  setTTL(ttlMs: number): void {
    this.ttlMs = ttlMs;
  }

  setMaxSize(maxSize: number): void {
    this.maxSize = maxSize;
  }

  private removeKeyFromOrder(key: string): void {
    const index = this.keyOrder.indexOf(key);
    if (index > -1) {
      this.keyOrder.splice(index, 1);
    }
  }
}
