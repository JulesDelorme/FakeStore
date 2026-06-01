const { PRODUCTS } = require('../data/products');

function roundCurrency(value) {
    return Math.round((value + Number.EPSILON) * 100) / 100;
}

function normalizeOrderItems(items) {
    if (!Array.isArray(items) || items.length === 0) {
        return { error: 'Order items are required.' };
    }

    const normalizedItems = [];

    for (const item of items) {
        const productId = Number.parseInt(item?.productId ?? item?.id, 10);
        const quantity = Number.parseInt(item?.quantity, 10);

        if (!Number.isInteger(productId) || productId <= 0) {
            return { error: 'Each order item must include a valid product id.' };
        }

        if (!Number.isInteger(quantity) || quantity <= 0) {
            return { error: 'Each order item must include a valid quantity.' };
        }

        const product = PRODUCTS.find(p => p.id === productId);

        if (!product) {
            return { error: `Product ${productId} was not found.` };
        }

        normalizedItems.push({
            id: product.id,
            productId: product.id,
            name: product.name,
            price: roundCurrency(product.price),
            quantity
        });
    }

    return { items: normalizedItems };
}

function calculateOrderTotal(items) {
    const subtotal = roundCurrency(items.reduce((sum, item) => sum + (item.price * item.quantity), 0));
    const tax = roundCurrency(subtotal * 0.20);
    return { subtotal, tax, total: roundCurrency(subtotal + tax) };
}

module.exports = { roundCurrency, normalizeOrderItems, calculateOrderTotal };
