import type { NextFunction, Request, Response } from "express";

type Bucket = { count: number; resetAt: number };

/** Small in-memory fixed-window limiter (single instance). */
export class RateLimiter {
  private buckets = new Map<string, Bucket>();

  constructor(
    private max: number,
    private windowMs: number
  ) {
    setInterval(() => {
      const now = Date.now();
      this.buckets.forEach((b, k) => {
        if (b.resetAt <= now) this.buckets.delete(k);
      });
    }, 60_000).unref();
  }

  /** Returns seconds to wait if limited, otherwise 0. */
  hit(key: string): number {
    const now = Date.now();
    const b = this.buckets.get(key);
    if (!b || b.resetAt <= now) {
      this.buckets.set(key, { count: 1, resetAt: now + this.windowMs });
      return 0;
    }
    b.count++;
    return b.count > this.max ? Math.ceil((b.resetAt - now) / 1000) : 0;
  }
}

export function expressRateLimit(max: number, windowMs: number) {
  const limiter = new RateLimiter(max, windowMs);
  return (req: Request, res: Response, next: NextFunction) => {
    const wait = limiter.hit(req.ip || "unknown");
    if (wait > 0) {
      res.set("Retry-After", String(wait));
      res.status(429).json({ error: "Too many requests, please try again later" });
      return;
    }
    next();
  };
}
