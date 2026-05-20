/**
 * Retry Service with Exponential Backoff
 */

export interface IRetryOptions {
  maxRetries?: number;
  initialDelayMs?: number;
  backoffMultiplier?: number;
  shouldRetry?: (error: any) => boolean;
  onRetry?: (attempt: number, error: any) => void;
}

export class RetryService {
  static async execute<T>(
    fn: () => Promise<T>,
    options: IRetryOptions = {}
  ): Promise<T> {
    const {
      maxRetries = 3,
      initialDelayMs = 1000,
      backoffMultiplier = 2,
      shouldRetry = () => true,
      onRetry,
    } = options;

    let lastError: any;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await fn();
      } catch (error) {
        lastError = error;

        if (!shouldRetry(error) || attempt === maxRetries) {
          throw error;
        }

        const delayMs =
          initialDelayMs * Math.pow(backoffMultiplier, attempt);
        onRetry?.(attempt + 1, error);

        await this.delay(delayMs);
      }
    }

    throw lastError;
  }

  static async executeWithJitter<T>(
    fn: () => Promise<T>,
    options: IRetryOptions = {}
  ): Promise<T> {
    const {
      maxRetries = 3,
      initialDelayMs = 1000,
      backoffMultiplier = 2,
      shouldRetry = () => true,
      onRetry,
    } = options;

    let lastError: any;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await fn();
      } catch (error) {
        lastError = error;

        if (!shouldRetry(error) || attempt === maxRetries) {
          throw error;
        }

        const baseDelay = initialDelayMs * Math.pow(backoffMultiplier, attempt);
        const jitter = Math.random() * baseDelay * 0.1;
        const delayMs = baseDelay + jitter;

        onRetry?.(attempt + 1, error);
        await this.delay(delayMs);
      }
    }

    throw lastError;
  }

  static async executeSeries<T>(
    functions: (() => Promise<T>)[],
    options: IRetryOptions = {}
  ): Promise<T[]> {
    const results: T[] = [];

    for (const fn of functions) {
      const result = await this.execute(fn, options);
      results.push(result);
    }

    return results;
  }

  static async executeParallel<T>(
    functions: (() => Promise<T>)[],
    options: IRetryOptions = {}
  ): Promise<T[]> {
    return Promise.all(functions.map((fn) => this.execute(fn, options)));
  }

  private static delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
