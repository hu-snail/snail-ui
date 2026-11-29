/**
 * sn-icon-color-vars unit tests — the query-free literal fallback for MP
 * icon stroke colors (AUI-UNI-FB-023).
 *
 * Behavior contract: concrete colors pass through; `var()` references resolve
 * through the literal mirror of the token layers; unknown names and
 * `currentColor` return null (the caller keeps its own last-resort ink).
 */
import { describe, expect, it } from 'vitest';
import { resolveIconColorVar, snIconColorVarNames } from './sn-icon-color-vars';

describe('resolveIconColorVar', () => {
  it('passes concrete colors through untouched', () => {
    expect(resolveIconColorVar('#ffffff')).toBe('#ffffff');
    expect(resolveIconColorVar(' rgba(0, 0, 0, 0.75) ')).toBe('rgba(0, 0, 0, 0.75)');
    expect(resolveIconColorVar('black')).toBe('black');
  });

  it('returns null for currentColor and empty values', () => {
    expect(resolveIconColorVar('currentColor')).toBeNull();
    expect(resolveIconColorVar('CURRENTCOLOR')).toBeNull();
    expect(resolveIconColorVar('')).toBeNull();
    expect(resolveIconColorVar('   ')).toBeNull();
  });

  it('resolves sn-mp token references in the light theme', () => {
    expect(resolveIconColorVar('var(--sn-mp-color-text-on-primary)')).toBe('#ffffff');
    expect(resolveIconColorVar('var(--sn-mp-color-action-primary)')).toBe('#1677ff');
    expect(resolveIconColorVar('var(--sn-mp-color-text-primary)')).toBe('#18181b');
    expect(resolveIconColorVar('var(--sn-mp-color-feedback-danger)')).toBe('#ef4444');
  });

  it('resolves aui token references (web parity aliases)', () => {
    expect(resolveIconColorVar('var(--aui-color-action-primary)')).toBe('#1677ff');
    expect(resolveIconColorVar('var(--aui-color-text-on-primary)')).toBe('#ffffff');
  });

  it('uses the dark literals for re-declared tokens', () => {
    expect(resolveIconColorVar('var(--sn-mp-color-text-primary)', 'dark')).toBe('#fafafa');
    expect(resolveIconColorVar('var(--sn-mp-color-background-surface)', 'dark')).toBe('#09090b');
    // Brand hues keep their identity across themes.
    expect(resolveIconColorVar('var(--sn-mp-color-action-primary)', 'dark')).toBe('#1677ff');
    // The light default still applies to tokens dark never re-declares.
    expect(resolveIconColorVar('var(--sn-mp-color-text-on-primary)', 'dark')).toBe('#ffffff');
  });

  it('falls through to the var fallback argument when the name is unknown', () => {
    expect(resolveIconColorVar('var(--sn-mp-not-a-token, #ff0000)')).toBe('#ff0000');
    expect(resolveIconColorVar('var(--sn-mp-not-a-token, var(--sn-mp-color-action-primary))')).toBe('#1677ff');
  });

  it('returns null for unknown names without a fallback', () => {
    expect(resolveIconColorVar('var(--sn-mp-not-a-token)')).toBeNull();
    expect(resolveIconColorVar('some garbage')).toBeNull();
  });
});

describe('snIconColorVarNames', () => {
  it('covers the tokens an icon inherits from sn-button variants', () => {
    const names = snIconColorVarNames();
    // sn-button paints icons through these three channels (solid / on-primary,
    // soft variant hue, plain variant hue).
    expect(names).toContain('--sn-mp-color-text-on-primary');
    expect(names).toContain('--sn-mp-color-action-primary');
    expect(names).toContain('--sn-mp-color-text-primary');
  });
});
