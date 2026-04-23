/**
 * Input validation helpers.
 * Lightweight validators for common patterns — no external dependency.
 */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validates an email address format.
 */
function isValidEmail(email) {
    return typeof email === 'string' && EMAIL_REGEX.test(email.trim());
}

/**
 * Validates that a string is non-empty and within a length range.
 */
function isValidString(value, { min = 1, max = 1000 } = {}) {
    if (typeof value !== 'string') return false;
    const trimmed = value.trim();
    return trimmed.length >= min && trimmed.length <= max;
}

/**
 * Validates that a number is within a range.
 */
function isValidNumber(value, { min = -Infinity, max = Infinity } = {}) {
    const num = typeof value === 'string' ? parseFloat(value) : value;
    return typeof num === 'number' && !isNaN(num) && num >= min && num <= max;
}

/**
 * Sanitizes a string by trimming whitespace and removing HTML tags.
 */
function sanitize(value) {
    if (typeof value !== 'string') return '';
    return value.trim().replace(/<[^>]*>/g, '');
}

module.exports = { isValidEmail, isValidString, isValidNumber, sanitize };
