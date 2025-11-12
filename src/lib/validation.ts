/**
 * Validation utilities for API routes
 */

export interface ValidationError {
  field: string;
  message: string;
}

/**
 * Validates that a value is a non-empty string
 */
export function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * Validates string length
 */
export function validateStringLength(
  value: string,
  minLength: number,
  maxLength: number
): ValidationError | null {
  if (value.length < minLength) {
    return {
      field: 'value',
      message: `Must be at least ${minLength} characters`,
    };
  }
  if (value.length > maxLength) {
    return {
      field: 'value',
      message: `Must be at most ${maxLength} characters`,
    };
  }
  return null;
}

/**
 * Validates email format
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validates Firebase ID token format
 */
export function isValidIdToken(token: unknown): token is string {
  return typeof token === 'string' && token.length > 0 && token.split('.').length === 3;
}

/**
 * Sanitizes user input by trimming and limiting length
 */
export function sanitizeInput(input: string, maxLength: number = 10000): string {
  return input.trim().slice(0, maxLength);
}

/**
 * Validates request body has required fields
 */
export function validateRequiredFields(
  body: unknown,
  requiredFields: string[]
): ValidationError[] {
  const errors: ValidationError[] = [];

  if (!body || typeof body !== 'object') {
    return [{ field: 'body', message: 'Request body must be an object' }];
  }

  const bodyObj = body as Record<string, unknown>;

  for (const field of requiredFields) {
    if (!(field in bodyObj) || bodyObj[field] === undefined || bodyObj[field] === null) {
      errors.push({ field, message: `${field} is required` });
    }
  }

  return errors;
}
