import { RateLimiter } from '../core/RateLimiter';

describe('User & IP Rate Limiter Tests', () => {
  test('Debounces requests sent within requestDebounceMs window', () => {
    const res1 = RateLimiter.checkRateLimit('user_test_1', '127.0.0.1');
    expect(res1.allowed).toBe(true);

    const res2 = RateLimiter.checkRateLimit('user_test_1', '127.0.0.1');
    expect(res2.allowed).toBe(false);
    expect(res2.reason).toContain('debounced');
  });
});
