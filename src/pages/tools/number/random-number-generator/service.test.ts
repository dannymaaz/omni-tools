import { describe, expect, it } from 'vitest';
import { generateRandomNumbers } from './service';
import { InitialValuesType } from './types';

const createOptions = (
  overrides: Partial<InitialValuesType> = {}
): InitialValuesType => ({
  minValue: 0,
  maxValue: 1,
  count: 1,
  allowDecimals: true,
  allowDuplicates: false,
  sortResults: false,
  separator: ',',
  ...overrides
});

describe('generateRandomNumbers', () => {
  it('keeps every unique decimal within the inclusive range', () => {
    const result = generateRandomNumbers(
      createOptions({ count: 101, sortResults: true })
    );

    expect(result.numbers).toHaveLength(101);
    expect(result.numbers[0]).toBe(0);
    expect(result.numbers.at(-1)).toBe(1);
    expect(result.numbers.every((number) => number >= 0 && number <= 1)).toBe(
      true
    );
    expect(new Set(result.numbers).size).toBe(result.numbers.length);
  });

  it('allows valid unique decimal counts that exceed the integer capacity', () => {
    expect(() =>
      generateRandomNumbers(createOptions({ count: 3 }))
    ).not.toThrow();
  });

  it('rejects a unique decimal count larger than the hundredth domain', () => {
    expect(() =>
      generateRandomNumbers(createOptions({ count: 102 }))
    ).toThrow(
      'Cannot generate unique numbers: count exceeds available range'
    );
  });

  it('uses only hundredths contained by fractional bounds', () => {
    const result = generateRandomNumbers(
      createOptions({
        minValue: 0.005,
        maxValue: 0.025,
        count: 2,
        sortResults: true
      })
    );

    expect(result.numbers).toEqual([0.01, 0.02]);
  });

  it('preserves inclusive unique integer generation', () => {
    const result = generateRandomNumbers(
      createOptions({
        minValue: 0,
        maxValue: 1,
        count: 2,
        allowDecimals: false,
        sortResults: true
      })
    );

    expect(result.numbers).toEqual([0, 1]);
  });
});
