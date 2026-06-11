'use client';
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { fetchAPI } from '@/lib/api';
import { useCart } from '@/context/CartContext';
import Image from 'next/image';
import Link from 'next/link';
import ProductReviews from '@/components/ProductReviews';
import RecommendedProducts from '@/components/RecommendedProducts';
import ProductCard from '@/components/ProductCard';
import { useViewHistory } from '@/context/ViewHistoryContext';

export default function ProductPage() {
    const params = useParams();
    const { addToCart } = useCart();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);

    // Track view
    useViewHistory(product?.id);

    useEffect(() => {
        fetchAPI(`/products/${params.id}`)
            .then(setProduct)
            .catch(console.error)
            .finally(() => setLoading(false));
    }, [params.id]);

    if (loading) return <div className="container" style={{ padding: '40px' }}>Chargement...</div>;
    if (!product) return <div className="container" style={{ padding: '40px' }}>Produit introuvable.</div>;

    return (
        <div className="container" style={{ padding: '40px 0' }}>
            <Link href="/shop" style={{ color: 'var(--color-text-secondary)', marginBottom: '20px', display: 'inline-block' }}>&larr; Retour au catalogue</Link>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px', marginTop: '20px' }}>
                {/* Image Section */}
                <div style={{ background: 'var(--color-bg-tertiary)', aspectRatio: '1/1', position: 'relative', borderRadius: '8px' }}>
                    {product.image && <Image src={product.image} fill style={{ objectFit: 'cover' }} alt={product.name} />}
                    {!product.image && <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted)' }}>No Image</div>}
                </div>

                {/* Info Section */}
                <div>
                    <h1 style={{ fontSize: '2.5rem', marginBottom: '10px' }}>{product.name}</h1>
                    <div style={{ fontSize: '1.5rem', color: 'var(--color-accent)', marginBottom: '20px' }}>{product.price.toFixed(2)} €</div>

                    <hr style={{ borderColor: 'var(--color-border)', margin: '20px 0' }} />

                    <p style={{ lineHeight: '1.6', color: 'var(--color-text-secondary)', marginBottom: '40px' }}>
                        {product.description}
                        <br /><br />
                        Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
                    </p>

                    <button
                        className="btn btn-primary"
                        style={{ padding: '15px 40px', fontSize: '1.1rem' }}
                        onClick={() => addToCart(product)}
                    >
                        Ajouter au panier
                    </button>

                    <div style={{ marginTop: '40px', fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                        <p>Catégorie: {product.category}</p>
                        <p>Stock: {product.stock > 0 ? 'En stock' : 'Rupture'}</p>
                    </div>
                </div>
            </div>

            {/* Similar Products (Static) */}
            {product.similar && product.similar.length > 0 && (
                <div style={{ marginTop: '80px' }}>
                    <h3>Produits Similaires</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '20px', marginTop: '20px' }}>
                        {product.similar.map(p => (
                            <ProductCard key={p.id} product={p} />
                        ))}
                    </div>
                </div>
            )}

            {/* Product Reviews */}
            <ProductReviews productId={product.id} />

            {/* Recommended Based on History */}
            <div style={{ marginTop: '40px' }}>
                <RecommendedProducts />
            </div>
        </div>
    );
}
