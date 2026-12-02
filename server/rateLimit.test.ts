import { afterEach, describe, expect, it, vi } from "vitest";
import { RateLimiter } from "./_core/rateLimit";

describe("RateLimiter", () => {
  afterEach(() => vi.useRealTimers());

  it("allows up to max hits then limits", () => {
    const rl = new RateLimiter(3, 60_000);
    expect(rl.hit("a")).toBe(0);
    expect(rl.hit("a")).toBe(0);
    expect(rl.hit("a")).toBe(0);
    expect(rl.hit("a")).toBeGreaterThan(0);
  });

  it("tracks keys independently", () => {
    const rl = new RateLimiter(1, 60_000);
    expect(rl.hit("a")).toBe(0);
    expect(rl.hit("a")).toBeGreaterThan(0);
    expect(rl.hit("b")).toBe(0);
  });

  it("resets after the window", () => {
    vi.useFakeTimers();
    const rl = new RateLimiter(1, 1000);
    expect(rl.hit("a")).toBe(0);
    expect(rl.hit("a")).toBeGreaterThan(0);
    vi.advanceTimersByTime(1001);
    expect(rl.hit("a")).toBe(0);
  });
});
