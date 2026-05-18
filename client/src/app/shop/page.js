'use client';
import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import SearchFacets from '@/components/SearchFacets';
import ProductCard from '@/components/ProductCard';
import { fetchAPI } from '@/lib/api';

function ShopContent() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    const searchParams = useSearchParams();

    useEffect(() => {
        // Construct query string from current URL params
        const query = searchParams.toString();
        const endpoint = query ? `/products?${query}` : '/products';

        setLoading(true);
        fetchAPI(endpoint)
            .then(data => setProducts(data.products || data))
            .catch(err => {
                console.error("Failed to load products", err);
                setProducts([]);
            })
            .finally(() => setLoading(false));
    }, [searchParams]);

    return (
        <div className="container" style={{ padding: '40px 0', display: 'flex' }}>
            <aside aria-label="Filtres">
                <SearchFacets />
            </aside>

            <section style={{ flexGrow: 1 }} aria-label="Catalogue de produits">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <h2>Catalogue</h2>
                </div>

                <div aria-live="polite" aria-atomic="true" style={{ color: '#888', marginBottom: loading ? '0' : '8px' }}>
                    {loading ? 'Chargement...' : `${products.length} produit${products.length !== 1 ? 's' : ''} trouvé${products.length !== 1 ? 's' : ''}`}
                </div>

                {!loading && (
                    <div
                        style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '20px' }}
                        aria-label="Liste des produits"
                    >
                        {products.map(p => (
                            <ProductCard key={p.id} product={p} />
                        ))}
                        {products.length === 0 && <div style={{ width: '100%', textAlign: 'center' }}>Aucun produit trouvé (L'API est-elle lancée ?)</div>}
                    </div>
                )}
            </section>
        </div>
    );
}

export default function ShopPage() {
    return (
        <Suspense fallback={<div className="container" style={{ padding: '40px 0' }}>Chargement du catalogue…</div>}>
            <ShopContent />
        </Suspense>
    );
}
