interface RateLimitRecord {
  count: number;
  resetAt: number;
}

class RateLimitService {
  private store: Map<string, RateLimitRecord> = new Map();
  private cleanupInterval: number = 60000;
  private lastCleanup: number = Date.now();

  private cleanupExpiredRecords(): void {
    const now = Date.now();
    if (now - this.lastCleanup < this.cleanupInterval) return;

    for (const [key, record] of this.store.entries()) {
      if (now > record.resetAt) {
        this.store.delete(key);
      }
    }
    this.lastCleanup = now;
  }

  checkLimit(
    key: string,
    maxRequests: number,
    windowMs: number
  ): { allowed: boolean; remaining: number; resetAt: number; retryAfter?: number } {
    this.cleanupExpiredRecords();

    const now = Date.now();
    const record = this.store.get(key);

    if (!record || now > record.resetAt) {
      this.store.set(key, {
        count: 1,
        resetAt: now + windowMs,
      });
      return {
        allowed: true,
        remaining: maxRequests - 1,
        resetAt: now + windowMs,
      };
    }

    if (record.count >= maxRequests) {
      const retryAfter = Math.ceil((record.resetAt - now) / 1000);
      return {
        allowed: false,
        remaining: 0,
        resetAt: record.resetAt,
        retryAfter,
      };
    }

    record.count++;
    return {
      allowed: true,
      remaining: maxRequests - record.count,
      resetAt: record.resetAt,
    };
  }

  async waitForLimit(
    key: string,
    maxRequests: number,
    windowMs: number
  ): Promise<void> {
    const result = this.checkLimit(key, maxRequests, windowMs);

    if (!result.allowed && result.retryAfter) {
      await new Promise(resolve => setTimeout(resolve, result.retryAfter * 1000));
      return this.waitForLimit(key, maxRequests, windowMs);
    }
  }

  reset(key: string): void {
    this.store.delete(key);
  }

  resetAll(): void {
    this.store.clear();
  }

  getStats(key: string): { count: number; resetAt: number } | null {
    const record = this.store.get(key);
    if (!record) return null;

    const now = Date.now();
    if (now > record.resetAt) {
      this.store.delete(key);
      return null;
    }

    return { count: record.count, resetAt: record.resetAt };
  }
}

export const rateLimitService = new RateLimitService();

export const RateLimits = {
  SCAN_CREATION: { key: 'scan:create', max: 10, window: 60000 },
  AI_ANALYSIS: { key: 'ai:analysis', max: 20, window: 60000 },
  PAYMENT_CREATION: { key: 'payment:create', max: 5, window: 60000 },
  EMAIL_SEND: { key: 'email:send', max: 10, window: 60000 },
  SOCIAL_SCAN: { key: 'social:scan', max: 5, window: 300000 },
  PROFILE_UPDATE: { key: 'profile:update', max: 20, window: 60000 },
  EXPORT_PDF: { key: 'export:pdf', max: 10, window: 60000 },
  EXPORT_CSV: { key: 'export:csv', max: 10, window: 60000 },
} as const;

export function withRateLimit<T extends (...args: any[]) => Promise<any>>(
  fn: T,
  limitConfig: { key: string; max: number; window: number }
): T {
  return (async (...args: Parameters<T>): Promise<ReturnType<T>> => {
    const result = rateLimitService.checkLimit(
      limitConfig.key,
      limitConfig.max,
      limitConfig.window
    );

    if (!result.allowed) {
      const resetDate = new Date(result.resetAt);
      throw new Error(
        `Rate limit exceeded. Please try again at ${resetDate.toLocaleTimeString()}. ` +
        `Retry after ${result.retryAfter} seconds.`
      );
    }

    return fn(...args);
  }) as T;
}

export function getRateLimitStatus(key: string): {
  available: boolean;
  stats: { count: number; resetAt: number } | null;
} {
  const stats = rateLimitService.getStats(key);
  return {
    available: stats === null || Date.now() > stats.resetAt,
    stats,
  };
}
