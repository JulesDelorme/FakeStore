'use client';
import Link from 'next/link';
import { useWishlist } from '@/context/WishlistContext';
import { useCart } from '@/context/CartContext';
import { useLang } from '@/context/LangContext';

export default function WishlistPage() {
    const { wishlist, removeFromWishlist, clearWishlist } = useWishlist();
    const { addToCart } = useCart();
    const { t } = useLang();

    const addAllToCart = () => {
        wishlist.forEach(product => addToCart(product));
    };

    if (wishlist.length === 0) {
        return (
            <div className="container" style={{ padding: '80px 0', textAlign: 'center' }}>
                <div style={{ fontSize: '3rem', marginBottom: '16px' }}>♡</div>
                <h2 style={{ marginBottom: '8px' }}>{t('wishlist.empty')}</h2>
                <p style={{ color: 'var(--color-text-secondary)', marginBottom: '24px' }}>
                    {t('wishlist.empty_sub_text')}
                </p>
                <Link href="/shop" className="btn btn-primary">{t('wishlist.empty_cta')}</Link>
            </div>
        );
    }

    return (
        <div className="container" style={{ padding: '40px 0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                    <h1 style={{ marginBottom: '4px' }}>{t('nav.wishlist')}</h1>
                    <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem' }}>
                        {wishlist.length} {wishlist.length > 1 ? t('wishlist.items_plural') : t('wishlist.item_singular')}
                    </p>
                </div>
                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                    <button
                        onClick={addAllToCart}
                        className="btn btn-primary"
                        aria-label={t('wishlist.add_all')}
                    >
                        {t('wishlist.add_all')}
                    </button>
                    <button
                        onClick={clearWishlist}
                        className="btn btn-outline"
                        aria-label={t('wishlist.clear')}
                    >
                        {t('wishlist.clear')}
                    </button>
                </div>
            </div>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                gap: '24px',
            }}>
                {wishlist.map(product => (
                    <WishlistCard
                        key={product.id}
                        product={product}
                        onRemove={() => removeFromWishlist(product.id)}
                        onAddToCart={() => addToCart(product)}
                        t={t}
                    />
                ))}
            </div>
        </div>
    );
}

function WishlistCard({ product, onRemove, onAddToCart, t }) {
    return (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '12px', position: 'relative' }}>
            <button
                onClick={onRemove}
                aria-label={`${t('wishlist.remove')} ${product.name}`}
                style={{
                    position: 'absolute', top: '10px', right: '10px', zIndex: 10,
                    background: 'rgba(229,62,62,0.15)', border: '1px solid rgba(229,62,62,0.3)',
                    borderRadius: '50%', width: '28px', height: '28px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', color: '#e53e3e', fontSize: '0.9rem',
                    transition: 'background 0.2s',
                }}
                title={t('wishlist.remove')}
            >
                ✕
            </button>

            <Link href={`/shop/${product.id}`} style={{ textDecoration: 'none', display: 'block' }}>
                <div style={{
                    width: '100%', aspectRatio: '4/3',
                    background: 'var(--color-bg-tertiary)',
                    borderRadius: 'var(--radius-sm)',
                    overflow: 'hidden',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                    {product.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                            src={product.image}
                            alt={product.name}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                    ) : (
                        <span style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>No image</span>
                    )}
                </div>

                <div style={{ marginTop: '10px' }}>
                    <h3 style={{ fontSize: '1rem', marginBottom: '4px', color: 'var(--color-text-primary)' }}>{product.name}</h3>
                    <p style={{ color: 'var(--color-primary)', fontWeight: '600', fontSize: '1.05rem' }}>
                        {product.price?.toFixed(2)} €
                    </p>
                    {product.stock === 0 && (
                        <p style={{ color: '#e53e3e', fontSize: '0.8rem', marginTop: '4px' }}>{t('home.out_of_stock')}</p>
                    )}
                </div>
            </Link>

            <button
                className="btn btn-primary"
                style={{ width: '100%', marginTop: 'auto' }}
                onClick={onAddToCart}
                disabled={product.stock === 0}
                aria-label={`${t('product.add_to_cart')} — ${product.name}`}
            >
                {t('product.add_to_cart')}
            </button>
        </div>
    );
}
