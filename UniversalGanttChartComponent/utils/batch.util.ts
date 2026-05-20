/**
 * Batch Processing Utility
 */

export interface IBatchOptions {
  batchSize?: number;
  delayMs?: number;
  onProgress?: (current: number, total: number) => void;
}

export async function processBatch<T, R>(
  items: T[],
  processor: (batch: T[]) => Promise<R[]>,
  options: IBatchOptions = {}
): Promise<R[]> {
  const { batchSize = 100, delayMs = 0, onProgress } = options;
  const results: R[] = [];

  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize);
    const batchResults = await processor(batch);
    results.push(...batchResults);

    onProgress?.(Math.min(i + batchSize, items.length), items.length);

    if (delayMs > 0 && i + batchSize < items.length) {
      await delay(delayMs);
    }
  }

  return results;
}

export async function processBatchMap<T, R>(
  items: T[],
  mapper: (item: T) => Promise<R>,
  options: IBatchOptions = {}
): Promise<R[]> {
  return processBatch(
    items,
    async (batch) => Promise.all(batch.map(mapper)),
    options
  );
}

export async function processBatchFilter<T>(
  items: T[],
  predicate: (item: T) => Promise<boolean>,
  options: IBatchOptions = {}
): Promise<T[]> {
  return processBatch(
    items,
    async (batch) => {
      const results = await Promise.all(batch.map(predicate));
      return batch.filter((_, i) => results[i]);
    },
    options
  );
}

export async function processBatchReduce<T, R>(
  items: T[],
  reducer: (acc: R, item: T) => Promise<R>,
  initialValue: R,
  options: IBatchOptions = {}
): Promise<R> {
  let accumulator = initialValue;

  await processBatch(
    items,
    async (batch) => {
      for (const item of batch) {
        accumulator = await reducer(accumulator, item);
      }
      return [];
    },
    options
  );

  return accumulator;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
