'use client';
import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import SearchFacets from '@/components/SearchFacets';
import ProductCard from '@/components/ProductCard';
import { fetchAPI } from '@/lib/api';
import { useLang } from '@/context/LangContext';

function ShopContent() {
    const { t } = useLang();
    const [products, setProducts] = useState([]);
    const [pagination, setPagination] = useState(null); // { page, totalPages, total, limit }
    const [loading, setLoading] = useState(true);
    const router = useRouter();
    const searchParams = useSearchParams();

    const currentPage = Math.max(1, parseInt(searchParams.get('page') || '1'));

    useEffect(() => {
        const params = new URLSearchParams(searchParams.toString());
        if (!params.has('page')) params.set('page', '1');
        if (!params.has('limit')) params.set('limit', '12');

        setLoading(true);
        fetchAPI(`/products?${params.toString()}`)
            .then(data => {
                setProducts(data.products || data);
                setPagination(data.pagination || null);
            })
            .catch(err => {
                console.error('Failed to load products', err);
                setProducts([]);
                setPagination(null);
            })
            .finally(() => setLoading(false));
    }, [searchParams]);

    const goToPage = (page) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set('page', String(page));
        router.push(`/shop?${params.toString()}`);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const totalPages = pagination?.totalPages ?? 1;

    // Build array of page numbers to show (max 5 around current)
    const pageNumbers = () => {
        if (totalPages <= 1) return [];
        const delta = 2;
        const range = [];
        for (let i = Math.max(1, currentPage - delta); i <= Math.min(totalPages, currentPage + delta); i++) {
            range.push(i);
        }
        if (range[0] > 1) { range.unshift('…'); range.unshift(1); }
        if (range[range.length - 1] < totalPages) { range.push('…'); range.push(totalPages); }
        return range;
    };

    return (
        <div className="container" style={{ padding: '40px 0', display: 'flex' }}>
            <aside aria-label="Filtres">
                <SearchFacets />
            </aside>

            <section style={{ flexGrow: 1 }} aria-label="Catalogue de produits">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <h2>{t('shop.title')}</h2>
                </div>

                <div aria-live="polite" aria-atomic="true" style={{ color: 'var(--color-text-muted)', marginBottom: '8px', minHeight: '20px' }}>
                    {loading ? t('shop.loading') : pagination
                        ? `${pagination.total} ${t('shop.results')} — page ${currentPage}/${totalPages}`
                        : `${products.length} ${t('shop.results')}`
                    }
                </div>

                {!loading && (
                    <>
                        <div
                            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '20px' }}
                            aria-label="Liste des produits"
                        >
                            {products.map(p => <ProductCard key={p.id} product={p} />)}
                            {products.length === 0 && (
                                <div style={{ width: '100%', textAlign: 'center', color: 'var(--color-text-secondary)' }}>{t('shop.no_results')}</div>
                            )}
                        </div>

                        {/* ── Pagination ── */}
                        {totalPages > 1 && (
                            <nav aria-label="Pagination" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', marginTop: '48px' }}>
                                <button
                                    onClick={() => goToPage(currentPage - 1)}
                                    disabled={currentPage <= 1}
                                    aria-label="Page précédente"
                                    style={navBtnStyle(currentPage <= 1)}
                                >
                                    ‹
                                </button>

                                {pageNumbers().map((p, i) =>
                                    p === '…'
                                        ? <span key={`sep-${i}`} style={{ color: 'var(--color-text-muted)', padding: '0 4px' }}>…</span>
                                        : <button
                                            key={p}
                                            onClick={() => goToPage(p)}
                                            aria-current={p === currentPage ? 'page' : undefined}
                                            style={pageBtnStyle(p === currentPage)}
                                        >
                                            {p}
                                        </button>
                                )}

                                <button
                                    onClick={() => goToPage(currentPage + 1)}
                                    disabled={currentPage >= totalPages}
                                    aria-label="Page suivante"
                                    style={navBtnStyle(currentPage >= totalPages)}
                                >
                                    ›
                                </button>
                            </nav>
                        )}
                    </>
                )}
            </section>
        </div>
    );
}

const btnBase = { border: '1px solid var(--color-border)', borderRadius: '6px', background: 'none', cursor: 'pointer', fontSize: '0.95rem', minWidth: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s' };
const navBtnStyle = (disabled) => ({ ...btnBase, color: disabled ? 'var(--color-text-muted)' : 'var(--color-text-secondary)', cursor: disabled ? 'not-allowed' : 'pointer' });
const pageBtnStyle = (active) => ({ ...btnBase, background: active ? 'var(--color-accent)' : 'none', color: active ? 'var(--color-bg-primary)' : 'var(--color-text-secondary)', borderColor: active ? 'var(--color-accent)' : 'var(--color-border)', fontWeight: active ? '700' : '400' });

export default function ShopPage() {
    return (
        <Suspense fallback={<div className="container" style={{ padding: '40px 0' }}>...</div>}>
            <ShopContent />
        </Suspense>
    );
}
