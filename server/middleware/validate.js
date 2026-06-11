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

/**
 * Validates a shipping address object. Returns null if valid, error string if not.
 */
function validateShippingAddress(addr) {
    if (!addr || typeof addr !== 'object') return 'Adresse de livraison manquante.';
    if (!isValidString(addr.firstName, { min: 1, max: 50 })) return 'Prénom invalide.';
    if (!isValidString(addr.lastName, { min: 1, max: 50 })) return 'Nom invalide.';
    if (!isValidString(addr.address, { min: 1, max: 200 })) return 'Adresse invalide.';
    if (!isValidString(addr.city, { min: 1, max: 100 })) return 'Ville invalide.';
    if (!isValidString(addr.zipCode, { min: 1, max: 20 })) return 'Code postal invalide.';
    return null;
}

module.exports = { isValidEmail, isValidString, isValidNumber, sanitize, validateShippingAddress };
