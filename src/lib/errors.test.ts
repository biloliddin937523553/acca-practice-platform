import { describe, expect, it } from 'vitest';
import { uiErrorMessage } from '@/lib/errors';

describe('uiErrorMessage', () => {
  it('returns fallback message for unknown errors', () => {
    expect(uiErrorMessage(new Error('random error'))).toBe('random error');
    expect(uiErrorMessage(null)).toBe('Something went wrong. Please try again.');
    expect(uiErrorMessage(undefined)).toBe('Something went wrong. Please try again.');
    expect(uiErrorMessage({})).toBe('Something went wrong. Please try again.');
  });

  it('maps missing table errors', () => {
    const result = uiErrorMessage(new Error('relation "public.conversations" does not exist'));
    expect(result).toContain('cloud tables');
  });

  it('maps banned errors', () => {
    const result = uiErrorMessage(new Error('user is banned'));
    expect(result).toContain('banned');
  });

  it('maps network errors', () => {
    const result = uiErrorMessage(new Error('Failed to fetch'));
    expect(result).toContain('Could not reach');
  });

  it('maps invalid credentials', () => {
    const result = uiErrorMessage(new Error('Invalid login credentials'));
    expect(result).toBe('The email or password is not correct.');
  });

  it('maps email not confirmed', () => {
    const result = uiErrorMessage(new Error('Email not confirmed'));
    expect(result).toContain('confirm your address');
  });

  it('maps user already registered', () => {
    const result = uiErrorMessage(new Error('User already registered'));
    expect(result).toContain('An account already exists');
  });

  it('maps password too short', () => {
    const result = uiErrorMessage(new Error('Password should be at least 6 characters'));
    expect(result).toContain('at least 6 characters');
  });
});
