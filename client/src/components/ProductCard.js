'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';

export default function ProductCard({ product }) {
    const { addToCart } = useCart();
    const { addToWishlist, isInWishlist, removeFromWishlist } = useWishlist();
    const isLoved = isInWishlist(product.id);

    return (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-sm)', position: 'relative' }}>
            <button
                onClick={() => isLoved ? removeFromWishlist(product.id) : addToWishlist(product)}
                aria-label={`${isLoved ? 'Retirer' : 'Ajouter'} ${product.name} ${isLoved ? 'des' : 'aux'} favoris`}
                aria-pressed={isLoved}
                style={{
                    position: 'absolute',
                    top: '10px',
                    right: '10px',
                    zIndex: 10,
                    background: 'rgba(0,0,0,0.5)',
                    border: 'none',
                    borderRadius: '50%',
                    width: '30px',
                    height: '30px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    color: isLoved ? 'red' : 'white',
                    fontSize: '1.2rem'
                }}
            >
                <span aria-hidden="true">♥</span>
            </button>

            <Link href={`/shop/${product.id}`} style={{ textDecoration: 'none', display: 'block' }}>
                <div style={{ position: 'relative', width: '100%', aspectRatio: '1/1', backgroundColor: 'var(--color-bg-tertiary)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
                    {product.image && (
                        <Image
                            src={product.image}
                            alt={product.name}
                            fill
                            style={{ objectFit: 'cover' }}
                        />
                    )}
                    {!product.image && (
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--color-text-muted)' }}>No Image</div>
                    )}
                </div>

                <div style={{ marginTop: '8px' }}>
                    <h3 style={{ fontSize: '1.25rem', marginBottom: '4px', color: 'var(--color-text-primary)' }}>{product.name}</h3>
                    <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>{product.price.toFixed(2)} €</p>
                </div>
            </Link>

            <button
                className="btn btn-primary"
                style={{ width: '100%', marginTop: 'auto' }}
                onClick={() => addToCart(product)}
                aria-label={`Ajouter ${product.name} au panier`}
            >
                Ajouter au panier
            </button>
        </div>
    );
}
