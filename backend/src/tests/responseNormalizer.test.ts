import { ResponseNormalizer } from '../core/ResponseNormalizer';

describe('Response Normalizer Tests', () => {
  test('Creates standard success structure with required metadata', () => {
    const norm = ResponseNormalizer.success({ foo: 'bar' }, 'API.SH', 'LIVE', false);
    expect(norm.success).toBe(true);
    expect(norm.data).toEqual({ foo: 'bar' });
    expect(norm.source).toBe('API.SH');
    expect(norm.freshness).toBe('LIVE');
    expect(norm.isCached).toBe(false);
    expect(typeof norm.fetchedAt).toBe('string');
  });

  test('Creates standard error structure', () => {
    const norm = ResponseNormalizer.error('Unauthorized API key', 'INVALID_KEY', 'Qrail');
    expect(norm.success).toBe(false);
    expect(norm.errorCode).toBe('INVALID_KEY');
    expect(norm.errorMessage).toBe('Unauthorized API key');
    expect(norm.source).toBe('Qrail');
  });
});
