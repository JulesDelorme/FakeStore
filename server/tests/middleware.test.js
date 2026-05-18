/**
 * Unit tests for validate.js helpers — no HTTP, no DB.
 */
const { isValidEmail, isValidString, isValidNumber, sanitize } = require('../middleware/validate');

describe('isValidEmail', () => {
    test('returns true for a standard valid email', () => {
        expect(isValidEmail('user@example.com')).toBe(true);
    });

    test('returns true for email with subdomain', () => {
        expect(isValidEmail('user@mail.example.co.uk')).toBe(true);
    });

    test('returns true for email with plus tag', () => {
        expect(isValidEmail('user+tag@example.com')).toBe(true);
    });

    test('returns true for email with surrounding whitespace (trimmed internally)', () => {
        expect(isValidEmail('  user@example.com  ')).toBe(true);
    });

    test('returns false for email missing @', () => {
        expect(isValidEmail('userexample.com')).toBe(false);
    });

    test('returns false for email missing domain', () => {
        expect(isValidEmail('user@')).toBe(false);
    });

    test('returns false for email missing TLD', () => {
        expect(isValidEmail('user@example')).toBe(false);
    });

    test('returns false for empty string', () => {
        expect(isValidEmail('')).toBe(false);
    });

    test('returns false for non-string (number)', () => {
        expect(isValidEmail(42)).toBe(false);
    });

    test('returns false for null', () => {
        expect(isValidEmail(null)).toBe(false);
    });

    test('returns false for undefined', () => {
        expect(isValidEmail(undefined)).toBe(false);
    });

    test('returns false for object', () => {
        expect(isValidEmail({})).toBe(false);
    });
});

describe('isValidString', () => {
    test('returns true for string within default range', () => {
        expect(isValidString('hello')).toBe(true);
    });

    test('returns true when length equals min', () => {
        expect(isValidString('ab', { min: 2, max: 10 })).toBe(true);
    });

    test('returns true when length equals max', () => {
        expect(isValidString('abcde', { min: 1, max: 5 })).toBe(true);
    });

    test('returns false when string is shorter than min after trim', () => {
        expect(isValidString('a', { min: 2, max: 10 })).toBe(false);
    });

    test('returns false when string exceeds max length', () => {
        expect(isValidString('hello world', { min: 1, max: 5 })).toBe(false);
    });

    test('returns false for empty string with default min 1', () => {
        expect(isValidString('')).toBe(false);
    });

    test('trimming is applied before length check', () => {
        // '  a  ' trimmed is 'a' (length 1), min is 2 → false
        expect(isValidString('  a  ', { min: 2 })).toBe(false);
    });

    test('returns false for non-string (number)', () => {
        expect(isValidString(123)).toBe(false);
    });

    test('returns false for null', () => {
        expect(isValidString(null)).toBe(false);
    });

    test('returns false for undefined', () => {
        expect(isValidString(undefined)).toBe(false);
    });

    test('returns false for array', () => {
        expect(isValidString(['hello'])).toBe(false);
    });
});

describe('isValidNumber', () => {
    test('returns true for a plain integer', () => {
        expect(isValidNumber(5)).toBe(true);
    });

    test('returns true for a float', () => {
        expect(isValidNumber(3.14)).toBe(true);
    });

    test('returns true for number at min boundary', () => {
        expect(isValidNumber(0, { min: 0, max: 100 })).toBe(true);
    });

    test('returns true for number at max boundary', () => {
        expect(isValidNumber(100, { min: 0, max: 100 })).toBe(true);
    });

    test('returns false for number below min', () => {
        expect(isValidNumber(-1, { min: 0, max: 100 })).toBe(false);
    });

    test('returns false for number above max', () => {
        expect(isValidNumber(101, { min: 0, max: 100 })).toBe(false);
    });

    test('parses a numeric string correctly', () => {
        expect(isValidNumber('42', { min: 0, max: 100 })).toBe(true);
    });

    test('parses a float string correctly', () => {
        expect(isValidNumber('3.14', { min: 0, max: 10 })).toBe(true);
    });

    test('returns false for a non-numeric string', () => {
        expect(isValidNumber('abc')).toBe(false);
    });

    test('returns false for NaN', () => {
        expect(isValidNumber(NaN)).toBe(false);
    });

    test('returns false for null', () => {
        expect(isValidNumber(null)).toBe(false);
    });

    test('returns false for undefined', () => {
        expect(isValidNumber(undefined)).toBe(false);
    });
});

describe('sanitize', () => {
    test('trims leading and trailing whitespace', () => {
        expect(sanitize('  hello  ')).toBe('hello');
    });

    test('strips a simple HTML tag', () => {
        expect(sanitize('<b>bold</b>')).toBe('bold');
    });

    test('strips a script tag', () => {
        expect(sanitize('<script>alert("xss")</script>')).toBe('alert("xss")');
    });

    test('strips multiple nested tags', () => {
        expect(sanitize('<div><p>text</p></div>')).toBe('text');
    });

    test('leaves plain text unchanged', () => {
        expect(sanitize('hello world')).toBe('hello world');
    });

    test('returns empty string for non-string input (number)', () => {
        expect(sanitize(42)).toBe('');
    });

    test('returns empty string for null', () => {
        expect(sanitize(null)).toBe('');
    });

    test('returns empty string for undefined', () => {
        expect(sanitize(undefined)).toBe('');
    });

    test('handles self-closing tags', () => {
        expect(sanitize('line1<br/>line2')).toBe('line1line2');
    });

    test('handles tags with attributes', () => {
        expect(sanitize('<a href="https://evil.com">click</a>')).toBe('click');
    });
});
