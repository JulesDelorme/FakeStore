import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ProductCard from '@/components/ProductCard';
import { CartProvider } from '@/context/CartContext';
import { WishlistProvider } from '@/context/WishlistContext';

// Next.js Link and Image need stubs in the test environment
jest.mock('next/link', () => ({ children, href }) => <a href={href}>{children}</a>);
jest.mock('next/image', () => (props) => <img {...props} />); // eslint-disable-line

const PRODUCT = { id: 1, name: 'Tensiomètre Pro', price: 49.99, stock: 10, image: null, category: 'Diagnostic' };
const PRODUCT_WITH_IMAGE = { ...PRODUCT, image: 'https://images.unsplash.com/test.jpg' };

function renderCard(product = PRODUCT) {
    return render(
        <CartProvider>
            <WishlistProvider>
                <ProductCard product={product} />
            </WishlistProvider>
        </CartProvider>
    );
}

describe('ProductCard', () => {
    beforeEach(() => localStorage.clear());

    test('renders product name and price', () => {
        renderCard();
        expect(screen.getByText('Tensiomètre Pro')).toBeInTheDocument();
        expect(screen.getByText('49.99 €')).toBeInTheDocument();
    });

    test('renders "Ajouter au panier" button', () => {
        renderCard();
        expect(screen.getByRole('button', { name: /ajouter tensiomètre pro au panier/i })).toBeInTheDocument();
    });

    test('renders fallback when no image', () => {
        renderCard();
        expect(screen.getByText('No Image')).toBeInTheDocument();
    });

    test('renders <img> when image is provided', () => {
        renderCard(PRODUCT_WITH_IMAGE);
        const img = screen.getByRole('img', { name: PRODUCT_WITH_IMAGE.name });
        expect(img).toHaveAttribute('src', PRODUCT_WITH_IMAGE.image);
    });

    test('adds product to cart on button click', async () => {
        renderCard();
        const btn = screen.getByRole('button', { name: /ajouter tensiomètre pro au panier/i });
        await userEvent.click(btn);
        const stored = JSON.parse(localStorage.getItem('althea-cart'));
        expect(stored).toHaveLength(1);
        expect(stored[0].name).toBe('Tensiomètre Pro');
    });

    test('wishlist button has correct aria-label when not in wishlist', () => {
        renderCard();
        const btn = screen.getByRole('button', { name: /ajouter tensiomètre pro aux favoris/i });
        expect(btn).toHaveAttribute('aria-pressed', 'false');
    });

    test('toggles wishlist state on click', async () => {
        renderCard();
        const btn = screen.getByRole('button', { name: /ajouter tensiomètre pro aux favoris/i });
        await userEvent.click(btn);
        expect(screen.getByRole('button', { name: /retirer tensiomètre pro des favoris/i })).toHaveAttribute('aria-pressed', 'true');
    });

    test('product name links to product detail page', () => {
        renderCard();
        const link = screen.getByRole('link');
        expect(link).toHaveAttribute('href', '/shop/1');
    });
});
