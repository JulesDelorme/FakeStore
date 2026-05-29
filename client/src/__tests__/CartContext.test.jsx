import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CartProvider, useCart } from '@/context/CartContext';

// ── Helper component that exposes cart actions ───────────────────────────────
function CartConsumer() {
    const { cart, cartCount, cartTotal, addToCart, removeFromCart, updateQuantity, clearCart } = useCart();
    return (
        <div>
            <span data-testid="count">{cartCount}</span>
            <span data-testid="total">{cartTotal.toFixed(2)}</span>
            <ul>
                {cart.map(item => (
                    <li key={item.id} data-testid={`item-${item.id}`}>
                        {item.name} x{item.quantity}
                    </li>
                ))}
            </ul>
            <button onClick={() => addToCart({ id: 1, name: 'Tensiomètre', price: 49.99, stock: 10 })}>
                add-1
            </button>
            <button onClick={() => addToCart({ id: 2, name: 'Stéthoscope', price: 89.99, stock: 5 })}>
                add-2
            </button>
            <button onClick={() => removeFromCart(1)}>remove-1</button>
            <button onClick={() => updateQuantity(1, 3)}>qty-3</button>
            <button onClick={() => clearCart()}>clear</button>
        </div>
    );
}

function renderCart() {
    return render(
        <CartProvider>
            <CartConsumer />
        </CartProvider>
    );
}

// ── Tests ────────────────────────────────────────────────────────────────────

describe('CartContext', () => {
    beforeEach(() => localStorage.clear());

    test('starts empty', () => {
        renderCart();
        expect(screen.getByTestId('count').textContent).toBe('0');
        expect(screen.getByTestId('total').textContent).toBe('0.00');
    });

    test('addToCart adds a product', async () => {
        renderCart();
        await userEvent.click(screen.getByText('add-1'));
        expect(screen.getByTestId('count').textContent).toBe('1');
        expect(screen.getByTestId('item-1').textContent).toBe('Tensiomètre x1');
    });

    test('addToCart increments quantity for duplicate product', async () => {
        renderCart();
        await userEvent.click(screen.getByText('add-1'));
        await userEvent.click(screen.getByText('add-1'));
        expect(screen.getByTestId('count').textContent).toBe('2');
        expect(screen.getByTestId('item-1').textContent).toBe('Tensiomètre x2');
    });

    test('cartTotal sums all items correctly', async () => {
        renderCart();
        await userEvent.click(screen.getByText('add-1')); // 49.99
        await userEvent.click(screen.getByText('add-2')); // 89.99
        expect(screen.getByTestId('total').textContent).toBe('139.98');
    });

    test('removeFromCart removes a specific product', async () => {
        renderCart();
        await userEvent.click(screen.getByText('add-1'));
        await userEvent.click(screen.getByText('add-2'));
        await userEvent.click(screen.getByText('remove-1'));
        expect(screen.queryByTestId('item-1')).toBeNull();
        expect(screen.getByTestId('item-2')).toBeTruthy();
        expect(screen.getByTestId('count').textContent).toBe('1');
    });

    test('updateQuantity sets the quantity correctly', async () => {
        renderCart();
        await userEvent.click(screen.getByText('add-1'));
        await userEvent.click(screen.getByText('qty-3'));
        expect(screen.getByTestId('item-1').textContent).toBe('Tensiomètre x3');
        expect(screen.getByTestId('count').textContent).toBe('3');
    });

    test('clearCart empties the cart', async () => {
        renderCart();
        await userEvent.click(screen.getByText('add-1'));
        await userEvent.click(screen.getByText('add-2'));
        await userEvent.click(screen.getByText('clear'));
        expect(screen.getByTestId('count').textContent).toBe('0');
        expect(screen.getByTestId('total').textContent).toBe('0.00');
    });

    test('cart persists to localStorage', async () => {
        renderCart();
        await userEvent.click(screen.getByText('add-1'));
        const stored = JSON.parse(localStorage.getItem('althea-cart'));
        expect(stored).toHaveLength(1);
        expect(stored[0].id).toBe(1);
    });

    test('cart hydrates from localStorage on mount', () => {
        localStorage.setItem('althea-cart', JSON.stringify([{ id: 1, name: 'Tensiomètre', price: 49.99, stock: 10, quantity: 2 }]));
        renderCart();
        expect(screen.getByTestId('count').textContent).toBe('2');
        expect(screen.getByTestId('item-1').textContent).toBe('Tensiomètre x2');
    });
});
