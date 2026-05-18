'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import RecommendedProducts from '@/components/RecommendedProducts';

const CATEGORY_IMAGES = {
    Mobilier: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=600&q=80',
    Diagnostic: 'https://images.unsplash.com/photo-1551076805-e1869033e561?auto=format&fit=crop&w=600&q=80',
    Hygiène: 'https://images.unsplash.com/photo-1584744982491-665216d95f8b?auto=format&fit=crop&w=600&q=80',
    Urgence: 'https://images.unsplash.com/photo-1516574187841-cb9cc2ca948b?auto=format&fit=crop&w=600&q=80',
};

export default function Home() {
    const [categories, setCategories] = useState([]);

    useEffect(() => {
        // Fetch distinct categories from the product catalog
        fetch('http://localhost:3002/api/products?limit=100')
            .then(r => r.json())
            .then(data => {
                const cats = [...new Set((data.products || []).map(p => p.category))].filter(Boolean);
                setCategories(cats);
            })
            .catch(() => setCategories(['Mobilier', 'Diagnostic', 'Hygiène', 'Urgence']));
    }, []);

    return (
        <div>
            {/* Hero / Carrousel */}
            <section style={{ position: 'relative', overflow: 'hidden', background: 'linear-gradient(135deg, #0a0a0a 0%, #111827 100%)', padding: '100px 0 80px' }}>
                <div className="container" style={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>
                    <p style={{ color: '#4CAF50', fontSize: '0.9rem', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: '20px' }}>
                        Althea Systems — Matériel médical de pointe
                    </p>
                    <h1 style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)', fontWeight: 800, lineHeight: 1.15, marginBottom: '24px', maxWidth: '700px', margin: '0 auto 24px' }}>
                        L&apos;excellence médicale,<br />à portée de commande
                    </h1>
                    <p style={{ color: '#888', maxWidth: '500px', margin: '0 auto 40px', lineHeight: 1.7 }}>
                        Découvrez notre catalogue de matériel médical conçu pour les professionnels de santé les plus exigeants.
                    </p>
                    <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
                        <Link href="/shop" className="btn btn-primary" style={{ padding: '14px 32px', fontSize: '1rem' }}>
                            Voir le catalogue
                        </Link>
                        <Link href="/contact" className="btn btn-outline" style={{ padding: '14px 32px', fontSize: '1rem' }}>
                            Nous contacter
                        </Link>
                    </div>
                </div>
                {/* Decorative background dots */}
                <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle, #ffffff08 1px, transparent 1px)', backgroundSize: '32px 32px', pointerEvents: 'none' }} />
            </section>

            {/* Categories Grid */}
            <section className="container" style={{ padding: '80px 0' }}>
                <div style={{ textAlign: 'center', marginBottom: '48px' }}>
                    <h2 style={{ fontSize: '2rem', marginBottom: '12px' }}>Nos catégories</h2>
                    <p style={{ color: '#666' }}>Trouvez le matériel adapté à votre spécialité</p>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
                    {(categories.length > 0 ? categories : ['Mobilier', 'Diagnostic', 'Hygiène', 'Urgence']).map(cat => (
                        <Link href={`/shop?category=${encodeURIComponent(cat)}`} key={cat} aria-label={`Voir les produits de la catégorie ${cat}`} style={{ textDecoration: 'none' }}>
                            <div style={{ position: 'relative', height: '200px', borderRadius: '12px', overflow: 'hidden', border: '1px solid #222', cursor: 'pointer', transition: 'transform 0.2s, border-color 0.2s' }}
                                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.borderColor = '#4CAF50'; }}
                                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.borderColor = '#222'; }}>
                                {CATEGORY_IMAGES[cat] ? (
                                    <img src={CATEGORY_IMAGES[cat]} alt={cat} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.45)' }} />
                                ) : (
                                    <div style={{ width: '100%', height: '100%', background: 'linear-gradient(135deg, #1a2a1a, #111)' }} />
                                )}
                                <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                                    <span style={{ color: 'white', fontSize: '1.4rem', fontWeight: 700 }}>{cat}</span>
                                    <span style={{ color: '#4CAF50', fontSize: '0.85rem', marginTop: '8px' }}>Voir les produits →</span>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            {/* Top products section */}
            <section style={{ background: '#0a0a0a', padding: '80px 0', borderTop: '1px solid #1a1a1a' }}>
                <div className="container">
                    <div style={{ textAlign: 'center', marginBottom: '48px' }}>
                        <h2 style={{ fontSize: '2rem', marginBottom: '12px' }}>Les Top Produits du moment</h2>
                        <p style={{ color: '#666' }}>Sélectionnés par notre équipe pour vous</p>
                    </div>
                    <RecommendedProducts />
                </div>
            </section>

            {/* Trust section */}
            <section className="container" style={{ padding: '80px 0', textAlign: 'center' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '40px' }}>
                    {[
                        { icon: '🔒', title: 'Paiement sécurisé', desc: 'Chiffrement SSL & Stripe' },
                        { icon: '🚚', title: 'Livraison rapide', desc: '24-48h en France métropolitaine' },
                        { icon: '🏆', title: 'Certifié CE', desc: 'Conformité normes européennes' },
                        { icon: '📞', title: 'Support dédié', desc: 'Équipe disponible 5j/7' },
                    ].map(item => (
                        <div key={item.title}>
                            <div style={{ fontSize: '2.5rem', marginBottom: '12px' }} aria-hidden="true">{item.icon}</div>
                            <div style={{ fontWeight: '600', marginBottom: '6px' }}>{item.title}</div>
                            <div style={{ color: '#666', fontSize: '0.9rem' }}>{item.desc}</div>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}
