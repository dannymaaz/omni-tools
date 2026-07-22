import { InitialValuesType, RandomNumberResult } from './types';

const DECIMAL_PRECISION = 100;

/**
 * Generate random numbers within a specified range
 */
export function generateRandomNumbers(
  options: InitialValuesType
): RandomNumberResult {
  const {
    minValue,
    maxValue,
    count,
    allowDecimals,
    allowDuplicates,
    sortResults
  } = options;

  if (minValue >= maxValue) {
    throw new Error('Minimum value must be less than maximum value');
  }

  if (count <= 0) {
    throw new Error('Count must be greater than 0');
  }

  const availableNumbers = allowDuplicates
    ? null
    : createUniqueNumberPool(minValue, maxValue, allowDecimals);

  if (availableNumbers && count > availableNumbers.length) {
    throw new Error(
      'Cannot generate unique numbers: count exceeds available range'
    );
  }

  const numbers: number[] = [];

  if (allowDuplicates) {
    // Generate random numbers with possible duplicates
    for (let i = 0; i < count; i++) {
      const randomNumber = generateRandomNumber(
        minValue,
        maxValue,
        allowDecimals
      );
      numbers.push(randomNumber);
    }
  } else if (availableNumbers) {
    // Shuffle the available numbers
    for (let i = availableNumbers.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [availableNumbers[i], availableNumbers[j]] = [
        availableNumbers[j],
        availableNumbers[i]
      ];
    }

    // Take the first 'count' numbers
    numbers.push(...availableNumbers.slice(0, count));
  }

  // Sort if requested
  if (sortResults) {
    numbers.sort((a, b) => a - b);
  }

  return {
    numbers,
    min: minValue,
    max: maxValue,
    count,
    hasDuplicates: !allowDuplicates && hasDuplicatesInArray(numbers),
    isSorted: sortResults
  };
}

function createUniqueNumberPool(
  min: number,
  max: number,
  allowDecimals: boolean
): number[] {
  if (!allowDecimals) {
    const firstInteger = Math.ceil(min);
    const lastInteger = Math.floor(max);

    return Array.from(
      { length: Math.max(0, lastInteger - firstInteger + 1) },
      (_, index) => firstInteger + index
    );
  }

  const firstHundredth = Math.ceil(min * DECIMAL_PRECISION);
  const lastHundredth = Math.floor(max * DECIMAL_PRECISION);

  return Array.from(
    { length: Math.max(0, lastHundredth - firstHundredth + 1) },
    (_, index) => (firstHundredth + index) / DECIMAL_PRECISION
  );
}

/**
 * Generate a single random number within the specified range
 */
function generateRandomNumber(
  min: number,
  max: number,
  allowDecimals: boolean
): number {
  if (allowDecimals) {
    return Math.random() * (max - min) + min;
  } else {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
}

/**
 * Check if an array has duplicate values
 */
function hasDuplicatesInArray(arr: number[]): boolean {
  const seen = new Set<number>();
  for (const num of arr) {
    if (seen.has(num)) {
      return true;
    }
    seen.add(num);
  }
  return false;
}

/**
 * Format numbers for display
 */
export function formatNumbers(
  numbers: number[],
  separator: string,
  allowDecimals: boolean
): string {
  return numbers
    .map((num) => (allowDecimals ? num.toFixed(2) : Math.round(num).toString()))
    .join(separator);
}

/**
 * Validate input parameters
 */
export function validateInput(options: InitialValuesType): string | null {
  const { minValue, maxValue, count } = options;

  if (minValue >= maxValue) {
    return 'Minimum value must be less than maximum value';
  }

  if (count <= 0) {
    return 'Count must be greater than 0';
  }

  if (count > 10000) {
    return 'Count cannot exceed 10,000';
  }

  if (maxValue - minValue > 1000000) {
    return 'Range cannot exceed 1,000,000';
  }

  return null;
}
